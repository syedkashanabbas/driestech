import type { ReactNode } from 'react';
import type { StackItem } from '@/lib/content';

/* ---------- primitives ---------- */
export const Zigzag = ({ color }: { color?: string }) => <canvas className="zigzag" data-zigzag="" data-color={color} aria-hidden="true" />;

/** A 3D scene made of blocks (lib/effects/blocks). `shapes`: names from shapes.js; the last one is the resting shape. */
export const Blocks = ({ shapes, mode = 'free', className = '' }: { shapes: string; mode?: 'hero' | 'free'; className?: string }) => (
  <canvas className={`blocks ${className}`} data-blocks={shapes} data-mode={mode} aria-hidden="true" />
);

export function Lines({ lines }: { lines: (string | undefined)[] }) {
  return (
    <>
      {lines.filter(Boolean).map((l, i) => (
        <span className="line-mask" key={i}>
          <span>{l}</span>{' '}
        </span>
      ))}
    </>
  );
}

export const ArrowRight = () => (
  <svg viewBox="0 0 116 100" fill="currentColor" aria-hidden="true"><path d="M0 39h72L46 13 60 0l54 50-54 50-14-13 26-26H0z" /></svg>
);
export const ArrowDown = () => (
  <div className="hero__arrow" aria-hidden="true">
    <svg viewBox="0 0 100 120" fill="currentColor"><path d="M40 0h20l-2 74 26-26 14 14-48 52L2 62l14-14 26 26z" /></svg>
  </div>
);

