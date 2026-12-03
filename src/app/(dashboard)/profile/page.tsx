import { redirect } from 'next/navigation';
import { getSessionAdmin } from '@/lib/auth';
import { PageHeader } from '@/components/app/page-header';
import { ProfileView } from './profile-view';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const me = await getSessionAdmin();
  if (!me) redirect('/login');

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader title="Profile" description="Your photo, username and password." />
      <ProfileView username={me.username} photoUrl={me.photoUrl} />
    </div>
  );
}
