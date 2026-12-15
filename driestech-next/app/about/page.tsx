import Page from '@/components/Page';
import { Hero, SectionHead, Accordion, LinkArrow, JsonLd, Img } from '@/components/ui';
import { PROCESS } from '@/lib/content';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'About DriesTech — Software House & IT Company in Karachi',
  description: 'About DriesTech, a Karachi software house led by Syed Kashan Abbas Naqvi: 5+ years and 250+ projects, milestone-based delivery and zero vendor lock-in.',
  path: '/about',
});

export default function About() {
  return (
    <Page page="about">
      <JsonLd data={graph({ '@type': 'AboutPage', name: 'About DriesTech', url: abs('/about'), about: { '@id': abs('/#org') } }, crumbsLd([{ name: 'About', path: '/about' }]))} />
      <Hero
        h1={['Built in', 'Karachi']}
        lead="A young studio with a simple promise: software you fully own."
        note={<p>Our team has 5+ years and 250+ projects of client work behind it — websites, online stores and business systems for clients in Pakistan, the UAE, Spain, Canada and beyond. In 2025 Syed Kashan Abbas Naqvi brought it together as DriesTech. We stay deliberately small, so you always talk to the people actually building your product.</p>}
        breadcrumb={[{ href: '/about', label: 'About' }]}
      />
      <section className="section section--volt" aria-labelledby="story-title">
        <SectionHead title={['Our', 'story']} id="story-title">
          <p className="lead serif" data-words="">We started DriesTech because too many businesses were stuck with software they couldn’t change, couldn’t move and didn’t understand.</p>
          <p className="note">Our answer is transparent engineering: milestone-based delivery, continuous code access, automated tests on the workflows that matter, and documentation you can hand to anyone. Featured at the Young CEO Summit, we keep growing one honest partnership at a time.</p>
        </SectionHead>
      </section>
      <section className="section section--ink" aria-labelledby="fit-title">
        <SectionHead title={['Before we', 'kick off']} id="fit-title">
          <p className="lead serif text-volt" data-words="">Is DriesTech the right fit for your project? Before any agreement is signed, three things.</p>
        </SectionHead>
        <div className="principles principles--3">
          {[
            ['Codebase access & risk assessment', 'Bringing an existing codebase? We assess its technical health under a strict NDA — with a clause that lets either party walk away if it turns out unmaintainable.'],
            ['Two-question audit', 'Scalability: can your architecture support future features? Continuity: can we successfully take over from your previous team?'],
            ['Zero vendor lock-in', 'No proprietary dependencies, hidden code or opaque implementations. We earn your partnership, we never force it.'],
          ].map(([t, d], i) => (
            <div className="principle" data-reveal="" key={t}><span className="principle__n">0{i + 1}</span><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>
      <section className="section" aria-labelledby="how-title">
        <SectionHead title={['How we', 'work']} id="how-title">
          <p className="note">A clear, milestone-based process so you always know what is happening, what it costs and what comes next.</p>
        </SectionHead>
        <Accordion items={PROCESS} />
      </section>
      <section className="section section--paper" aria-labelledby="people-title">
        <SectionHead title={['The people', 'behind it']} id="people-title">
          <p className="note">Syed Kashan Abbas Naqvi, Anas Ashfaq and Prem Kumar — plus the specialists we bring in per project.</p>
          <LinkArrow href="/team">Meet the team</LinkArrow>
        </SectionHead>
        <div className="team-gallery">
          {[
            ['team-candid-kashan', 'Syed Kashan Abbas Naqvi, CEO & Founder of DriesTech'],
            ['team-candid-anas', 'Anas Ashfaq, WordPress Developer at DriesTech'],
            ['team-candid-prem', 'Prem Kumar, Full-Stack Developer at DriesTech'],
          ].map(([img, alt]) => (
            <figure className="team-gallery__item" data-reveal="" key={img}><Img name={img} alt={alt} w={720} h={960} /></figure>
          ))}
        </div>
      </section>
    </Page>
  );
}
