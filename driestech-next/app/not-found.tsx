import Page from '@/components/Page';
import { LinkArrow } from '@/components/ui';

export const metadata = { title: 'Page not found', description: 'This page does not exist. Explore DriesTech services, work and blog.' };

export default function NotFound() {
  return (
    <Page page="404" cta={false}>
      <section className="notfound">
        <div>
          <h1 className="display">404</h1>
          <p className="lead serif notfound__lead">This page took a wrong turn.</p>
          <div className="hero-links"><LinkArrow href="/">Back to home</LinkArrow><LinkArrow href="/services">Our services</LinkArrow><LinkArrow href="/blog">Read the blog</LinkArrow></div>
        </div>
      </section>
    </Page>
  );
}
