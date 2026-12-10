import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function encryptionKey(): Buffer {
    const secret = process.env.ADMIN_TOTP_ENCRYPTION_KEY || process.env.ADMIN_SESSION_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error('ADMIN_TOTP_ENCRYPTION_KEY or ADMIN_SESSION_SECRET must contain at least 32 characters.');
    }
    return createHash('sha256').update(secret).digest();
}

function decodeBase32(value: string): Buffer {
    let bits = 0;
    let number = 0;
    const bytes: number[] = [];
    for (const char of value.replace(/\s|=/g, '').toUpperCase()) {
        const index = alphabet.indexOf(char);
        if (index < 0) throw new Error('Invalid authenticator secret.');
        number = (number << 5) | index;
        bits += 5;
        if (bits >= 8) {
            bits -= 8;
            bytes.push((number >>> bits) & 255);
        }
    }
    return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
    const bytes = randomBytes(20);
    let bits = 0;
    let number = 0;
    let output = '';
    for (const byte of bytes) {
        number = (number << 8) | byte;
        bits += 8;
        while (bits >= 5) {
            bits -= 5;
            output += alphabet[(number >>> bits) & 31];
        }
    }
    return output;
}

export function encryptTotpSecret(secret: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
    const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
    return `v1:${iv.toString('base64url')}:${cipher.getAuthTag().toString('base64url')}:${encrypted.toString('base64url')}`;
}

export function decryptTotpSecret(value: string): string {
    const [version, iv, tag, encrypted] = value.split(':');
    if (version !== 'v1' || !iv || !tag || !encrypted) throw new Error('Invalid authenticator secret format.');
    const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(iv, 'base64url'));
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(encrypted, 'base64url')), decipher.final()]).toString('utf8');
}

function codeAt(secret: string, counter: number): string {
    const input = Buffer.alloc(8);
    input.writeBigUInt64BE(BigInt(counter));
    const digest = createHmac('sha1', decodeBase32(secret)).update(input).digest();
    const offset = digest[digest.length - 1] & 15;
    const number = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
    return String(number).padStart(6, '0');
}

export function verifyTotpCode(secret: string, submitted: string, now = Date.now()): boolean {
    if (!/^\d{6}$/.test(submitted)) return false;
    const counter = Math.floor(now / 30_000);
    const input = Buffer.from(submitted);
    for (const step of [-1, 0, 1]) {
        const expected = Buffer.from(codeAt(secret, counter + step));
        if (timingSafeEqual(input, expected)) return true;
    }
    return false;
}

export function totpSetupUri(email: string, secret: string): string {
    const label = encodeURIComponent(`LUCY 4xctrl:${email}`);
    return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent('LUCY 4xctrl')}&algorithm=SHA1&digits=6&period=30`;
}
