import { getSocials } from './socials';

// SEO helpers shared by the browser (client navigation) and the server (server-side rendering),
// so both always produce the same <head>.

export const STATIC_ROUTES = {
  '/': { kind: 'home', api: ['/site-api/content/home'] },
  '/about-us': { kind: 'about', api: ['/site-api/content/about'], crumb: 'About Us' },
  '/industries': { kind: 'industries', api: ['/site-api/content/industriesPage', '/site-api/collections/industries'], crumb: 'Industries' },
  '/projects': { kind: 'projects', api: [], crumb: 'Our Works' },
  '/solutions': { kind: 'solutions', api: [], crumb: 'Solutions' },
  '/contact-us': { kind: 'contact', api: ['/site-api/content/contactPage'], crumb: 'Contact Us' },
};

export function routeInfo(pathname) {
  if (STATIC_ROUTES[pathname]) return STATIC_ROUTES[pathname];
  const m = pathname.match(/^\/([a-z0-9-]+)$/i);
  if (m) return { kind: 'service', slug: m[1], api: [`/site-api/services/slug/${m[1]}`] };
  return { kind: 'missing', api: [] };
}

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const abs = (origin, src) => (!src ? '' : /^https?:\/\//.test(src) ? src : origin + (src.startsWith('/') ? src : '/' + src));

// Build everything that goes into <head> for one page.
export function buildHead({ pathname, site, page, notFound, origin }) {
  const settings = site?.settings || {};
  const cfg = settings.seo || {};
  const base = (cfg.siteUrl || origin || '').replace(/\/$/, '');
  const route = routeInfo(pathname);
  const seo = page?.seo || {};
  const siteName = settings.siteName || '';
  const url = base + (pathname === '/' ? '/' : pathname);

  if (notFound || !page) {
    return {
      title: `Page not found | ${siteName}`,
      description: '',
      robots: 'noindex, follow',
      meta: [],
      links: [],
      jsonLd: [],
    };
  }

  const pageTitle = page.banner?.title || page.title || route.crumb || '';
  const title = clean(seo.title) || [pageTitle, siteName].filter(Boolean).join(' | ');
  const description = clean(seo.description || page.banner?.description || page.intro?.paragraphs?.[0]?.text || page.about?.text || settings.sidebarText).slice(0, 300);
  const image = abs(base, seo.ogImage || page.banner?.image || page.intro?.image || page.hero?.images?.[0]?.image || cfg.defaultOgImage || settings.logo);
  const noindex = cfg.noindexSite || seo.noindex;

  const meta = [
    ['name', 'description', description],
    ['name', 'keywords', clean(seo.keywords)],
    ['property', 'og:type', route.kind === 'home' ? 'website' : 'article'],
    ['property', 'og:site_name', siteName],
    ['property', 'og:locale', cfg.locale || 'en_IN'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', image],
    ['property', 'og:image:alt', pageTitle || siteName],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image],
    ['name', 'twitter:site', cfg.twitterHandle],
    ['name', 'google-site-verification', cfg.googleVerification],
    ['name', 'msvalidate.01', cfg.bingVerification],
  ].filter((m) => m[2]);

  // ---- Structured data ----
  const orgId = base + '/#organization';
  const phone = settings.phone;
  const addr = cfg.address || {};
  const org = {
    '@context': 'https://schema.org',
    '@type': cfg.businessType || 'ProfessionalService',
    '@id': orgId,
    name: siteName,
    url: base + '/',
    logo: abs(base, settings.logo),
    image: abs(base, cfg.defaultOgImage || settings.logo),
    description: clean(cfg.businessDescription || settings.sidebarText),
    telephone: phone,
    email: settings.email,
    sameAs: getSocials(settings).map((s) => s.url).filter(Boolean),
    areaServed: cfg.areaServed || undefined,
    priceRange: cfg.priceRange || undefined,
  };
  if (addr.street || addr.locality) {
    org.address = {
      '@type': 'PostalAddress',
      streetAddress: addr.street,
      addressLocality: addr.locality,
      addressRegion: addr.region,
      postalCode: addr.postalCode,
      addressCountry: addr.country,
    };
  }
  if (cfg.latitude && cfg.longitude) org.geo = { '@type': 'GeoCoordinates', latitude: cfg.latitude, longitude: cfg.longitude };

  const jsonLd = [org];
  if (route.kind === 'home') {
    jsonLd.push({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': base + '/#website', url: base + '/', name: siteName, publisher: { '@id': orgId } });
  } else {
    const crumbName = route.crumb || pageTitle;
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
        { '@type': 'ListItem', position: 2, name: crumbName, item: url },
      ],
    });
  }
  if (route.kind === 'service') {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: clean(page.intro?.title || pageTitle),
      serviceType: pageTitle,
      description,
      url,
      image: image || undefined,
      provider: { '@id': orgId },
      areaServed: cfg.areaServed || undefined,
      hasOfferCatalog: page.features?.items?.length
        ? {
            '@type': 'OfferCatalog',
            name: clean(page.features.title) || pageTitle,
            itemListElement: page.features.items.map((f) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: clean(f.title), description: clean(f.description) } })),
          }
        : undefined,
    });
  }
  if (route.kind === 'contact') {
    jsonLd.push({ '@context': 'https://schema.org', '@type': 'ContactPage', url, name: title, about: { '@id': orgId } });
  }
  if (route.kind === 'about') {
    jsonLd.push({ '@context': 'https://schema.org', '@type': 'AboutPage', url, name: title, about: { '@id': orgId } });
  }

  const links = [['canonical', url]];
  // Fetch the home hero image early: it is the largest element on screen (LCP).
  const hero = route.kind === 'home' && page.hero?.images?.[0]?.image;
  if (hero) links.push(['preload', hero, 'image']);

  return {
    title,
    description,
    robots: noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    meta,
    links,
    jsonLd,
  };
}

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Characters that must be escaped in JSON placed inside <script>: '<' (could close the tag) and the two JS line separators.
const UNSAFE = new RegExp(`[<${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`, "g");
const BS = String.fromCharCode(92); // backslash
export const safeJson = (v) => JSON.stringify(v).replace(UNSAFE, (c) => BS + 'u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

export function headToHtml(head) {
  const out = [`<title>${escAttr(head.title)}</title>`, `<meta name="robots" content="${escAttr(head.robots)}">`];
  for (const [attr, key, content] of head.meta) out.push(`<meta ${attr}="${escAttr(key)}" content="${escAttr(content)}">`);
  for (const [rel, href, as] of head.links) {
    out.push(as ? `<link rel="${rel}" href="${escAttr(href)}" as="${as}" fetchpriority="high">` : `<link rel="${rel}" href="${escAttr(href)}">`);
  }
  for (const ld of head.jsonLd) out.push(`<script type="application/ld+json">${safeJson(ld)}</script>`);
  return out.join('\n    ');
}

// Client side: update <head> after navigating to another page.
export function applyHead(head) {
  document.title = head.title;
  document.head.querySelectorAll('[data-seo], meta[name="robots"], meta[name="description"], meta[name="keywords"], link[rel="canonical"], script[type="application/ld+json"], meta[property^="og:"], meta[name^="twitter:"]').forEach((el) => {
    if (!el.hasAttribute('data-keep')) el.remove();
  });
  const add = (html) => document.head.insertAdjacentHTML('beforeend', html);
  add(`<meta data-seo name="robots" content="${escAttr(head.robots)}">`);
  for (const [attr, key, content] of head.meta) {
    if (key === 'google-site-verification' || key === 'msvalidate.01') continue;
    add(`<meta data-seo ${attr}="${escAttr(key)}" content="${escAttr(content)}">`);
  }
  for (const [rel, href, as] of head.links) if (!as) add(`<link data-seo rel="${rel}" href="${escAttr(href)}">`);
  for (const ld of head.jsonLd) {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.setAttribute('data-seo', '');
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }
}
