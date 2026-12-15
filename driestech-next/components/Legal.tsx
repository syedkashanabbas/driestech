import type { ReactNode } from 'react';
import Page from './Page';

export default function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <Page page="legal" cta={false}>
      <article className="post">
        <header className="post__head">
          <nav className="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><span aria-current="page">{title}</span></li></ol></nav>
          <h1 className="post__title display">{title}</h1>
          <p className="post__meta">Last updated {updated}</p>
        </header>
        <div className="post__layout"><div className="post__body prose">{children}</div></div>
      </article>
    </Page>
  );
}
