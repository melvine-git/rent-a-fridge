import { redirect } from 'next/navigation';
import { getSessionAdmin } from '@/lib/auth';
import { LoginForm } from './login-form';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await getSessionAdmin()) redirect('/dashboard');
  return <LoginForm />;
}
