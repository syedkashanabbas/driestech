import Page from '@/components/Page';
import { Hero, Stack, SectionHead, LinkArrow, JsonLd } from '@/components/ui';
import { LEADERS } from '@/lib/content';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Our Team — Engineers & Designers in Karachi | DriesTech',
  description: 'Meet the DriesTech team in Karachi: CEO & founder Syed Kashan Abbas Naqvi, Anas Ashfaq and Prem Kumar, with specialists building software, websites and apps.',
  path: '/team',
});

export default function Team() {
  return (
    <Page page="team">
      <JsonLd data={graph(
        { '@type': 'AboutPage', url: abs('/team'), name: 'Team — DriesTech', about: { '@id': abs('/#org') } },
        crumbsLd([{ name: 'Team', path: '/team' }]),
        ...LEADERS.map((l) => ({ '@type': 'Person', name: `${l.first} ${l.last}`, jobTitle: l.role, image: abs(`/images/${l.img}.webp`), worksFor: { '@id': abs('/#org') }, sameAs: [l.linkedin, ...(l.sameAs || [])], knowsAbout: l.tags })),
      )} />
      <Hero
        h1={['Meet the', 'team']}
        lead="Meet the people turning bold ideas into software that actually ships."
        note={<p>A small core team in Karachi — a full-stack founder, a WordPress specialist and a full-stack developer — with 5+ years and 250+ projects behind it. The people you talk to are the people who build your product.</p>}
        breadcrumb={[{ href: '/team', label: 'Team' }]}
      />
      <Stack
        label="Leadership"
        items={LEADERS.map((l, i) => ({ id: `leader-${i + 1}`, title: [l.first, l.last], role: l.role, body: l.body, tags: l.tags, img: l.img, alt: `${l.first} ${l.last}, ${l.role} at DriesTech, Karachi`, href: l.linkedin, cta: 'LinkedIn profile' }))}
      />
      <section className="section section--volt" aria-labelledby="rest-title">
        <SectionHead title={['And the', 'specialists']} id="rest-title">
          <p className="lead serif">Behind the core team is a wider bench of developers, designers and specialists we bring in per project.</p>
          <p className="note">They work with our clients under NDA, so we keep their names private. Want to join them?</p>
          <LinkArrow href="/contact#careers">Work with us</LinkArrow>
        </SectionHead>
      </section>
    </Page>
  );
}
