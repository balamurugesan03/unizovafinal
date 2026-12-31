import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { asset } from '../lib/api';
import { onTheme, useSite } from '../lib/hooks';
import { FormStatus, SmartLink, SocialIcon, tel, useForm } from './ui';
import { getSocials } from '../lib/socials';

function NavItems({ mobile }) {
  const { navigation = {} } = useSite();
  const { pathname } = useLocation();
  // These items go to their own page even if the saved menu still links them to "#".
  const pages = { solutions: '/solutions', 'our works': '/projects' };
  const linkOf = (item) => (!item.link || item.link === '#' ? pages[item.label?.trim().toLowerCase()] || item.link : item.link);
  const isActive = (link) => link && link !== '#' && (link === '/' ? pathname === '/' : pathname.startsWith(link));
  const megaActive = (navigation.megaMenu || []).some((g) => g.links.some((l) => isActive(l.link)));

  return (
    <ul className={mobile ? 'navbar-nav h-100' : 'nav navbar-nav'}>
      {(navigation.menu || []).map((item) =>
        item.type === 'mega' ? (
          <li key={item.id} className={`dropdown nav-item ${megaActive ? 'active' : ''}`}>
            <a className="nav-link" href="#" onClick={(e) => e.preventDefault()} data-bs-toggle="dropdown">
              {item.label}
              <i className="fa-solid fa-chevron-down" />
            </a>
            <ul className="dropdown-menu megamenu dropdown-menu-lg">
              <li>
                <div className="container">
                  <div className="row">
                    {(navigation.megaMenu || []).map((group) => (
                      <div key={group.id} className="col-sm-6 col-md-3">
                        <h6 className="nav-title">{group.title}</h6>
                        <ul className="list-unstyled">
                          {group.links.map((l) => (
                            <li key={l.id}>
                              <SmartLink className={`dropdown-item ${isActive(l.link) ? 'active' : ''}`} to={l.link}>
                                <span>{l.label}</span>
                              </SmartLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </li>
            </ul>
          </li>
        ) : (
          <li key={item.id} className={`nav-item ${isActive(linkOf(item)) ? 'active' : ''}`}>
            <SmartLink className="nav-link" to={linkOf(item)}>
              {item.label}
            </SmartLink>
          </li>
        )
      )}
    </ul>
  );
}

function Socials() {
  const { settings } = useSite();
  return getSocials(settings).map((s) => (
    <li key={s.id}>
      <a href={s.url} target="_blank" rel="noreferrer" aria-label={s.name}>
        <i className="icon">
          <SocialIcon icon={s.icon} />
        </i>
      </a>
    </li>
  ));
}

function Header({ inner }) {
  const { settings } = useSite();
  return (
    <>
      <header className={`header header-sticky ${inner ? 'header-inner' : ''}`}>
        <nav className="navbar navbar-static-top navbar-expand-lg">
          <div className="container main-header">
            <Link className="navbar-brand" to="/">
              <img className="img-fluid" src={asset(settings.logo)} alt={settings.siteName} />
            </Link>
            <div className="navbar-collapse collapse">
              <NavItems />
            </div>
            <div className="action-group">
              <div className="header-phone-number">
                <a href={tel(settings.phone)} aria-label="Call us">
                  <i className="fa-solid fa-phone-volume" />
                </a>
              </div>
              <a className="menu-btn hamburger" href="#" aria-label="Open company info panel" data-bs-toggle="offcanvas" data-bs-target="#offcanvasRight" aria-controls="offcanvasRight">
                <span className="hamburger-container">
                  <span className="hamburger-inner" />
                  <span className="hamburger-hidden" />
                </span>
              </a>
              <div className="mobile-action d-block d-lg-none">
                <div className="mobile-hamburger">
                  <a className="hamburger" href="#" aria-label="Open menu" data-bs-toggle="offcanvas" data-bs-target="#menuOffcanvas" aria-controls="menuOffcanvas">
                    <span className="hamburger-container">
                      <span className="hamburger-inner" />
                      <span className="hamburger-hidden" />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <div className="offcanvas main-menu-offcanvas offcanvas-end" tabIndex="-1" id="menuOffcanvas">
        <div className="offcanvas-header">
          <h5 className="offcanvas-title">Main Menu</h5>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="offcanvas-body lenis-scroll-disable">
          <div className="body-inner h-100 pe-3 lenis-scroll-disable">
            <nav className="navbar h-100">
              <NavItems mobile />
            </nav>
          </div>
        </div>
      </div>

      <div className="offcanvas offcanvas-end header-sidepanel bg-white" tabIndex="-1" id="offcanvasRight">
        <div className="offcanvas-header text-end justify-content-end">
          <button type="button" className="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="offcanvas-body lenis-scroll-disable">
          <div className="sidebar-menu h-100 d-flex flex-column">
            <div className="about-us-box">
              <h5 className="title">{settings.sidebarTitle}</h5>
              <p>{settings.sidebarText}</p>
            </div>
            <div className="widget-social">
              <ul className="social-icon">
                {getSocials(settings).map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      <i className="icon">
                        <SocialIcon icon={s.icon} />
                      </i>
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="contact-info-box">
              <h4 className="title">Contact Details</h4>
              <ul>
                <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
                <li><a href={tel(settings.phone)}>{settings.phone}</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Footer headings are <h2> for a correct heading outline, sized like the template's h5.
const FOOTER_HEADING = { fontSize: 26, lineHeight: "normal" };
const FOOTER_PHONE = { ...FOOTER_HEADING, color: "#fff" };

function Footer() {
  const { settings, navigation } = useSite();
  const { bind, submit, status } = useForm({ email: '' });
  return (
    <footer className="site-footer footer-dark">
      <div className="footer-main">
        <div className="container">
          <div className="grid-wrapper grid-xl-4 grid-md-2 grid-xs-1">
            <div className="item">
              <Link className="footer-logo" to="/">
                <img loading="lazy" className="img-fluid" src={asset(settings.footerLogo || settings.logo)} alt={settings.siteName} />
              </Link>
            </div>
            <div className="item">
              <div className="widget">
                <h2 className="widget-title" style={FOOTER_HEADING}>{settings.footerOfficeTitle}</h2>
              </div>
              <div className="contact-info-box">
                <ul>
                  <li><a className="email" href={`mailto:${settings.email}`}>{settings.email}</a></li>
                  <li><a href={tel(settings.phone)}>{settings.phone}</a></li>
                </ul>
              </div>
              <div className="contact-number-main">
                <p className="h5 mb-0" style={FOOTER_PHONE}>{settings.phone}</p>
              </div>
            </div>
            <div className="item">
              <div className="widget-menu">
                <h2 className="widget-title" style={FOOTER_HEADING}>{navigation.footerLinksTitle}</h2>
                <ul className="list-unstyled">
                  {(navigation.footerLinks || []).map((l) => (
                    <li key={l.id}>
                      <SmartLink to={l.link}>{l.label}</SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="item">
              <div className="widget widget-newsletter">
                <h2 className="widget-title" style={FOOTER_HEADING}>{settings.newsletterTitle}</h2>
                <div className="newsletter-description">{settings.newsletterText}</div>
                <form className="newsletter-form" onSubmit={submit('/site-api/subscribers')}>
                  <input type="email" className="form-control" placeholder="Enter Your Email" required {...bind('email')} />
                  <button type="submit" className="subscribe-btn" aria-label="Subscribe" disabled={status.state === 'sending'}>
                    <i className="fa-solid fa-paper-plane" />
                  </button>
                </form>
                <FormStatus status={status.state === 'done' ? { ...status, message: 'Thanks for subscribing!' } : status} />
              </div>
            </div>
          </div>
        </div>
        {settings.footerMarquee && (
          <div className="container-fluid p-0">
            <div className="row g-0">
              <div className="col-md-12">
                <div className="marquee-wrapper marquee-style-3 marquee-fade">
                  <div className="marquee-inner">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="marquee-item">
                        <span className="title">{settings.footerMarquee}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="footer-copyright">
        <div className="container">
          <div className="row">
            <div className="col-md-6">
              <p className="copyright-info">{settings.copyright}</p>
            </div>
            <div className="col-md-6 mt-2 mt-md-0 text-md-end">
              <div className="widget-social">
                <span className="follow-title">{settings.followText}</span>
                <ul className="social-icon">
                  <Socials />
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Service pages get the template's "inner-pages" styling; these pages don't.
const STATIC_PAGES = ['/', '/about-us', '/industries', '/contact-us'];

export default function Layout() {
  const { settings } = useSite();
  const { pathname } = useLocation();

  useEffect(() => onTheme((T) => T.initGlobal()), []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false; // keep the browser's own scroll position on first load
      return;
    }
    window.Theme?.closeMenus();
    window.Theme?.scrollTop(true);
  }, [pathname]);

  useEffect(() => {
    const link = document.querySelector('link[rel="icon"]');
    if (link && settings.favicon) link.href = asset(settings.favicon);
  }, [settings.favicon]);

  // Google Analytics 4. The server adds it to the page in production; this covers development.
  // GA4's enhanced measurement records page views on client-side navigation automatically.
  const gaId = settings.seo?.gaId;
  useEffect(() => {
    if (!gaId || window.gtag) return;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
  }, [gaId]);

  return (
    <>
      <div id="cursor">
        <div className="cursor__circle" />
      </div>
      <div id="page" className="main">
        <Header inner={pathname !== '/'} />
        <div className={`site-content ${STATIC_PAGES.includes(pathname) ? '' : 'inner-pages'}`}>
          <Outlet />
        </div>
        <Footer />
        <div className="back-to-top">
          <svg className="progress-circle svg-content" width="100%" height="100%" viewBox="-1 -1 102 102">
            <path d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98" />
          </svg>
        </div>
      </div>
    </>
  );
}
