import { rpc, underLimit } from '@/lib/server/db';
import { body, json, reachable, str } from '@/lib/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  try { return json({ slots: await rpc<string[]>('web_slots') }); }
  catch (e) { console.error('slots', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}

export async function POST(req: Request) {
  const b = await body(req);
  if (!b) return json({ error: 'bad request' }, 400);
  const name = str(b.name, 120), contact = str(b.contact, 200), at = str(b.starts_at, 40);
  if (!name || !reachable(contact)) return json({ error: 'contact' }, 422);
  if (Number.isNaN(Date.parse(at))) return json({ error: 'taken' }, 409);
  try {
    if (!(await underLimit(req, 'meeting', 5, 3600))) return json({ error: 'limit' }, 429);
    const r = await rpc<{ error?: string }>('web_book', { p: { starts_at: at, name, contact, topic: str(b.topic, 1000), source: 'calendar' } });
    return json(r, r.error ? 409 : 200);
  } catch (e) { console.error('book', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}
