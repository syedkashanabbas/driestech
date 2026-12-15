import Page from '@/components/Page';
import { Hero, Stack, Rest, JsonLd } from '@/components/ui';
import { WORK, INDUSTRIES, slugify } from '@/lib/content';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Work & Case Studies — Software Projects by DriesTech Karachi',
  description: 'Case studies from DriesTech: trading software for Dhaga Button, the Qaabil learning platform, SpeedEx Fiber ISP operations, a manufacturing ERP and more.',
  path: '/work',
});

export default function WorkPage() {
  return (
    <Page page="work">
      <JsonLd data={graph({ '@type': 'CollectionPage', name: 'DriesTech work', url: abs('/work') }, crumbsLd([{ name: 'Work', path: '/work' }]))} />
      <Hero
        h1={['Selected', 'work']}
        lead="What is a promise without proof of work?"
        note={<p>Live systems running sales, stock, learning and operations for businesses across Pakistan and beyond. Some case studies use placeholder artwork while we prepare full write-ups.</p>}
        breadcrumb={[{ href: '/work', label: 'Work' }]}
      />
      <Stack
        label="Case studies"
        items={WORK.map((w) => {
          const [a, ...b] = w.title.split(' ');
          return { id: slugify(w.title), title: [a, b.join(' ') || undefined], role: w.cat, body: w.desc, tags: w.tags, img: w.img, alt: `${w.title} project preview`, href: '/contact', cta: 'Start a similar project' };
        })}
      />
      <Rest title={['Industries', 'we have', 'built for']} rows={INDUSTRIES} id="ind-title" />
    </Page>
  );
}
