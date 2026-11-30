// Every editable part of the website is described here.
// A page is a list of sections; a section edits either the whole object or one key of it (`name`).
// Field types: text, textarea, number, toggle, select, image, link, repeater, group.

const seo = {
  title: 'SEO',
  description: 'How this page appears in Google search results and browser tabs.',
  name: 'seo',
  collapsed: true,
  fields: [
    { name: '_preview', type: 'serp' },
    { name: 'title', label: 'Meta title', type: 'text', help: 'Recommended 50–60 characters. Put the main keyword first.', counter: 60 },
    { name: 'description', label: 'Meta description', type: 'textarea', rows: 3, help: 'Recommended 150–160 characters. Shown under the title in Google.', counter: 160 },
    { name: 'keywords', label: 'Keywords', type: 'text', help: 'Comma separated. Google ignores this, but some other search engines use it.' },
    { name: 'ogImage', label: 'Social share image', type: 'image', help: 'Shown when the page is shared on WhatsApp, Facebook, LinkedIn or X. Best size 1200 × 630. Defaults to the banner image.' },
    { name: 'noindex', label: 'Hide this page from search engines (noindex)', type: 'toggle' },
  ],
};

const banner = {
  title: 'Page banner',
  name: 'banner',
  fields: [
    { name: 'title', label: 'Heading', type: 'text' },
    { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
    { name: 'image', label: 'Background image', type: 'image' },
  ],
};

const counters = {
  name: 'counters',
  label: 'Counters',
  type: 'repeater',
  itemLabel: (c) => `${c.value ?? ''}${c.suffix ?? ''} ${c.label ?? ''}`,
  fields: [
    { name: 'value', label: 'Number', type: 'number', half: true },
    { name: 'suffix', label: 'Suffix', type: 'text', placeholder: '+ or %', half: true },
    { name: 'label', label: 'Label', type: 'text' },
  ],
};

const paragraphs = {
  name: 'paragraphs',
  label: 'Paragraphs',
  type: 'repeater',
  addLabel: 'Add paragraph',
  itemLabel: (p) => p.text,
  fields: [{ name: 'text', label: 'Text', type: 'textarea', rows: 4 }],
};

const serviceCard = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
  { name: 'icon', label: 'Icon', type: 'image', half: true },
  { name: 'hoverIcon', label: 'Hover icon (white)', type: 'image', half: true },
];

const button = (prefix = 'button', label = 'Button') => [
  { name: `${prefix}Text`, label: `${label} text`, type: 'text', half: true, help: 'Leave empty to hide the button.' },
  { name: `${prefix}Link`, label: `${label} link`, type: 'link', half: true },
];

const SOCIAL_ICONS = ['facebook', 'instagram', 'linkedin', 'x', 'youtube', 'whatsapp', 'tiktok', 'pinterest', 'behance', 'dribbble', 'threads', 'telegram'];

