import Page from '@/components/Page';
import { Hero, JsonLd } from '@/components/ui';
import { meta, graph, crumbsLd } from '@/lib/seo';
import { abs } from '@/lib/site';

export const metadata = meta({
  title: 'Lab — Small Interactive Experiments | DriesTech',
  description: 'The DriesTech lab: small interactive experiments in type, canvas and motion that we play with between client projects. Built in plain JavaScript, they work on phones too.',
  path: '/lab',
});

const EXPERIMENTS = [
  { id: 'repel', n: '01', title: 'Repel', text: 'Every letter keeps its distance. Move your mouse — or drag a finger — through the word.' },
  { id: 'fold', n: '02', title: 'Fold', text: 'The zigzag lines from our brand, live. Change the spacing and the wave and watch the fold travel.' },
  { id: 'glow', n: '03', title: 'Glow brush', text: 'Paint on a grid of dots. Each one lights up volt green, then slowly fades back to the dark.' },
];

export default function LabPage() {
  return (
    <Page page="lab">
      <JsonLd data={graph({ '@type': 'CollectionPage', name: 'DriesTech Lab', url: abs('/lab') }, crumbsLd([{ name: 'Lab', path: '/lab' }]))} />
      <Hero
        h1={['The', 'lab']}
        lead="Small experiments in type, canvas and motion — the playground between client projects."
        note={<p>Nothing here is a product. These are the toys we build to test ideas before they end up in client work. Each one is plain JavaScript on a 2D canvas, so it runs on an old phone too.</p>}
        breadcrumb={[{ href: '/lab', label: 'Lab' }]}
      />
      {EXPERIMENTS.map((e) => (
        <section className={`lab lab--${e.id}`} aria-labelledby={`lab-${e.id}`} key={e.id}>
          <header className="lab__head">
            <span className="lab__n">{e.n}</span>
            <h2 className="display lab__title" id={`lab-${e.id}`}>{e.title}</h2>
            <p className="lab__text">{e.text}</p>
          </header>
          {e.id === 'repel' && (
            <div className="lab__stage lab__stage--repel" data-lab-repel="" aria-label="Interactive word DRIESTECH">
              <p className="lab__word display" aria-hidden="true">{'DRIESTECH'.split('').map((c, i) => <span key={i}>{c}</span>)}</p>
            </div>
          )}
          {e.id === 'fold' && (
            <div className="lab__stage lab__stage--fold">
              <canvas data-lab-fold="" aria-hidden="true" />
              <div className="lab__controls">
                <label>Spacing <input type="range" min="6" max="40" defaultValue="14" data-fold-gap="" /></label>
                <label>Wave <input type="range" min="0" max="80" defaultValue="34" data-fold-amp="" /></label>
                <label>Speed <input type="range" min="0" max="30" defaultValue="8" data-fold-speed="" /></label>
              </div>
            </div>
          )}
          {e.id === 'glow' && (
            <div className="lab__stage lab__stage--glow">
              <canvas data-lab-glow="" aria-hidden="true" />
              <button type="button" className="lab__btn" data-glow-clear="">Clear</button>
            </div>
          )}
        </section>
      ))}
    </Page>
  );
}
