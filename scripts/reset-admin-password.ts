import { randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

const email = process.env.ADMIN_RESET_EMAIL?.trim().toLowerCase();

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set ADMIN_RESET_EMAIL to the exact admin portal email.');
}

const rawUrl = process.env.DATABASE_URL;
if (!rawUrl) throw new Error('DATABASE_URL is required.');

const dbUrl = new URL(rawUrl);
if (dbUrl.hostname.includes('pooler.supabase.com') && (!dbUrl.port || dbUrl.port === '5432')) {
    dbUrl.port = '6543';
    dbUrl.searchParams.set('pgbouncer', 'true');
}

const pool = new Pool({
    connectionString: dbUrl.toString(),
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
    max: 1,
});
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
    const admin = await prisma.adminUser.findUnique({
        where: { email },
        select: { id: true, role: true },
    });

    if (!admin || admin.role !== 'SUPERADMIN') {
        throw new Error('Matching portal superadmin account was not found; no changes made.');
    }

    const password = randomBytes(36).toString('base64url');
    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction(async (tx) => {
        await tx.adminUser.update({
            where: { id: admin.id },
            data: { passwordHash, failedLoginAttempts: 0, lockedUntil: null },
        });
        await tx.adminSession.deleteMany({ where: { adminId: admin.id } });
        await tx.adminOtpChallenge.deleteMany({ where: { adminId: admin.id } });
        await tx.adminAuditLog.create({
            data: {
                adminId: admin.id,
                action: 'SUPERADMIN_PASSWORD_RESET',
                targetResource: 'AdminUser',
                targetId: admin.id,
                ipAddress: '127.0.0.1',
                metadata: { method: 'operator-reset' },
            },
        });
    });

    console.log(`Password reset completed for ${email}.`);
    console.log(`New one-time password: ${password}`);
    console.log('Store this password securely. Complete the email code step to sign in.');
}

main()
    .catch((error) => {
        console.error('Password reset failed:', error instanceof Error ? error.message : error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
