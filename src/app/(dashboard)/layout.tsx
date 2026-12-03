import { redirect } from 'next/navigation';
import { Shell } from '@/components/layout/shell';
import { getShellData } from '@/lib/actions';
import { getSessionAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getSessionAdmin();
  if (!admin) redirect('/login');

  const data = await getShellData();
  return (
    <Shell data={data} operator={{ name: admin.username, role: 'Administrator', photoUrl: admin.photoUrl }}>
      {children}
    </Shell>
  );
}
