import { rpc, underLimit } from '@/lib/server/db';
import { body, json, reachable, str } from '@/lib/server/http';

/** Contact form and project builder: saves the enquiry for the dashboard. */
export async function POST(req: Request) {
  const b = await body(req);
  if (!b) return json({ error: 'bad request' }, 400);
  const name = str(b.name, 120), contact = str(b.contact, 200);
  if (!name || !reachable(contact)) return json({ error: 'contact' }, 422);
  const details: Record<string, string> = {};
  for (const k of ['business', 'type', 'budget', 'timeline', 'features', 'page', 'campaign']) if (str(b[k], 600)) details[k] = str(b[k], 600);
  try {
    if (!(await underLimit(req, 'lead', 8, 3600))) return json({ error: 'limit' }, 429);
    await rpc('web_lead', { p: { source: b.source === 'builder' ? 'builder' : 'form', name, contact, company: str(b.company, 160), need: str(b.message, 4000), details } });
    return json({ ok: true });
  } catch (e) { console.error('lead', (e as Error).message); return json({ error: 'unavailable' }, 503); }
}
