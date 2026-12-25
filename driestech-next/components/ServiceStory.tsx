import { SERVICES_STACK } from '@/lib/content';
import { LinkArrow, Lines } from './ui';

/** What goes wrong before each service, and what it looks like after. `items`: [the mess, what it becomes, status].
 *  Illustration only, no client data. */
const STORY: Record<string, { problem: string; panel: string; items: [string, string, string][] }> = {
  'ai-agents': { problem: 'Customers write all day. Nobody has time to answer them all.', panel: 'Agent inbox', items: [
    ['Price please?', 'Price question', 'Answered'], ['Is it in stock?', 'Stock question', 'Answered'], ['Order kahan hai?', 'Order tracking', 'Answered'], ['Need 20 pieces', 'Bulk order', 'New lead'], ['Call me back', 'Call request', 'Booked']] },
  'web-apps': { problem: 'Your process lives in files, emails and someone’s memory.', panel: 'Client portal', items: [
    ['invoice_final_v3.xlsx', 'Invoice', 'Sent'], ['RE: RE: approval??', 'Approval', 'Approved'], ['scan_0042.pdf', 'Contract', 'Signed'], ['Ask Ali about this', 'Task', 'Assigned'], ['old-form.docx', 'Online form', 'Live']] },
  'mobile-apps': { problem: 'Customers live on their phone. Your service does not.', panel: 'Your app', items: [
    ['Pinch to zoom', 'Home screen', 'Installed'], ['Page won’t load', 'Works offline', 'Synced'], ['Forgot password', 'Fingerprint login', 'On'], ['Missed the email', 'Notifications', 'On'], ['Call to order', 'Order in the app', 'Placed']] },
  crm: { problem: 'Sales, stock and accounts never agree with each other.', panel: 'One system', items: [
    ['Register, page 14', 'Sales', 'Up to date'], ['Stock: 40? 35?', 'Stock', 'Counted'], ['Khata', 'Accounts', 'Balanced'], ['sheet_new(7).xlsx', 'Reports', 'Ready'], ['Which outlet?', 'Outlets', 'Connected']] },
  'ai-automation': { problem: 'Your team types the same data into three different places.', panel: 'Workflow', items: [
    ['Copy', 'Order received', 'Done'], ['Paste', 'Invoice created', 'Done'], ['Type it again', 'Stock updated', 'Done'], ['Email the report', 'Report sent', 'Done'], ['Did you upload it?', 'Team notified', 'Done']] },
  'legacy-rescue': { problem: 'The old system works, until it doesn’t. Nobody dares to touch it.', panel: 'Health check', items: [
    ['Error 500', 'Error handling', 'Fixed'], ['No tests', 'Automated tests', 'Passing'], ['Very old version', 'Framework', 'Updated'], ['Takes 30 seconds', 'Slow pages', 'Faster'], ['Who has the password?', 'Access', 'Secured']] },
  'devops-iot': { problem: 'The site goes down and a customer tells you first.', panel: 'System status', items: [
    ['Site is down!', 'Website', 'Online'], ['Last backup: ???', 'Backups', 'Every night'], ['Disk full', 'Storage', 'Healthy'], ['Upload by hand', 'Releases', 'Automatic'], ['Sensor offline', 'Devices', 'Connected']] },
};

/** Services as a scroll story: each one opens on the problem, then the mess snaps into a working product.
 *  Without JS or with reduced motion it is a normal list showing the finished state. */
export default function ServiceStory({ label }: { label: string }) {
  return (
    <section className="story" data-story="" aria-label={label}>
      <h2 className="sr-only">{label}</h2>
      <div className="story__pin">
        {SERVICES_STACK.map((s) => {
          const st = STORY[s.id];
          return (
            <article className="story__item" key={s.id} id={s.id} data-story-item="">
              <div className="story__text">
                <h3 className="story__title display"><Lines lines={s.title} /></h3>
                <p className="story__problem serif"><span>{st.problem}</span></p>
                <div className="story__answer">
                  <p className="story__role serif">{s.role}</p>
                  <p className="story__body">{s.body}</p>
                  {s.tags && <ul className="tags">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
                  {s.href && <LinkArrow href={s.href}>{s.cta || s.title.join(' ')}</LinkArrow>}
                </div>
              </div>
              <div className={`story__scene${s.id === 'mobile-apps' ? ' story__scene--phone' : ''}`} aria-hidden="true">
                <div className="story__panel">
                  <p className="story__bar"><b>{st.panel}</b><i /><i /><i /></p>
                  <ul>
                    {st.items.map(([before, after, status]) => (
                      <li key={before}><span className="story__before">{before}</span><span className="story__after">{after}<em>{status}</em></span></li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
        <div className="story__nav">
          {SERVICES_STACK.map((s) => <button type="button" key={s.id} data-story-go="" aria-label={s.title.join(' ')}><span /></button>)}
        </div>
      </div>
    </section>
  );
}
