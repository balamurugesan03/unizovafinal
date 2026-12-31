// Serves the built website with server-side rendering (full HTML + SEO tags for every page),
// the admin panel at /site-admin, and the dynamic sitemap.xml / robots.txt.
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { read } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIST = path.resolve(__dirname, '../../website/dist');
const WEBSITE_SSR = path.resolve(__dirname, '../../website/dist-server/entry-server.js');
const ADMIN_DIST = path.resolve(__dirname, '../../admin/dist');

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function siteOrigin(req) {
  const configured = read().content.settings?.seo?.siteUrl;
  if (configured) return configured.replace(/\/$/, '');
  const proto = req.get('x-forwarded-proto')?.split(',')[0] || req.protocol;
  return `${proto}://${req.get('x-forwarded-host') || req.get('host')}`;
}

function gaSnippet(id) {
  if (!id || !/^[A-Z0-9-]+$/i.test(id)) return '';
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');</script>`;
}

export function mountWebsite(app, { siteBundle }) {
  // ---------- robots.txt & sitemap.xml (also used in development via the Vite proxy) ----------
  app.get('/robots.txt', (req, res) => {
    const seo = read().content.settings?.seo || {};
    const origin = siteOrigin(req);
    const lines = seo.noindexSite
      ? ['User-agent: *', 'Disallow: /']
      : ['User-agent: *', 'Allow: /', 'Disallow: /site-api/', 'Disallow: /site-admin', '', `Sitemap: ${origin}/sitemap.xml`];
    if (seo.robotsExtra) lines.push('', seo.robotsExtra);
    res.type('text/plain').send(lines.join('\n') + '\n');
  });

  app.get('/sitemap.xml', (req, res) => {
    const db = read();
    const origin = siteOrigin(req);
    const c = db.content;
    const pages = [
      { loc: '/', page: c.home, priority: '1.0', freq: 'weekly' },
      { loc: '/about-us', page: c.about, priority: '0.8', freq: 'monthly' },
      { loc: '/industries', page: c.industriesPage, priority: '0.7', freq: 'monthly' },
      { loc: '/projects', page: null, priority: '0.8', freq: 'monthly' },
      { loc: '/solutions', page: null, priority: '0.8', freq: 'monthly' },
      { loc: '/contact-us', page: c.contactPage, priority: '0.7', freq: 'yearly' },
      ...db.collections.services
        .filter((s) => s.published !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((s) => ({ loc: '/' + s.slug, page: s, priority: '0.9', freq: 'monthly', lastmod: s.updatedAt })),
    ].filter((p) => !p.page?.seo?.noindex);
    const body = pages
      .map((p) => {
        const image = p.page?.banner?.image || p.page?.intro?.image;
        return `  <url>
    <loc>${xml(origin + p.loc)}</loc>${p.lastmod ? `\n    <lastmod>${p.lastmod.slice(0, 10)}</lastmod>` : ''}
    <changefreq>${p.freq}</changefreq>
    <priority>${p.priority}</priority>${image ? `\n    <image:image><image:loc>${xml(/^https?:/.test(image) ? image : origin + image)}</image:loc></image:image>` : ''}
  </url>`;
      })
      .join('\n');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`);
  });

  // ---------- Admin panel (built) at /site-admin ----------
  if (fs.existsSync(ADMIN_DIST)) {
    app.use('/site-admin', express.static(ADMIN_DIST, { index: false, maxAge: '1h' }));
    app.get(/^\/site-admin(\/.*)?$/,(req, res) => {
      res.set('X-Robots-Tag', 'noindex, nofollow').sendFile(path.join(ADMIN_DIST, 'index.html'));
    });
  }

  // ---------- Website (built) with server-side rendering ----------
  if (!fs.existsSync(WEBSITE_SSR) || !fs.existsSync(path.join(WEBSITE_DIST, 'index.html'))) {
    console.log('Website build not found — run "npm run build" in website/ to serve it from this server.');
    return;
  }
  const template = fs.readFileSync(path.join(WEBSITE_DIST, 'index.html'), 'utf8');
  let ssrModule = null;
  const loadSsr = async () => (ssrModule ||= await import(pathToFileURL(WEBSITE_SSR).href));

  // Permanent (301) redirects keep old links and Google rankings:
  // /page.html → /page, /index.html → /, /Page/ → /page. Runs before static files so the raw
  // index.html template is never served.
  app.get(/^(?!\/site-api\/|\/site-uploads\/|\/site-admin|\/assets\/).*/, (req, res, next) => {
    const p = req.path;
    // Custom redirects managed in Admin → Site settings → Redirects.
    const norm = (u) => (u || '').trim().toLowerCase().replace(/\/+$/, '') || '/';
    const rule = (read().content.settings?.seo?.redirects || []).find((r) => r.from && r.to && norm(r.from) === norm(p));
    if (rule && norm(rule.to) !== norm(p)) return res.redirect(301, rule.to.trim());
    const isHtml = /\.html$/i.test(p);
    if (!isHtml && /\.[a-z0-9]{2,5}$/i.test(p)) return next(); // images, css, js…
    let target = p.replace(/(^|\/)index\.html$/i, '$1').replace(/\.html$/i, '');
    if (target.length > 1) target = target.replace(/\/+$/, '');
    target = target.toLowerCase() || '/';
    if (target === p) return next();
    res.redirect(301, target + req.originalUrl.slice(req.path.length));
  });

  // Hashed build files can be cached for a year; everything else for a day.
  app.use('/assets', express.static(path.join(WEBSITE_DIST, 'assets'), { maxAge: '1y', immutable: true }));
  app.use(express.static(WEBSITE_DIST, { index: false, maxAge: '1d' }));

  app.get(/^(?!\/site-api\/|\/site-uploads\/).*/, async (req, res, next) => {
    try {
      const p = req.path;
      // Files that don't exist (e.g. /missing.png) get a plain 404, not the app.
      if (/\.[a-z0-9]{2,5}$/i.test(p)) return res.status(404).type('text/plain').send('Not found');

      const ssr = await loadSsr();
      const db = read();
      const route = ssr.routeInfo(p);
      const data = { '/site-api/site': siteBundle() };
      let page = null;
      let notFound = false;

      if (route.kind === 'home') page = data['/site-api/content/home'] = db.content.home;
      else if (route.kind === 'about') page = data['/site-api/content/about'] = db.content.about;
      else if (route.kind === 'projects') page = ssr.PROJECTS_PAGE;
      else if (route.kind === 'solutions') page = ssr.SOLUTIONS_PAGE;
      else if (route.kind === 'contact') page = data['/site-api/content/contactPage'] = db.content.contactPage;
      else if (route.kind === 'industries') {
        page = data['/site-api/content/industriesPage'] = db.content.industriesPage;
        data['/site-api/collections/industries'] = db.collections.industries
          .filter((x) => x.published !== false)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      } else if (route.kind === 'service') {
        const s = db.collections.services.find((x) => x.slug === route.slug && x.published !== false);
        if (s) page = data[route.api[0]] = s;
        else {
          data[route.api[0]] = { __error: 404 };
          notFound = true;
        }
      } else notFound = true;

      const html = ssr.render(p, data);
      const head = ssr.buildHead({ pathname: p, site: data['/site-api/site'], page, notFound, origin: siteOrigin(req) });
      // A share image pointing at a missing file would show a broken preview on WhatsApp/Facebook:
      // fall back to the default share image (or the logo).
      const origin = siteOrigin(req);
      const fileFor = (url) => {
        if (!url.startsWith(origin + '/')) return null;
        const rel = decodeURIComponent(url.slice(origin.length));
        if (rel.startsWith('/site-uploads/')) return path.resolve(__dirname, '../uploads', path.basename(rel));
        return path.join(WEBSITE_DIST, path.normalize(rel));
      };
      const s = db.content.settings || {};
      const fallback = origin + (s.seo?.defaultOgImage || s.logo || '');
      for (const m of head.meta) {
        if (m[1] === 'og:image' || m[1] === 'twitter:image') {
          const f = fileFor(m[2]);
          if (f && !fs.existsSync(f)) m[2] = fallback;
        }
      }
      const out = template
        .replace('<!--app-head-->', ssr.headToHtml(head) + gaSnippet(db.content.settings?.seo?.gaId))
        .replace('<!--app-html-->', html)
        .replace('<!--app-data-->', `<script>window.__INITIAL_DATA__=${ssr.safeJson(data)}</script>`);
      res.status(notFound ? 404 : 200).set('Cache-Control', 'no-cache').type('html').send(out);
    } catch (err) {
      next(err);
    }
  });
}
