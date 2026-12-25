import type { Metadata } from 'next';
import Join from './Join';
import '../login/login.css';

export const metadata: Metadata = { title: 'Join the team', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default function JoinPage() { return <Join />; }
