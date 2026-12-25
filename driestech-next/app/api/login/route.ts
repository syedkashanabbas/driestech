import { cookies } from 'next/headers';
import { rpc, visitor } from '@/lib/server/db';
import { SESSION, body, json, str } from '@/lib/server/http';

export async function POST(req: Request) {
  const b = await body(req);
  if (!b) return json({ error: 'bad request' }, 400);
  try {
    const r = await rpc<{ token?: string; error?: string }>('admin_login', { p_user: str(b.username, 60), p_pass: typeof b.password === 'string' ? b.password.slice(0, 200) : '', p_ip: visitor(req) });
    if (!r.token) return json({ error: r.error }, r.error === 'locked' ? 429 : 401);
    (await cookies()).set(SESSION, r.token, { httpOnly: true, sameSite: 'strict', secure: !!process.env.VERCEL, path: '/', maxAge: 7 * 86400 });
    return json({ ok: true });
  } catch (e) { console.error('login', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}
