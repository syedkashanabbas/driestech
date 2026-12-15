import Page from '@/components/Page';
import { Hero, Stack, Rest, JsonLd } from '@/components/ui';
import { LEADERS, TEAM_REST } from '@/lib/content';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Our Team — Engineers & Designers in Karachi | DriesTech',
  description: 'Meet the DriesTech team: engineers, designers and builders in Karachi led by CEO & founder Syed Kashan Abbas Naqvi, crafting custom software, CRMs and apps.',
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
      <Rest title={['Meet the', 'rest of', 'the team', 'members']} rows={TEAM_REST.map(([n, r], i) => [n, r, `team-${String(i + 7).padStart(2, '0')}`])} id="rest-title" />
    </Page>
  );
}
