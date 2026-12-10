import { AdminRole } from '@prisma/client';
import { protectAdminPage } from '@/lib/page-guard';
import { AdminShell } from '@/components/admin-shell';
import { TotpSetup } from './totp-setup';

export default async function TwoFactorSetupPage() {
    const admin = await protectAdminPage([AdminRole.SUPERADMIN], '/security/2fa');
    return <AdminShell admin={admin}><TotpSetup /></AdminShell>;
}