/** Responsive WebP image: full size + small (-sm) variant, lazy, with intrinsic size to avoid layout shift. */
export function Img({ name, alt, w = 1400, h = 933, eager = false, className }: { name: string; alt: string; w?: number; h?: number; eager?: boolean; className?: string }) {
  return (
    <img
      className={className}
      src={`/images/${name}.webp`}
      srcSet={`/images/${name}-sm.webp ${Math.round(w / 2)}w, /images/${name}.webp ${w}w`}
      sizes="(max-width: 820px) 100vw, 45vw"
      alt={alt}
      width={w}
      height={h}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
);

export const LinkArrow = ({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) => {
  const ext = /^https?:|^mailto:|^tel:/.test(href);
  return (
    <a className={`link-arrow ${className}`} href={href} {...(ext && href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
      {children} <span aria-hidden="true">→</span>
    </a>
  );
};

/* ---------- sections ---------- */
export function Hero({ h1, kicker, lead, note, extra, breadcrumb, shape, chapter }: { h1: string[]; shape?: string; chapter?: ReactNode; kicker?: string; lead: ReactNode; note: ReactNode; extra?: ReactNode; breadcrumb?: { href: string; label: string }[] }) {
  return (
    <section className={`hero${shape ? ' hero--3d' : ''}`}>
      <canvas className="hero-field" data-hero-field="" aria-hidden="true" />
      {shape && <Blocks shapes={shape} mode="hero" className="blocks--hero" />}
      <div className="hero__main">
        {breadcrumb && (
          <nav className="crumbs" aria-label="Breadcrumb" data-hero-fade="">
            <ol>
              <li><a href="/">Home</a></li>
              {breadcrumb.map((b) => <li key={b.href}><a href={b.href}>{b.label}</a></li>)}
            </ol>
          </nav>
        )}
        <h1 className="display">{kicker && <span className="hero__kicker" data-hero-fade="">{kicker} </span>}<Lines lines={h1} /></h1>
        <p className="lead serif" data-hero-fade="">{lead}</p>
        {shape && <div className="hero__anchor hero__anchor--phone" data-blocks-anchor="" aria-hidden="true" />}
        <ArrowDown />
      </div>
      <div className="hero__side">
        <div className="note" data-hero-fade="">{note}</div>
        {extra}
        {shape && <div className="hero__anchor hero__anchor--side" data-blocks-anchor="" aria-hidden="true" />}
      </div>
      {chapter && <div className="hero__chapter">{chapter}</div>}
    </section>
  );
}

export function Stack({ items, label, nameSize = 'md' }: { items: StackItem[]; label: string; nameSize?: 'md' }) {
  return (
    <section className="stack" aria-label={label}>
      <h2 className="sr-only">{label}</h2>
      {items.map((it, i) => (
        <article className="stack__item" id={it.id} key={it.id}>
          <div className="stack__left">
            <h3 className={`stack__title display display--${nameSize}`}><Lines lines={it.title} /></h3>
            <div className="stack__lines"><Zigzag color="rgba(201,244,91,.32)" /></div>
          </div>
          <div className="stack__right">
            <span className="stack__count">{String(i + 1).padStart(2, '0')} — {String(items.length).padStart(2, '0')}</span>
            <p className="stack__role serif">{it.role}</p>
            <figure className="stack__media"><Img name={it.img} alt={it.alt} w={it.img.startsWith('team') ? 720 : 1400} h={it.img.startsWith('team') ? 648 : 933} /></figure>
            <p className="stack__body">{it.body}</p>
            {it.tags && <ul className="tags">{it.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
            {it.href && <LinkArrow href={it.href}>{it.cta || 'Find out more'}</LinkArrow>}
          </div>
        </article>
      ))}
    </section>
  );
}

export function Rest({ title, rows, id }: { title: string[]; rows: [string, string, string][]; id: string }) {
  return (
    <section className="rest" aria-labelledby={id}>
      <div className="rest__sticky">
        <div className="reveal__panel">
          <h2 className="display reveal__title" id={id}>
            {title.map((t, i) => <span key={i}>{t}{i < title.length - 1 && <br />}</span>)}
          </h2>
        </div>
      </div>
      <ol className="roster">
        {rows.map(([name, role, img], i) => (
          <li className="roster__row" data-img={`/images/${img}-sm.webp`} key={name}>
            <span className="roster__n">{i + 1}</span><span className="roster__name">{name}</span><span className="roster__role">{role}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SectionHead({ title, id, children }: { title: string[]; id: string; children?: ReactNode }) {
  return (
    <div className="section__head">
      <h2 className="display display--sm" id={id}><Lines lines={title} /></h2>
      <div>{children}</div>
    </div>
  );
}

export function Accordion({ items, ids }: { items: [string, ReactNode][]; ids?: string[] }) {
  return (
    <div className="acc">
      {items.map(([t, d], k) => {
        const id = ids?.[k] || `acc-${k}-${t.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        return (
          <div className="acc__item" id={ids?.[k]} key={id}>
            <h3>
              <button className="acc__btn" type="button" aria-expanded="false" aria-controls={`p-${id}`}>
                <span className="n">{String(k + 1).padStart(2, '0')}</span><span className="t">{t}</span><span className="plus" aria-hidden="true">+</span>
              </button>
            </h3>
            <div className="acc__panel" id={`p-${id}`}><div><p>{d}</p></div></div>
          </div>
        );
      })}
    </div>
  );
}

export function Cta() {
  return (
    <section className="cta" aria-label="Get in touch">
      <a className="cta__band cta__band--forest" href="/contact">
        <span className="cta__eyebrow">Contact</span><span className="cta__sub">Get in contact with us</span>
        <span className="cta__word">Contact</span><span className="cta__arrow"><ArrowRight /></span>
      </a>
      <a className="cta__band cta__band--sage" href="/contact#project">
        <span className="cta__eyebrow">Start a project</span><span className="cta__sub">Your ideas are welcome</span>
        <span className="cta__word">Pitch us</span><span className="cta__arrow"><ArrowRight /></span>
      </a>
      <a className="cta__band cta__band--volt cta__band--reverse" href="/contact#careers">
        <span className="cta__eyebrow">Careers</span><span className="cta__sub">Want to build with us?</span>
        <span className="cta__arrow"><ArrowRight /></span><span className="cta__word">Join us</span>
      </a>
    </section>
  );
}
