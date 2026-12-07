import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_FILE = process.env.DB_FILE || path.resolve(__dirname, '../data/db.json');

let cache = null;

export function read() {
  if (!cache) {
    if (!fs.existsSync(DB_FILE)) {
      throw new Error(`Database not found at ${DB_FILE}. Run "npm run seed" first.`);
    }
    cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (migrate(cache)) fs.writeFileSync(DB_FILE, JSON.stringify(cache, null, 2));
  }
  return cache;
}

export const SEO_DEFAULTS = {
  siteUrl: 'https://unizova.com',
  redirects: [],
  defaultOgImage: '/images/banner/banner-01/banner-img-1.jpg',
  locale: 'en_IN',
  twitterHandle: '',
  googleVerification: '',
  bingVerification: '',
  gaId: '',
  noindexSite: false,
  robotsExtra: '',
  businessType: 'ProfessionalService',
  businessDescription: '',
  areaServed: 'Kerala, India',
  priceRange: '',
  latitude: '',
  longitude: '',
  address: { street: '', locality: '', region: 'Kerala', postalCode: '', country: 'IN' },
};

// Adds settings introduced after the database was first created, without touching existing values.
function migrate(db) {
  const settings = db.content?.settings;
  if (!settings) return false;
  let changed = false;
  if (!settings.seo) {
    settings.seo = { ...SEO_DEFAULTS, businessDescription: settings.sidebarText || '' };
    changed = true;
  }
  // Uploaded images moved from /uploads/... to /site-uploads/... (unizova.com/uploads belongs to another app).
  const fixUploads = (v) => {
    if (typeof v === 'string') {
      const out = v.replace(/(^|["'(\s=])\/uploads\//g, '$1/site-uploads/');
      if (out !== v) changed = true;
      return out;
    }
    if (Array.isArray(v)) return v.map(fixUploads);
    if (v && typeof v === 'object') for (const k of Object.keys(v)) v[k] = fixUploads(v[k]);
    return v;
  };
  fixUploads(db.content);
  fixUploads(db.collections);
  return changed;
}

let writing = Promise.resolve();
export function save() {
  const data = JSON.stringify(cache, null, 2);
  // Serialise writes and write atomically (tmp file + rename) so the file is never half-written.
  writing = writing.then(async () => {
    const tmp = DB_FILE + '.tmp';
    await fs.promises.writeFile(tmp, data);
    await fs.promises.rename(tmp, DB_FILE);
  });
  return writing;
}
