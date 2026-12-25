import { cookies } from 'next/headers';
import { rpc } from '@/lib/server/db';
import { SESSION, body, json, token } from '@/lib/server/http';

export async function POST(req: Request) {
  if (!(await body(req))) return json({ error: 'bad request' }, 400);
  await rpc('admin_logout', { p_token: await token() }).catch(() => {});
  (await cookies()).delete(SESSION);
  return json({ ok: true });
}
