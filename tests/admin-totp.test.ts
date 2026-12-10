import { decryptTotpSecret, encryptTotpSecret, generateTotpSecret, verifyTotpCode } from '../apps/admin/lib/totp';

describe('admin authenticator codes', () => {
    beforeEach(() => { process.env.ADMIN_TOTP_ENCRYPTION_KEY = 'test-only-encryption-key-with-32-plus-characters'; });
    afterEach(() => { delete process.env.ADMIN_TOTP_ENCRYPTION_KEY; });

    it('accepts a standard TOTP vector and rejects a wrong code', () => {
        // RFC 6238 shared secret and 59-second test timestamp, truncated to six digits.
        const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
        expect(verifyTotpCode(secret, '287082', 59_000)).toBe(true);
        expect(verifyTotpCode(secret, '287083', 59_000)).toBe(false);
    });

    it('encrypts the enrollment secret and rejects tampering', () => {
        const secret = generateTotpSecret();
        const stored = encryptTotpSecret(secret);
        expect(stored).not.toContain(secret);
        expect(decryptTotpSecret(stored)).toBe(secret);
        expect(() => decryptTotpSecret(`${stored}x`)).toThrow();
    });
});
