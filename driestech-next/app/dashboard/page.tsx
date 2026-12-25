import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { token } from '@/lib/server/http';
import Dashboard from './Dashboard';
import './dashboard.css';
import './team/team.css';
import './team/work.css';

export const metadata: Metadata = { title: 'Dashboard', robots: { index: false, follow: false } };

/** Only the empty shell with skeletons. All data comes from /api/team and /api/dashboard, which check the login and the role. */
export default async function DashboardPage() {
  if (!(await token())) redirect('/login');
  return <Dashboard />;
}
