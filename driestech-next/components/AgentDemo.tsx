import { AGENT_DEMO } from '@/lib/content';
import { Blocks } from './ui';

const rs = (n: number) => 'Rs ' + n.toLocaleString('en-PK');

/** A WhatsApp group on the left, what the AI agent pulls out of it on the right.
 *  Server-rendered in its final state (works without JS); fx.js replays it message by message. */
export default function AgentDemo({ id = 'agent-demo' }: { id?: string }) {
  const products = [...new Set(AGENT_DEMO.filter((m) => m.kind === 'offer').map((m) => m.product))];
  const best = (p: string) => AGENT_DEMO.filter((m) => m.kind === 'offer' && m.product === p).reduce((a, b) => (b.price! < a.price! ? b : a));
  const count = (p: string) => AGENT_DEMO.filter((m) => m.kind === 'offer' && m.product === p).length;
  return (
    <div className="agent-demo" data-agent-demo="" id={id}>
      <div className="agent-demo__chat">
        <div className="agent-demo__bar"><span className="agent-demo__avatar" aria-hidden="true">PT</span><span><b>Phone Traders KHI</b><small>Sample WhatsApp group</small></span></div>
        <ol className="agent-demo__msgs">
          {AGENT_DEMO.map((m, i) => (
            <li className="agent-demo__msg" key={i} data-i={i} data-kind={m.kind} data-product={m.product} data-price={m.price || ''} data-who={m.who}>
              <span className="agent-demo__who">{m.who}</span>
              <span className="agent-demo__text">{m.text}</span>
              <span className={`agent-demo__tag agent-demo__tag--${m.kind}`}>{m.kind === 'offer' ? 'Offer' : 'Lead'}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="agent-demo__brain" aria-hidden="true"><div className="agent-demo__robot"><Blocks shapes="robot" mode="free" /></div><span className="agent-demo__pulse" /><span>AI agent reads</span></div>
      <div className="agent-demo__board">
        <h3 className="agent-demo__h">Price board · lowest offer</h3>
        <table className="agent-demo__table">
          <thead><tr><th scope="col">Product</th><th scope="col">Lowest</th><th scope="col">Vendor</th><th scope="col">Offers</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p} data-row={p}>
                <td data-label="Product">{p}</td>
                <td data-label="Lowest" data-cell="price">{rs(best(p).price!)}</td>
                <td data-label="Vendor" data-cell="who">{best(p).who}</td>
                <td data-label="Offers" data-cell="n">{count(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3 className="agent-demo__h">New leads</h3>
        <ul className="agent-demo__leads">
          {AGENT_DEMO.map((m, i) => m.kind === 'lead' && (
            <li key={i} data-lead={i}><span>{m.who}</span> wants <b>{m.product}</b></li>
          ))}
        </ul>
      </div>
      <div className="agent-demo__foot">
        <p>Demo with sample messages and prices — not real data. The real system runs on a client’s private WhatsApp groups.</p>
        <button type="button" className="agent-demo__replay" data-demo-replay="">Replay</button>
      </div>
    </div>
  );
}
