import { AdminRole } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

const mockGetAuthenticatedAdmin = jest.fn();

jest.mock('../apps/admin/lib/auth', () => ({
    ADMIN_SESSION_COOKIE: 'admin_session',
    getAuthenticatedAdmin: (...args: unknown[]) => mockGetAuthenticatedAdmin(...args),
}));
jest.mock('../apps/admin/lib/client-ip', () => ({
    getValidatedClientIp: () => '198.51.100.10',
}));

import { requireAdmin } from '../apps/admin/lib/server-auth';

const request = (cookie?: string) => new NextRequest('http://localhost/api/admin/security', {
    headers: cookie ? { cookie } : {},
});

beforeEach(() => mockGetAuthenticatedAdmin.mockReset());

test('a school login without an admin session cannot read portal security data', async () => {
    mockGetAuthenticatedAdmin.mockResolvedValue(null);
    const result = await requireAdmin(request('sb-access-token=school-session'), [AdminRole.SECURITY]);
    expect(result).toBeInstanceOf(NextResponse);
    expect((result as NextResponse).status).toBe(401);
    expect(mockGetAuthenticatedAdmin).toHaveBeenCalledWith(undefined);
});

test('a finance admin is denied the security API', async () => {
    mockGetAuthenticatedAdmin.mockResolvedValue({ id: 'finance-1', role: AdminRole.FINANCE });
    const result = await requireAdmin(request('admin_session=valid'), [AdminRole.SECURITY]);
    expect(result).toBeInstanceOf(NextResponse);
    expect((result as NextResponse).status).toBe(403);
});

test.each([AdminRole.SECURITY, AdminRole.SUPERADMIN])('%s can pass the security API guard', async (role) => {
    mockGetAuthenticatedAdmin.mockResolvedValue({ id: 'admin-1', role, totpEnabled: true });
    const result = await requireAdmin(request('admin_session=valid'), [AdminRole.SECURITY]);
    expect(result).not.toBeInstanceOf(NextResponse);
    expect((result as { admin: { role: AdminRole } }).admin.role).toBe(role);
});
