import { redirect } from 'next/navigation';
import { getSessionAdmin, listAdmins } from '@/lib/auth';
import { PageHeader } from '@/components/app/page-header';
import { AdminsView, type AdminRow } from './admins-view';

export const dynamic = 'force-dynamic';

export default async function AdminsPage() {
  const me = await getSessionAdmin();
  if (!me) redirect('/login');

  const admins: AdminRow[] = (await listAdmins()).map((a) => ({ id: a.id, username: a.username, createdAt: a.createdAt }));
  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader title="Administrators" description="Manage who can sign in to the dashboard." />
      <AdminsView admins={admins} meId={me.id} meUsername={me.username} />
    </div>
  );
}
