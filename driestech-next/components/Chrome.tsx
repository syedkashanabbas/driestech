import { NAV, SITE } from '@/lib/site';
import { getServices } from '@/lib/md';
import { ArrowRight, Zigzag } from './ui';

/** Fixed site chrome: loader, left rail (logo, progress, menu toggle), right rail (clock, tagline) and the menu overlay. */
export function Chrome({ page }: { page: string }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <div className="loader" aria-hidden="true">
        <Zigzag color="rgba(245,243,236,.12)" />
        <div className="loader__logo">
          <span><img src="/brand/mark-white.webp" alt="" width={240} height={231} /></span>
          <span>DriesTech</span>
        </div>
        <p className="loader__to" data-loader-to=""></p>
      </div>

      <header className="rail rail--left">
        <a className="rail__logo" href="/" aria-label="DriesTech home">
          <img src="/brand/mark-white.webp" alt="DriesTech" width={240} height={231} />
        </a>
        <div className="rail__progress" aria-hidden="true"><span /></div>
        <button className="rail__toggle" type="button" aria-expanded="false" aria-controls="site-menu" aria-label="Open menu">
          <span className="bar" /><span className="bar" />
        </button>
        <span className="rail__scroll" aria-hidden="true">Scroll for more</span>
      </header>

      <aside className="rail rail--right" aria-hidden="true">
        <span className="rail__time" data-clock="">--:-- PKT</span>
        <span className="rail__tag">Crafting software<br />that moves you</span>
      </aside>

      <nav className="menu" id="site-menu" aria-label="Main navigation" hidden>
        <div className="menu__panel">
          <Zigzag color="rgba(201,244,91,.22)" />
          <ul className="menu__links">
            {NAV.map((n) => (
              <li key={n.key}>
                <a href={n.href} data-nav={n.key} aria-current={page === n.key ? 'page' : undefined} className={page === n.key ? 'is-current' : undefined}>
                  <i><ArrowRight /></i>{n.label}
                </a>
              </li>
            ))}
          </ul>
          <ul className="menu__social">
            <li><a href={SITE.social.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
            <li><a href={SITE.social.instagram} target="_blank" rel="noopener">Instagram</a></li>
            <li><a href={`mailto:${SITE.email}`}>Email</a></li>
            <li><a href={SITE.whatsapp} target="_blank" rel="noopener">WhatsApp</a></li>
            <li><a href={`tel:${SITE.phoneHref}`}>Call {SITE.phone}</a></li>
          </ul>
        </div>
        <div className="menu__media">
          <img src="/images/studio.webp" alt="" width={1400} height={933} loading="lazy" />
          <p className="menu__caption">Karachi, Sindh — 5+ years, 250+ projects</p>
        </div>
      </nav>
    </>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <Zigzag color="rgba(201,244,91,.12)" />
      <div className="footer__inner">
        <a className="footer__logo" href="/" aria-label="DriesTech home">
          <img className="footer__mark" src="/brand/mark-volt.webp" alt="" width={240} height={231} loading="lazy" />
          <span>DRIES</span><span>TECH</span>
        </a>
        <div className="footer__cols">
          <div className="footer__col footer__col--wide">
            <p className="footer__label">Address</p>
            <address>Karachi, Sindh,<br />Pakistan</address>
          </div>
          <div className="footer__col">
            <p className="footer__label">Explore</p>
            <ul>{NAV.map((n) => <li key={n.key}><a href={n.href}>{n.label}</a></li>)}<li><a href="/lab">Lab</a></li></ul>
          </div>
          <div className="footer__col">
            <p className="footer__label">Services</p>
            <ul>{getServices().map((s) => <li key={s.slug}><a href={`/services/${s.slug}`}>{s.title}</a></li>)}</ul>
          </div>
          <div className="footer__col">
            <p className="footer__label">Follow us</p>
            <ul>
              <li><a href={SITE.social.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
              <li><a href={SITE.social.instagram} target="_blank" rel="noopener">Instagram</a></li>
              <li><a href={SITE.whatsapp} target="_blank" rel="noopener">WhatsApp</a></li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <p className="footer__copy">
            Copyright © {year} DriesTech · <a href={`tel:${SITE.phoneHref}`}>{SITE.phone}</a> · <a href="/privacy-policy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/legal-notice">Legal notice</a> · <a href="/accessibility">Accessibility</a> · <a href="/login" rel="nofollow">Team login</a> ·{' '}
            <button type="button" className="footer__cookies" data-open-consent="">Cookie settings</button>
          </p>
          <div className="footer__hello">
            <p className="footer__label">Say hello</p>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