export const CONTENT = {
  settings: {
    title: 'Site settings',
    description: 'Logo, contact details and footer shown on every page.',
    sections: [
      {
        title: 'Brand',
        fields: [
          { name: 'siteName', label: 'Site name', type: 'text' },
          { name: 'logo', label: 'Header logo', type: 'image', half: true },
          { name: 'footerLogo', label: 'Footer logo', type: 'image', half: true },
          { name: 'favicon', label: 'Favicon', type: 'image', half: true },
        ],
      },
      {
        title: 'Contact details',
        description: 'Used in the header, footer, side panel and home page.',
        fields: [
          { name: 'phone', label: 'Phone', type: 'text', half: true },
          { name: 'email', label: 'Email', type: 'text', half: true },
        ],
      },
      {
        title: 'Side panel',
        description: 'The panel that opens from the menu button in the header.',
        fields: [
          { name: 'sidebarTitle', label: 'Title', type: 'text' },
          { name: 'sidebarText', label: 'Text', type: 'textarea', rows: 4 },
        ],
      },
      {
        title: 'Social media',
        fields: [
          {
            name: 'socials',
            label: 'Profiles',
            type: 'repeater',
            addLabel: 'Add profile',
            itemLabel: (s) => s.name,
            fields: [
              { name: 'name', label: 'Name', type: 'text', half: true },
              { name: 'icon', label: 'Icon', type: 'select', options: SOCIAL_ICONS, half: true },
              { name: 'url', label: 'Profile URL', type: 'text' },
            ],
          },
        ],
      },
      {
        title: 'SEO & Analytics',
        description: 'Search engines, social sharing, Google Analytics and business details for Google.',
        name: 'seo',
        fields: [
          { name: 'siteUrl', label: 'Website address', type: 'text', placeholder: 'https://www.unizova.com', help: 'The live domain, used for canonical URLs, the sitemap and share links. Leave empty while testing.' },
          { name: 'defaultOgImage', label: 'Default social share image', type: 'image', help: '1200 × 630 recommended. Used when a page has no image of its own.' },
          { name: 'gaId', label: 'Google Analytics 4 ID', type: 'text', placeholder: 'G-XXXXXXXXXX', half: true },
          { name: 'twitterHandle', label: 'X (Twitter) handle', type: 'text', placeholder: '@unizova', half: true },
          { name: 'googleVerification', label: 'Google Search Console verification code', type: 'text', half: true, help: 'Only the content="…" value of the HTML tag.' },
          { name: 'bingVerification', label: 'Bing Webmaster verification code', type: 'text', half: true },
          { name: 'noindexSite', label: 'Hide the whole website from search engines', type: 'toggle', help: 'Only for a test/staging site. Leave OFF on the live site.' },
          { name: 'robotsExtra', label: 'Extra robots.txt rules', type: 'textarea', rows: 3, placeholder: 'Disallow: /private', help: 'Advanced. Added to the end of /robots.txt.' },
        ],
      },
      {
        title: 'Redirects',
        description: 'Send visitors and Google from an old address to a new one (301 permanent redirect). Use this when you rename or remove a page.',
        name: 'seo',
        fields: [
          {
            name: 'redirects',
            label: 'Redirects',
            type: 'repeater',
            addLabel: 'Add redirect',
            itemLabel: (r) => (r.from || r.to ? `${r.from || '?'}  →  ${r.to || '?'}` : ''),
            fields: [
              { name: 'from', label: 'Old address', type: 'text', placeholder: '/old-page', half: true },
              { name: 'to', label: 'New address', type: 'link', half: true },
            ],
          },
        ],
      },
      {
        title: 'Business details (Google)',
        description: 'Structured data that helps Google show your business in search and local results.',
        name: 'seo',
        fields: [
          {
            name: 'businessType',
            label: 'Business type',
            type: 'select',
            half: true,
            options: [
              { value: 'ProfessionalService', label: 'Professional service' },
              { value: 'LocalBusiness', label: 'Local business' },
              { value: 'Organization', label: 'Organization' },
              { value: 'Corporation', label: 'Corporation' },
            ],
          },
          { name: 'areaServed', label: 'Area served', type: 'text', half: true, placeholder: 'Kerala, India' },
          { name: 'businessDescription', label: 'Business description', type: 'textarea', rows: 3 },
          {
            name: 'address',
            label: 'Address',
            type: 'group',
            fields: [
              { name: 'street', label: 'Street address', type: 'text' },
              { name: 'locality', label: 'City', type: 'text', half: true },
              { name: 'region', label: 'State', type: 'text', half: true },
              { name: 'postalCode', label: 'PIN code', type: 'text', half: true },
              { name: 'country', label: 'Country code', type: 'text', half: true, placeholder: 'IN' },
            ],
          },
          { name: 'latitude', label: 'Latitude', type: 'text', half: true, placeholder: '10.8505' },
          { name: 'longitude', label: 'Longitude', type: 'text', half: true, placeholder: '76.2711' },
          { name: 'priceRange', label: 'Price range', type: 'text', half: true, placeholder: '₹₹' },
        ],
      },
      {
        title: 'Footer',
        fields: [
          { name: 'footerOfficeTitle', label: 'Office column title', type: 'text', half: true },
          { name: 'newsletterTitle', label: 'Newsletter title', type: 'text', half: true },
          { name: 'newsletterText', label: 'Newsletter text', type: 'textarea', rows: 2 },
          { name: 'footerMarquee', label: 'Scrolling text', type: 'text', help: 'Leave empty to hide.' },
          { name: 'copyright', label: 'Copyright', type: 'text', half: true },
          { name: 'followText', label: '"Follow us" text', type: 'text', half: true },
        ],
      },
    ],
  },

  navigation: {
    title: 'Menus',
    description: 'Header menu, services mega menu and footer links.',
    sections: [
      {
        title: 'Header menu',
        fields: [
          {
            name: 'menu',
            label: 'Menu items',
            type: 'repeater',
            addLabel: 'Add menu item',
            itemLabel: (m) => `${m.label}${m.type === 'mega' ? '  (mega menu)' : ''}`,
            defaults: { type: 'link' },
            fields: [
              { name: 'label', label: 'Label', type: 'text', half: true },
              { name: 'type', label: 'Type', type: 'select', options: [{ value: 'link', label: 'Link' }, { value: 'mega', label: 'Services mega menu' }], half: true },
              { name: 'link', label: 'Link', type: 'link', showIf: (v) => v.type !== 'mega' },
            ],
          },
        ],
      },
      {
        title: 'Services mega menu',
        description: 'Columns shown in the "Services" dropdown.',
        fields: [
          {
            name: 'megaMenu',
            label: 'Columns',
            type: 'repeater',
            addLabel: 'Add column',
            itemLabel: (g) => g.title,
            fields: [
              { name: 'title', label: 'Column title', type: 'text' },
              {
                name: 'links',
                label: 'Links',
                type: 'repeater',
                addLabel: 'Add link',
                itemLabel: (l) => l.label,
                fields: [
                  { name: 'label', label: 'Label', type: 'text', half: true },
                  { name: 'link', label: 'Link', type: 'link', half: true },
                ],
              },
            ],
          },
        ],
      },
      {
        title: 'Footer links',
        fields: [
          { name: 'footerLinksTitle', label: 'Column title', type: 'text' },
          {
            name: 'footerLinks',
            label: 'Links',
            type: 'repeater',
            addLabel: 'Add link',
            itemLabel: (l) => l.label,
            fields: [
              { name: 'label', label: 'Label', type: 'text', half: true },
              { name: 'link', label: 'Link', type: 'link', half: true },
            ],
          },
        ],
      },
    ],
  },

  home: {
    title: 'Home page',
    view: '/',
    sections: [
      seo,
      {
        title: 'Hero banner',
        name: 'hero',
        fields: [
          { name: 'title', label: 'Heading', type: 'textarea', rows: 2 },
          ...button(),
          { name: 'showPhone', label: 'Show phone number', type: 'toggle' },
          {
            name: 'images',
            label: 'Slideshow images',
            type: 'repeater',
            addLabel: 'Add image',
            itemLabel: (i, n) => `Slide ${n + 1}`,
            fields: [{ name: 'image', label: 'Image', type: 'image' }],
          },
        ],
      },
      {
        title: 'Scrolling keywords',
        fields: [
          { name: 'marquee', label: 'Keywords', type: 'repeater', addLabel: 'Add keyword', itemLabel: (m) => m.text, fields: [{ name: 'text', label: 'Text', type: 'text' }] },
        ],
      },
      {
        title: 'About section',
        name: 'about',
        fields: [
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          { name: 'text', label: 'Text', type: 'textarea', rows: 5 },
          ...button(),
          { name: 'image', label: 'Image', type: 'image' },
          counters,
        ],
      },
      {
        title: 'Services section',
        name: 'services',
        fields: [
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          {
            name: 'items',
            label: 'Service cards',
            type: 'repeater',
            addLabel: 'Add service card',
            itemLabel: (s) => s.title,
            fields: [...serviceCard, { name: 'link', label: 'Link', type: 'link' }],
          },
        ],
      },
      {
        title: 'Contact section',
        name: 'contact',
        fields: [
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          { name: 'text', label: 'Text', type: 'textarea', rows: 3 },
          { name: 'formTitle', label: 'Form heading', type: 'text' },
          { name: 'formText', label: 'Form text', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'Show sections',
        fields: [
          { name: 'showTestimonials', label: 'Testimonials', type: 'toggle', half: true },
          { name: 'showClients', label: 'Client logos', type: 'toggle', half: true },
        ],
      },
    ],
  },

  about: {
    title: 'About page',
    view: '/about-us',
    sections: [
      seo,
      banner,
      {
        title: 'Introduction',
        name: 'intro',
        fields: [
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          paragraphs,
          { name: 'image', label: 'Image', type: 'image' },
          counters,
        ],
      },
      {
        title: 'Mission & vision',
        name: 'mission',
        fields: [
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          { name: 'image', label: 'Image', type: 'image' },
          {
            name: 'items',
            label: 'Boxes',
            type: 'repeater',
            addLabel: 'Add box',
            itemLabel: (b) => b.title,
            fields: [
              { name: 'icon', label: 'Icon', type: 'image' },
              { name: 'title', label: 'Title', type: 'text' },
              { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
            ],
          },
        ],
      },
      {
        title: 'Show sections',
        fields: [
          { name: 'showTestimonials', label: 'Testimonials', type: 'toggle', half: true },
          { name: 'showClients', label: 'Client logos', type: 'toggle', half: true },
        ],
      },
    ],
  },

  industriesPage: {
    title: 'Industries page',
    description: 'The industry cards themselves are managed under Industries.',
    view: '/industries',
    sections: [
      seo,
      banner,
      {
        title: 'Call to action',
        fields: [
          { name: 'ctaText', label: 'Text', type: 'text' },
          { name: 'ctaLinkText', label: 'Link text', type: 'text', half: true },
          { name: 'ctaLink', label: 'Link', type: 'link', half: true },
          { name: 'showClients', label: 'Show client logos', type: 'toggle' },
        ],
      },
    ],
  },

  contactPage: {
    title: 'Contact page',
    view: '/contact-us',
    sections: [
      seo,
      {
        title: 'Header',
        fields: [
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          { name: 'tagline', label: 'Tagline', type: 'text' },
          { name: 'bgImage', label: 'Background image', type: 'image' },
        ],
      },
      {
        title: 'Address cards',
        fields: [
          {
            name: 'cards',
            label: 'Cards',
            type: 'repeater',
            addLabel: 'Add card',
            itemLabel: (c) => c.title,
            fields: [
              { name: 'title', label: 'Title', type: 'text' },
              {
                name: 'lines',
                label: 'Lines',
                type: 'repeater',
                addLabel: 'Add line',
                itemLabel: (l) => l.text,
                fields: [
                  { name: 'text', label: 'Text', type: 'textarea', rows: 2, half: true },
                  { name: 'link', label: 'Link (optional)', type: 'text', placeholder: 'tel:+91… or mailto:…', half: true },
                ],
              },
            ],
          },
        ],
      },
      {
        title: 'Map',
        fields: [{ name: 'mapUrl', label: 'Google Maps embed URL', type: 'textarea', rows: 3, help: 'Google Maps → Share → Embed a map → copy the src="…" address.' }],
      },
      {
        title: 'Contact form',
        name: 'form',
        fields: [
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          { name: 'text', label: 'Text', type: 'textarea', rows: 2 },
        ],
      },
    ],
  },

  reviews: {
    title: 'Reviews block',
    description: 'The rating box beside the testimonials slider and the client logos heading.',
    sections: [
      {
        title: 'Rating box',
        fields: [
          { name: 'avatars', label: 'Avatars', type: 'repeater', addLabel: 'Add avatar', itemLabel: (a, n) => `Avatar ${n + 1}`, fields: [{ name: 'image', label: 'Image', type: 'image' }] },
          { name: 'reviewsCount', label: 'Reviews count', type: 'text', half: true },
          { name: 'reviewsLabel', label: 'Reviews label', type: 'text', half: true },
          { name: 'counterValue', label: 'Big number', type: 'number', half: true },
          { name: 'counterSuffix', label: 'Big number suffix', type: 'text', half: true },
          { name: 'text', label: 'Text', type: 'textarea', rows: 2 },
        ],
      },
      { title: 'Client logos', fields: [{ name: 'clientsTitle', label: 'Heading', type: 'text' }] },
    ],
  },
};

export const COLLECTIONS = {
  services: {
    title: 'Service pages',
    singular: 'service page',
    description: 'Each service has its own page on the website.',
    columns: [
      { label: 'Page', render: 'title', value: (s) => s.banner?.title },
      { label: 'URL', value: (s) => '/' + s.slug, mono: true },
    ],
    viewUrl: (s) => '/' + s.slug,
    defaults: {
      published: true,
      showTestimonials: true,
      seo: {},
      banner: {},
      intro: { buttonText: 'Contact Expert', buttonLink: '/contact-us', paragraphs: [] },
      features: { title: 'What We Do', columns: 3, items: [] },
      process: { enabled: false, subTitle: 'Our process', buttonText: 'Contact Experts', buttonLink: '/contact-us', steps: [] },
    },
    sections: [
      {
        title: 'Page settings',
        fields: [
          { name: 'slug', label: 'URL slug', type: 'slug', help: 'The page address, e.g. web-designing-company-in-kerala' },
          { name: 'published', label: 'Published', type: 'toggle', half: true, help: 'Hidden pages are not visible on the website.' },
          { name: 'showTestimonials', label: 'Show testimonials', type: 'toggle', half: true },
        ],
      },
      seo,
      banner,
      {
        title: 'Introduction',
        name: 'intro',
        fields: [
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          paragraphs,
          { name: 'image', label: 'Image', type: 'image' },
          ...button(),
          { name: 'imageColumns', label: 'Image width', type: 'select', number: true, half: true, options: [{ value: 5, label: 'Narrow (5/12)' }, { value: 6, label: 'Half (6/12)' }] },
          { name: 'dark', label: 'Dark background', type: 'toggle', half: true },
        ],
      },
      {
        title: 'Features',
        name: 'features',
        fields: [
          { name: 'title', label: 'Heading', type: 'text', half: true },
          { name: 'columns', label: 'Columns (desktop)', type: 'select', options: [2, 3, 4], number: true, half: true },
          { name: 'items', label: 'Feature cards', type: 'repeater', addLabel: 'Add feature', itemLabel: (s) => s.title, fields: serviceCard },
        ],
      },
      {
        title: 'Process',
        name: 'process',
        collapsed: true,
        fields: [
          { name: 'enabled', label: 'Show process section', type: 'toggle' },
          { name: 'subTitle', label: 'Small heading', type: 'text', half: true },
          { name: 'title', label: 'Heading', type: 'text', half: true },
          { name: 'text', label: 'Text', type: 'textarea', rows: 2 },
          ...button(),
          {
            name: 'steps',
            label: 'Steps',
            type: 'repeater',
            addLabel: 'Add step',
            itemLabel: (s, n) => `${n + 1}. ${s.title || ''}`,
            fields: [
              { name: 'title', label: 'Title', type: 'text' },
              { name: 'content', label: 'Description', type: 'textarea', rows: 2 },
            ],
          },
        ],
      },
    ],
  },

  testimonials: {
    title: 'Testimonials',
    singular: 'testimonial',
    description: 'Shown in the testimonials slider.',
    columns: [
      { label: 'Client', render: 'title', value: (t) => t.name, sub: (t) => t.position },
      { label: 'Testimonial', value: (t) => t.content, clamp: true },
    ],
    defaults: { published: true },
    sections: [
      {
        title: 'Testimonial',
        fields: [
          { name: 'name', label: 'Client name', type: 'text', half: true, required: true },
          { name: 'position', label: 'Position / company', type: 'text', half: true },
          { name: 'content', label: 'Testimonial', type: 'textarea', rows: 5 },
          { name: 'published', label: 'Published', type: 'toggle' },
        ],
      },
    ],
  },

  clients: {
    title: 'Client logos',
    singular: 'client',
    description: 'Shown in the "Trusted by businesses" slider.',
    columns: [
      { label: 'Logo', render: 'image', value: (c) => c.logo },
      { label: 'Name', render: 'title', value: (c) => c.name },
      { label: 'Website', value: (c) => c.url, mono: true },
    ],
    defaults: { published: true },
    sections: [
      {
        title: 'Client',
        fields: [
          { name: 'name', label: 'Name', type: 'text', half: true, required: true },
          { name: 'url', label: 'Website (optional)', type: 'text', half: true },
          { name: 'logo', label: 'Logo', type: 'image' },
          { name: 'published', label: 'Published', type: 'toggle' },
        ],
      },
    ],
  },

  industries: {
    title: 'Industries',
    singular: 'industry',
    description: 'Cards on the Industries page.',
    columns: [
      { label: 'Image', render: 'image', value: (c) => c.image },
      { label: 'Industry', render: 'title', value: (c) => c.title },
    ],
    defaults: { published: true },
    sections: [
      {
        title: 'Industry',
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'description', label: 'Short description (optional)', type: 'textarea', rows: 2 },
          { name: 'image', label: 'Image', type: 'image' },
          { name: 'published', label: 'Published', type: 'toggle' },
        ],
      },
    ],
  },
};
