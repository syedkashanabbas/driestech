import Page from '@/components/Page';
import { LinkArrow } from '@/components/ui';

export const metadata = { title: 'Page not found', description: 'This page does not exist. Explore DriesTech services, work and blog.', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <Page page="404" cta={false}>
      <section className="notfound">
        <canvas className="hero-field" data-hero-field="" aria-hidden="true" />
        <p className="notfound__kicker">Error 404 · page not found</p>
        <div className="notfound__stage" data-lab-repel="">
          <h1 className="display notfound__code" aria-label="404">
            <span className="lab__word" aria-hidden="true"><span>4</span><span>0</span><span>4</span></span>
          </h1>
        </div>
        <p className="lead serif notfound__lead">This page took a wrong turn. <span className="text-volt">Push the numbers around</span> — then pick a way back.</p>
        <ul className="notfound__links">
          <li><LinkArrow href="/">Home</LinkArrow></li>
          <li><LinkArrow href="/work">Case studies</LinkArrow></li>
          <li><LinkArrow href="/services">Services</LinkArrow></li>
          <li><LinkArrow href="/process">How we work</LinkArrow></li>
          <li><LinkArrow href="/lab">The lab</LinkArrow></li>
          <li><LinkArrow href="/contact">Contact</LinkArrow></li>
        </ul>
      </section>
    </Page>
  );
}
