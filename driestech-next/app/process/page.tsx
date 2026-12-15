import Page from '@/components/Page';
import { Hero, SectionHead, Accordion, JsonLd, LinkArrow } from '@/components/ui';
import { PROCESS_STEPS, FAQ } from '@/lib/content';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Our Process — How DriesTech Builds Software, Step by Step',
  description: 'From discovery to launch and support: how DriesTech plans, designs, builds and hands over software in Karachi — milestones, code access from day one, and no vendor lock-in.',
  path: '/process',
});

export default function ProcessPage() {
  return (
    <Page page="process">
      <JsonLd data={graph(
        { '@type': 'HowTo', name: 'How DriesTech builds software', url: abs('/process'), step: PROCESS_STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.body })) },
        crumbsLd([{ name: 'Process', path: '/process' }]),
      )} />
      <Hero
        h1={['How we', 'build']}
        lead="Six steps, no surprises. You always know what is happening, what it costs and what comes next."
        note={<p>Every project — a website, a store or a full CRM — runs through the same milestone process. You get access to the code from the first day, a demo at every milestone, and documentation you can hand to anyone.</p>}
        breadcrumb={[{ href: '/process', label: 'Process' }]}
      />

      <section className="process" aria-label="Process steps" data-process="">
        <div className="process__sticky" aria-hidden="true">
          <div className="process__counter"><span data-process-n="">01</span><small>/ {String(PROCESS_STEPS.length).padStart(2, '0')}</small></div>
          <div className="process__bar"><span data-process-bar="" /></div>
          <p className="process__now serif" data-process-title="">{PROCESS_STEPS[0].title}</p>
        </div>
        <ol className="process__steps">
          {PROCESS_STEPS.map((s, i) => (
            <li className="process__step" data-step={i} key={s.title}>
              <span className="process__n">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="display process__title">{s.title}</h2>
              <p className="process__body" data-words="">{s.body}</p>
              <div className="process__out">
                <h3>You get</h3>
                <ul>{s.out.map((o) => <li key={o}>{o}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section section--volt" aria-labelledby="pq-title">
        <SectionHead title={['Common', 'questions']} id="pq-title">
          <p className="note">Still deciding? These are the questions clients ask before we start.</p>
          <LinkArrow href="/contact#project">Start a project</LinkArrow>
        </SectionHead>
        <Accordion items={FAQ} />
      </section>
    </Page>
  );
}
