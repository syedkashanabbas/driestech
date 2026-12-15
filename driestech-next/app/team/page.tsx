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
        { '@type': 'Person', name: LEADERS[0].first + ' ' + LEADERS[0].last, jobTitle: LEADERS[0].role, worksFor: { '@id': abs('/#org') } },
      )} />
      <Hero
        h1={['Meet the', 'team']}
        lead="Meet the people turning bold ideas into software that actually ships."
        note={<p>From system architects to interface shapers, our crew is as dynamic as the products we build. This is the team that obsesses over every commit, every screen, every release — making sure your business is handled with care.</p>}
        breadcrumb={[{ href: '/team', label: 'Team' }]}
      />
      <Stack
        label="Leadership"
        items={LEADERS.map((l, i) => ({ id: `leader-${i + 1}`, title: [l.first, l.last], role: l.role, body: l.body, img: l.img, alt: `Portrait of ${l.first} ${l.last}, ${l.role} at DriesTech` }))}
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
