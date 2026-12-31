// Extracts all content from the original static HTML site and builds data/db.json.
// Usage: npm run seed            (keeps existing messages/subscribers/users)
//        npm run seed -- --force (fresh database)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import bcrypt from 'bcryptjs';
import { SEO_DEFAULTS } from '../src/db.js';
import { PAGES as SEO_PAGES, SERVICES as SEO_SERVICES } from './seo-content.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HTML_DIR = process.env.HTML_DIR || path.resolve(__dirname, '../../..');
const DB_FILE = path.resolve(__dirname, '../data/db.json');
const force = process.argv.includes('--force');

const id = () => crypto.randomUUID();
const clean = (s = '') => s.replace(/\s+/g, ' ').trim();
const img = (src = '') => (src ? '/' + src.replace(/^\.?\//, '') : '');

const load = (file) => cheerio.load(fs.readFileSync(path.join(HTML_DIR, file), 'utf8'));

function seoOf($) {
  return {
    title: clean($('title').text()),
    description: $('meta[name="description"]').attr('content') || '',
    keywords: $('meta[name="keywords"]').attr('content') || '',
  };
}

function bannerOf($) {
  const el = $('.inner-banner').first();
  const style = (el.attr('data-jarallax-original-styles') || '') + ' ' + (el.attr('style') || '');
  const m = style.match(/url\(([^)]+)\)/);
  return {
    title: clean(el.find('h1').first().text()),
    description: clean(el.find('p').first().text()),
    image: m ? img(m[1].replace(/['"]/g, '')) : '',
  };
}

function serviceItems($, scope) {
  return scope.find('.service-item').toArray().map((it) => {
    const $it = $(it);
    return {
      id: id(),
      title: clean($it.find('.service-title').text()),
      description: clean($it.find('.service-description').text()),
      icon: img($it.find('img.main-icon').attr('src')),
      hoverIcon: img($it.find('img.hover-icon').attr('src')),
      link: ($it.attr('href') || '').replace(/\.html$/, '').replace(/^(?!#|\/|http)/, '/').replace(/^\/$/, '#') || '',
    };
  });
}

// ---------------- Service pages ----------------
const SERVICE_FILES = fs
  .readdirSync(HTML_DIR)
  .filter((f) => f.endsWith('.html'))
  .filter((f) => !['index.html', 'about-us.html', 'contact-us.html', 'industries.html'].includes(f));

const services = SERVICE_FILES.map((file, i) => {
  const $ = load(file);
  const slug = file.replace(/\.html$/, '');
  const intro = $('.service-destails-wrap').first();
  const featSec = $('.content-wrapper section').filter((_, s) => $(s).find('.services').length > 0).first();
  const grid = featSec.find('.services').attr('class') || '';
  const cols = Number((grid.match(/grid-xl-(\d)/) || [])[1] || 3);
  const procSec = $('section').filter((_, s) => $(s).find('.process-items').length > 0).first();
  const btn = intro.find('a.btn').first();

  return {
    id: id(),
    slug,
    order: i,
    published: true,
    seo: seoOf($),
    banner: bannerOf($),
    intro: {
      dark: intro.hasClass('bg-dark'),
      imageColumns: Number(((intro.find('.cover-img').parent().attr('class') || '').match(/col-lg-(\d+)/) || [])[1] || 5),
      image: img(intro.find('.cover-img img').attr('src')),
      subTitle: clean(intro.find('.sub-title').first().text()),
      title: clean(intro.find('h2').first().text()),
      paragraphs: intro.find('p').toArray().map((p) => ({ id: id(), text: clean($(p).text()) })).filter((p) => p.text),
      buttonText: clean(btn.text()) || 'Contact Expert',
      buttonLink: '/contact-us',
    },
    features: {
      title: clean(featSec.find('h2').first().text()),
      columns: cols,
      items: serviceItems($, featSec),
    },
    process: {
      enabled: procSec.length > 0,
      subTitle: clean(procSec.find('.sub-title').first().text()) || 'Our process',
      title: clean(procSec.find('h2').first().text()),
      text: clean(procSec.find('.section-title p').first().text()),
      buttonText: clean(procSec.find('a.btn').first().text()) || 'Contact Experts',
      buttonLink: '/contact-us',
      steps: procSec.find('.process-item').toArray().map((p) => ({
        id: id(),
        title: clean($(p).find('.process-title').text()),
        content: clean($(p).find('.process-content').text()),
      })),
    },
    showTestimonials: $('.testimonial-wrapper').length > 0,
  };
});

// ---------------- Home ----------------
const $h = load('index.html');

const megaMenu = $h('header .megamenu .col-md-3').toArray().map((col) => ({
  id: id(),
  title: clean($h(col).find('.nav-title').text()),
  links: $h(col).find('a').toArray().map((a) => ({
    id: id(),
    label: clean($h(a).text()).replace('Perfomance', 'Performance').replace('Dsigning', 'Designing'),
    link: '/' + ($h(a).attr('href') || '').replace(/\.html$/, ''),
  })),
}));

const testimonials = $h('.testimonial-wrapper').toArray().map((t, i) => ({
  id: id(),
  order: i,
  name: clean($h(t).find('.author-name').text()),
  position: clean($h(t).find('.author-position').text()),
  content: clean($h(t).find('.testimonial-content p').text()),
  published: true,
}));

const clients = $h('.client-logo-slider img').toArray().map((im, i) => ({
  id: id(),
  order: i,
  name: `Client ${i + 1}`,
  logo: img($h(im).attr('src')),
  url: '',
  published: true,
}));

const counters = (sel, $) =>
  $(sel).find('.counter').toArray().map((c) => ({
    id: id(),
    value: Number($(c).find('.timer').attr('data-to') || 0),
    suffix: clean($(c).find('.suffix').text()),
    label: clean($(c).find('.counter-title').text()),
  }));

const homeAboutSec = $h('.content-wrapper > section').eq(1);

const home = {
  seo: seoOf($h),
  hero: {
    title: clean($h('.banner-content h1').text()),
    buttonText: "Let's Get Started",
    buttonLink: '/contact-us',
    showPhone: true,
    images: $h('#bg-slider img').toArray().map((im) => ({ id: id(), image: img($h(im).attr('src')) })),
  },
  marquee: $h('.space-medium-ptb .marquee-item .title').toArray().slice(0, 5).map((m) => ({ id: id(), text: clean($h(m).text()) })),
  about: {
    subTitle: clean(homeAboutSec.find('.sub-title').first().text()),
    title: clean(homeAboutSec.find('h2').first().text()),
    text: clean(homeAboutSec.find('.section-title p').first().text()),
    buttonText: 'Know More',
    buttonLink: '/about-us',
    image: img(homeAboutSec.find('.about-img img').attr('src')),
    counters: counters(homeAboutSec, $h),
  },
  services: {
    subTitle: '[ Our Services ]',
    title: 'Our Marketing Services',
    items: serviceItems($h, $h('.content-wrapper > section').eq(2)),
  },
  showTestimonials: true,
  contact: {
    subTitle: '[ Get in Touch ]',
    title: clean($h('.rounded-section.bg-dark h2.title').first().text()),
    text: clean($h('.rounded-section.bg-dark .grid-left .section-title p').first().text()),
    formTitle: 'How May We Help You!',
    formText: clean($h('.contact-form-box .section-title p').text()),
  },
  showClients: true,
};

// ---------------- About ----------------
const $a = load('about-us.html');
const about = {
  seo: seoOf($a),
  banner: bannerOf($a),
  intro: {
    subTitle: clean($a('.about-us-inner .sub-title').first().text()),
    title: clean($a('.about-us-inner h2').first().text()),
    paragraphs: $a('.about-us-inner .col-sm-12 p').toArray().map((p) => ({ id: id(), text: clean($a(p).text()) })),
    image: img($a('.about-us-inner .about-img img').attr('src')),
    counters: counters('.about-us-inner', $a),
  },
  mission: {
    subTitle: clean($a('.our-mission-section .sub-title').first().text()),
    title: clean($a('.our-mission-section h2').first().text()),
    image: img($a('.our-mission-section .about-img img').attr('src')),
    items: $a('.our-mission-section .icon-box-item').toArray().map((b) => ({
      id: id(),
      icon: img($a(b).find('.icon img').attr('src')),
      title: clean($a(b).find('.title').text()),
      description: clean($a(b).find('.description').text()),
    })),
  },
  showTestimonials: true,
  showClients: true,
};

// ---------------- Industries ----------------
const $i = load('industries.html');
const industries = $i('.infobox').toArray().map((b, n) => ({
  id: id(),
  order: n,
  title: clean($i(b).find('.infobox-title').text()),
  image: img($i(b).find('img').attr('src')),
  description: '',
  published: true,
}));
const industriesPage = {
  seo: seoOf($i),
  banner: bannerOf($i),
  ctaText: 'Would you like to learn more about our services and solutions?',
  ctaLinkText: 'Contact Us',
  ctaLink: '/contact-us',
  showClients: true,
};

// ---------------- Contact ----------------
const $c = load('contact-us.html');
const contactPage = {
  seo: seoOf($c),
  subTitle: clean($c('.contact-top .sub-title').text()),
  title: clean($c('.contact-top h2').text()),
  tagline: clean($c('.contact-title').text()),
  bgImage: '/images/about/bg-map.png',
  cards: $c('.contact-address').toArray().map((b) => ({
    id: id(),
    title: clean($c(b).find('.title').text()),
    lines: $c(b)
      .find('p')
      .toArray()
      .map((p) => {
        const a = $c(p).find('a');
        return {
          id: id(),
          text: clean($c(p).text().replace(/\n/g, ' ')),
          link: a.length ? a.attr('href').replace(/\s/g, '') : '',
        };
      }),
  })),
  mapUrl: $c('iframe.map').attr('src') || '',
  form: {
    subTitle: '[ Get in touch ]',
    title: 'Send Message',
    text: clean($c('.contact-us-form .section-title p').text()),
  },
};

// ---------------- Settings / navigation ----------------
const settings = {
  siteName: 'Unizova Technologies',
  logo: '/images/logo-white.png',
  footerLogo: '/images/logo-white.png',
  favicon: '/images/favicon.png',
  phone: '+91 7902563201',
  email: 'info@unizova.com',
  sidebarTitle: clean($h('.about-us-box .title').text()),
  sidebarText: clean($h('.about-us-box p').text()),
  socials: [
    { id: id(), name: 'Facebook', icon: 'facebook', url: 'https://www.facebook.com/unizovatechnologies/' },
    { id: id(), name: 'Instagram', icon: 'instagram', url: 'https://www.instagram.com/unizova_tech' },
  ],
  footerOfficeTitle: 'Office',
  newsletterTitle: 'Newsletter',
  newsletterText: clean($h('.newsletter-description').text()),
  footerMarquee: 'Unizova Technologies',
  copyright: '2026 © Unizova Technologies. All Right Reserved.',
  followText: 'Follow us on',
  seo: { ...SEO_DEFAULTS, address: { ...SEO_DEFAULTS.address }, businessDescription: clean($h('.about-us-box p').text()) },
};

const navigation = {
  menu: [
    { id: id(), label: 'Home', link: '/', type: 'link' },
    { id: id(), label: 'About Us', link: '/about-us', type: 'link' },
    { id: id(), label: 'Services', link: '', type: 'mega' },
    { id: id(), label: 'Our Works', link: '/projects', type: 'link' },
    { id: id(), label: 'Solutions', link: '/solutions', type: 'link' },
    { id: id(), label: 'Industries', link: '/industries', type: 'link' },
    { id: id(), label: 'Contact Us', link: '/contact-us', type: 'link' },
  ],
  megaMenu,
  footerLinksTitle: 'Quick Links',
  footerLinks: [
    { id: id(), label: 'Home', link: '/' },
    { id: id(), label: 'About Us', link: '/about-us' },
    { id: id(), label: 'Industries', link: '/industries' },
    { id: id(), label: 'Services', link: '/web-designing-company-in-kerala' },
    { id: id(), label: 'Contact Us', link: '/contact-us' },
    { id: id(), label: 'Careers', link: '#' },
  ],
};

const reviews = {
  avatars: $h('.client-profile img').toArray().map((im) => ({ id: id(), image: img($h(im).attr('src')) })),
  reviewsCount: '800+',
  reviewsLabel: 'Client Reviews',
  counterValue: 800,
  counterSuffix: '+',
  text: clean($h('.rating-description').first().text()),
  clientsTitle: clean($h('.trusted-client').text()),
};

// ---------------- Optimised SEO text ----------------
const contentByKey = { home, about, industriesPage, contactPage };
for (const [key, [title, description, keywords]] of Object.entries(SEO_PAGES)) {
  contentByKey[key].seo = { ...contentByKey[key].seo, title, description, keywords };
}
for (const s of services) {
  const v = SEO_SERVICES[s.slug];
  if (v) s.seo = { ...s.seo, title: v[0], description: v[1], keywords: v[2], noindex: !!v[3] };
}

// ---------------- Write ----------------
let existing = {};
if (fs.existsSync(DB_FILE) && !force) existing = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));

const db = {
  content: { settings, navigation, home, about, industriesPage, contactPage, reviews },
  collections: { services, testimonials, clients, industries },
  messages: existing.messages || [],
  subscribers: existing.subscribers || [],
  users: existing.users || [
    { id: id(), username: 'admin', name: 'Administrator', password: bcrypt.hashSync('admin123', 10) },
  ],
};

fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
console.log(`Seeded ${services.length} services, ${testimonials.length} testimonials, ${clients.length} clients, ${industries.length} industries.`);
for (const s of services) {
  console.log(` - ${s.slug}: ${s.features.items.length} features, process=${s.process.enabled}(${s.process.steps.length}), banner="${s.banner.title}" img=${s.banner.image || '-'}`);
}
