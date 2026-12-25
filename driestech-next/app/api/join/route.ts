import { rpc, underLimit } from '@/lib/server/db';
import { body, json } from '@/lib/server/http';

/** Invite links: without a password it only says whose link it is, with one it sets that password. */
export async function POST(req: Request) {
  const b = await body(req);
  if (!b || typeof b.invite !== 'string' || !/^[0-9a-f]{48}$/.test(b.invite)) return json({ error: 'link' }, 400);
  try {
    if (!(await underLimit(req, 'join', 20, 900))) return json({ error: 'limit' }, 429);
    const r = await rpc<{ error?: string }>('web_join', { p_invite: b.invite, p_pass: typeof b.password === 'string' ? b.password : null });
    return json(r, r.error ? 409 : 200);
  } catch (e) { console.error('join', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}
