import Page from '@/components/Page';
import { Hero, Stack, Rest, JsonLd } from '@/components/ui';
import { WORK, INDUSTRIES, slugify } from '@/lib/content';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Work & Case Studies — Software Projects by DriesTech Karachi',
  description: 'DriesTech portfolio: websites, online stores and business software for clients in Pakistan, UAE, Spain, Canada and beyond — ABC Bees, Shkara Global and more.',
  path: '/work',
});

export default function WorkPage() {
  return (
    <Page page="work">
      <JsonLd data={graph({ '@type': 'CollectionPage', name: 'DriesTech work', url: abs('/work') }, crumbsLd([{ name: 'Work', path: '/work' }]))} />
      <Hero
        h1={['Selected', 'work']}
        lead="What is a promise without proof of work?"
        note={<p>Live websites, online stores and business systems for clients in Pakistan, the UAE, Spain, Canada and beyond. Every project below is live — click through and try it.</p>}
        breadcrumb={[{ href: '/work', label: 'Work' }]}
      />
      <Stack
        label="Case studies"
        items={WORK.map((w) => {
          const [a, ...b] = w.title.split(' ');
          return { id: slugify(w.title), title: [a, b.join(' ') || undefined], role: w.place ? `${w.cat} · ${w.place}` : w.cat, body: w.desc, tags: w.tags, img: w.img, alt: `${w.title} website by DriesTech`, href: w.url || '/contact', cta: w.url ? 'Visit live site' : 'Start a similar project' };
        })}
      />
      <Rest title={['Industries', 'we have', 'built for']} rows={INDUSTRIES} id="ind-title" />
    </Page>
  );
}
