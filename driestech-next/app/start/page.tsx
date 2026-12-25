import ProjectBuilder from '@/components/ProjectBuilder';
import { WORK, slugify } from '@/lib/content';
import { meta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = meta({ title: 'Start a Project — See Your App First | DriesTech', description: 'Answer four quick questions and see your own AI agent, website, app or business system take shape. Then send us the brief. We reply within one working day.', path: '/start' });

/** Landing page for adverts and social posts: straight to the builder, no intro and no menu. */
export default function Start() {
  return (
    <div className="start" id="main">
      <header className="start__top">
        <a href="/"><img src="/brand/mark-volt.webp" alt="" width={240} height={231} />DriesTech</a>
        <a href={SITE.whatsapp} target="_blank" rel="noopener">WhatsApp us</a>
      </header>
      <div role="main">
        <ProjectBuilder title="h1" />
        <section className="start__proof" aria-labelledby="proof-title">
          <h2 className="display" id="proof-title">Things we already built</h2>
          <ul>{WORK.slice(0, 4).map((w) => <li key={w.title}><a href={`/work/${slugify(w.title)}`}><b>{w.title}</b><span>{w.desc}</span></a></li>)}</ul>
        </section>
      </div>
      <footer className="start__foot">
        <span>{SITE.name}, {SITE.city}, Pakistan</span><a href="/privacy-policy">Privacy</a><a href="/terms">Terms</a><a href="/legal-notice">Legal notice</a><a href="/accessibility">Accessibility</a><button type="button" data-open-consent="">Cookie settings</button>
      </footer>
    </div>
  );
}
