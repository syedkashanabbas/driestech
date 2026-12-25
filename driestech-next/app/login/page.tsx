import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { rpc } from '@/lib/server/db';
import { token } from '@/lib/server/http';
import Login from './Login';
import './login.css';

export const metadata: Metadata = { title: 'Team login', robots: { index: false, follow: false } };

export default async function LoginPage() {
  const t = await token();
  if (t && (await rpc('admin_data', { p_token: t }).catch(() => null))) redirect('/dashboard');
  return <Login />;
}
