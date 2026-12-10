import { NextRequest, NextResponse } from 'next/server';
import { AdminRole } from '@prisma/client';
import { z } from 'zod';
import { requireAdmin } from '@/lib/server-auth';
import { prisma } from '@/lib/prisma';
import { decryptTotpSecret, encryptTotpSecret, generateTotpSecret, totpSetupUri, verifyTotpCode } from '@/lib/totp';
import { logAdminAction } from '@/lib/audit';
import { LOCKOUT_DURATION_MS, MAX_LOGIN_ATTEMPTS } from '@/lib/auth';

export async function GET(request: NextRequest) {
    const auth = await requireAdmin(request, [AdminRole.SUPERADMIN], true);
    if (auth instanceof NextResponse) return auth;

    const admin = await prisma.adminUser.findUniqueOrThrow({
        where: { id: auth.admin.id },
        select: { totpEnabled: true },
    });
    return NextResponse.json({ enabled: admin.totpEnabled }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(request: NextRequest) {
    const auth = await requireAdmin(request, [AdminRole.SUPERADMIN], true);
    if (auth instanceof NextResponse) return auth;

    const admin = await prisma.adminUser.findUniqueOrThrow({
        where: { id: auth.admin.id },
        select: { email: true, totpEnabled: true },
    });
    if (admin.totpEnabled) return NextResponse.json({ error: 'Authenticator is already enabled.' }, { status: 409 });

    const secret = generateTotpSecret();
    await prisma.adminUser.update({
        where: { id: auth.admin.id },
        data: { totpSecret: encryptTotpSecret(secret) },
    });
    return NextResponse.json({ enabled: false, secret, setupUri: totpSetupUri(admin.email, secret) }, {
        headers: { 'Cache-Control': 'no-store' },
    });
}

const ConfirmSchema = z.object({ code: z.string().regex(/^\d{6}$/) });

export async function POST(request: NextRequest) {
    const auth = await requireAdmin(request, [AdminRole.SUPERADMIN], true);
    if (auth instanceof NextResponse) return auth;
    const parsed = ConfirmSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Enter a 6-digit authenticator code.' }, { status: 400 });

    const admin = await prisma.adminUser.findUniqueOrThrow({
        where: { id: auth.admin.id },
        select: { totpEnabled: true, totpSecret: true, failedLoginAttempts: true, lockedUntil: true },
    });
    if (admin.totpEnabled) return NextResponse.json({ error: 'Authenticator is already enabled.' }, { status: 409 });
    if (admin.lockedUntil && admin.lockedUntil > new Date()) {
        return NextResponse.json({ error: 'Too many incorrect codes. Try again after the account lockout.' }, { status: 423 });
    }
    if (!admin.totpSecret || !verifyTotpCode(decryptTotpSecret(admin.totpSecret), parsed.data.code)) {
        const attempts = admin.failedLoginAttempts + 1;
        await prisma.adminUser.update({
            where: { id: auth.admin.id },
            data: {
                failedLoginAttempts: attempts,
                lockedUntil: attempts >= MAX_LOGIN_ATTEMPTS ? new Date(Date.now() + LOCKOUT_DURATION_MS) : null,
            },
        });
        return NextResponse.json({ error: 'Incorrect or expired code. Check your device clock and retry.' }, { status: 400 });
    }

    await prisma.adminUser.update({ where: { id: auth.admin.id }, data: { totpEnabled: true, failedLoginAttempts: 0, lockedUntil: null } });
    await logAdminAction({
        adminId: auth.admin.id,
        action: 'ADMIN_TOTP_ENABLED',
        targetResource: 'AdminUser',
        targetId: auth.admin.id,
        ipAddress: auth.ip,
        userAgent: auth.userAgent,
    });
    return NextResponse.json({ enabled: true });
}
