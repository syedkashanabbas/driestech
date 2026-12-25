import { after } from 'next/server';
import { dbReady, rpc, underLimit } from '@/lib/server/db';
import { ask, offline, type Answer, type Turn } from '@/lib/server/drix';
import { body, json, str } from '@/lib/server/http';

export const maxDuration = 60;

// Google's terms allow only the paid Gemini plan for visitors in the EEA, Switzerland and the UK.
// Until GEMINI_PAID=1 is set (billing switched on in Google AI Studio), DRIX answers them from our own guide, and nothing goes to Google.
const PAID_ONLY = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB'.split(' '));
const country = (req: Request) => (req.headers.get('x-vercel-ip-country') || req.headers.get('x-country') || '').toUpperCase();

export async function POST(req: Request) {
  const b = await body(req);
  if (!b || !Array.isArray(b.messages)) return json({ error: 'bad request' }, 400);
  const page = /^\/[\w\-/]{0,120}$/.test(b.page) ? b.page : '/';
  const turns: Turn[] = b.messages.slice(-14).map((m: Turn) => ({ role: m?.role === 'bot' ? 'bot' as const : 'user' as const, text: str(m?.text, m?.role === 'bot' ? 1500 : 700) })).filter((m: Turn) => m.text);
  while (turns[0]?.role === 'bot') turns.shift();
  const question = turns.at(-1);
  if (!question || question.role !== 'user') return json({ error: 'bad request' }, 400);

  let answer: Answer;
  const guide = process.env.GEMINI_PAID !== '1' && PAID_ONLY.has(country(req));
  if (!process.env.GEMINI_API_KEY || !dbReady()) answer = offline(question.text);
  else {
    try {
      if (!(await underLimit(req, 'chat', 25, 600))) return json({ text: 'That was a lot of questions in a short time. Give me a few minutes, or write to us on [WhatsApp](https://wa.me/923140300572).' });
      answer = guide ? offline(question.text, true) : await ask(turns, page);
    } catch (e) { console.error('DRIX', (e as Error).message.slice(0, 300)); answer = offline(question.text); }
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(b.id)) {
      const at = new Date().toISOString();
      after(() => rpc('web_chat', { p_id: b.id, p_page: page, p_messages: [{ role: 'user', text: question.text, at }, { role: 'bot', text: answer.text, at, ...(answer.booked ? { booked: answer.booked.starts_at } : {}) }] }).catch((e) => console.error('chat log', e.message)));
    }
  }
  return json(answer);
}
