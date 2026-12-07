# Unizova Technologies — React website + Admin panel

The original static HTML site is now a dynamic React (Vite) app. Every piece of text, image, link, menu and page is stored in a database and edited from a separate admin panel. Pages are rendered on the server, so search engines and social-media previews see the full content.

```
unizova/
├── server/    Express: API, database, image uploads, login, server-side rendering, sitemap/robots
├── website/   Public website (React + Vite). Same template design as the HTML version
└── admin/     Admin panel (React + Vite), served at /site-admin
```

## Run it locally (development)

Requires Node.js 18+.

```bash
cd unizova
npm install            # installs the root helper
npm run install:all    # installs server, website and admin
npm run dev            # starts all three with live reload
```

| App          | URL                          |
|--------------|------------------------------|
| Website      | http://localhost:5173        |
| Admin panel  | http://localhost:5174/site-admin/ |
| API          | http://localhost:5000        |

**Admin login:** `admin` / `admin123`. Change it right away under **Account**.

In development, pages render in the browser. Server-side rendering is used in production (below).

## Production: one server, one domain

```bash
npm run build                         # builds website (browser + server bundles) and admin
cd server && cp .env.example .env     # set JWT_SECRET to a long random string
npm start                             # http://localhost:5000
```

The single Node server then serves everything:

| Path | What |
|------|------|
| `/` and all pages | Website, fully rendered on the server |
| `/site-admin` | Admin panel |
| `/site-api/...` | API |
| `/site-uploads/...` | Images uploaded in the admin |
| `/sitemap.xml`, `/robots.txt` | Generated live from the content |

Deploy `unizova/` to a Node host (VPS with pm2 + Nginx, Render, Railway…). Run `npm run build`, then `npm start` in `server/`. Keep `server/data/` and `server/uploads/` on persistent storage and **back them up**. Put the server behind HTTPS.

## SEO features

- **Server-side rendering.** Every page is sent as complete HTML, with its own title, meta description, keywords, canonical URL and robots tag. WhatsApp, Facebook, LinkedIn and X previews work.
- **Open Graph and Twitter cards.** Each page can have its own share image. If the image is missing, the default one is used.
- **Structured data (schema.org JSON-LD):**
  - your business (ProfessionalService/LocalBusiness) on every page, with contact details, social profiles and address
  - WebSite on the home page
  - Service, with a list of offerings, on each service page
  - BreadcrumbList on inner pages
  - AboutPage and ContactPage
- **sitemap.xml** with every published page, last-modified dates and images. **robots.txt** points to it and blocks `/site-api` and `/site-admin`.
- **Correct status codes.** Unknown pages return a real 404 with noindex. Old `*.html` URLs, uppercase URLs and trailing slashes get a 301 redirect to the clean URL.
- **Redirects manager:** Admin → Site settings → Redirects.
- **Unique, length-checked titles and descriptions** for all 21 pages. The text lives in `server/scripts/seo-content.js` and can be edited in the admin.
- **Google preview** while editing SEO fields, with character counters.
- **Google Analytics 4, Search Console and Bing verification:** paste the IDs in Admin → Site settings → SEO & Analytics.
- **Speed:**
  - gzip compression
  - long-term caching of build files
  - deferred scripts and non-critical CSS
  - high-priority loading of the hero image
  - lazy-loaded images further down the page
  - images compressed: `npm run optimize-images` in `server/` (website images went from 21 MB to 4.9 MB). Uploads are compressed automatically, max 1920 px wide.

### After going live — checklist

1. Admin → Site settings → **SEO & Analytics**: set **Website address** (production: `https://unizova.com`), then the GA4 ID and the Search Console verification code.
2. Admin → Site settings → **Business details**: fill in the street address, city and PIN code. This helps local search ("web design company near me").
3. In Google Search Console, submit `https://your-domain/sitemap.xml`.
4. Upload the missing banner images (see below) and a 1200 × 630 default share image.

## What you can edit in the admin panel

- **Pages:** Home, About, Industries, Contact, each with its own SEO settings.
- **Service pages:** add, duplicate, hide, reorder or delete pages. Each has a banner, introduction, feature cards, process steps and URL slug.
- **Testimonials, client logos, industries:** add, edit, reorder, publish/hide.
- **Site settings:** logos, contact details, social links, footer, SEO & Analytics, business details, redirects.
- **Menus:** header menu, Services mega menu, footer links.
- **Media library:** upload images by drag and drop.
- **Messages:** contact-form enquiries. **Subscribers:** newsletter sign-ups, with CSV export.

## Notes

- `npm run seed` (in `server/`) rebuilds the database from the original HTML files. It keeps messages, subscribers and users. `npm run seed -- --force` resets everything. **Both overwrite admin edits.**
- Several original pages refer to banner images that were never included (`images/banner/inner-header/` only has `01.jpg`). Upload real ones in the admin.
- `/graphic-designing` duplicates `/graphic-designing-company-kerala`, so it is set to noindex. You can unpublish it and add a redirect if nothing links to it.
