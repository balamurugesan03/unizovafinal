// Client projects shown on the /projects ("Our Works") page, in display order.
// To add one: put a 1559x659 image in public/images/projects and add a line here.
// A project without an image shows a coloured card with its name.
export const PROJECTS = [
  { id: 'intra', name: 'Intra Interiors', image: '' },
  { id: 'velocityx', name: 'Velocity X', image: '/images/projects/project-velocityx.jpg' },
  { id: 'bydesign', name: 'Bydesign Bridals', image: '/images/projects/project-bydesign.jpg' },
  { id: 'abercorn', name: 'Abercorn Holidays', image: '/images/projects/project-abercorn.jpg' },
  { id: 'rubifurniture', name: 'Rubifurniture', image: '/images/projects/project-rubifurniture.jpg' },
  { id: 'energizese', name: 'Energizese', image: '/images/projects/project-energizese.jpg' },
  { id: 'raihan', name: 'Raihan Landscaping', image: '/images/projects/project-1.jpg' },
  { id: 'bodhitree', name: 'Bodhi Tree', image: '/images/projects/project-bodhitree.jpg' },
  { id: 'saffron', name: 'Saffron', image: '/images/projects/project-saffron.jpg' },
  { id: 'chiraku', name: 'Chiraku', image: '/images/projects/project-chiraku.jpg' },
  { id: 'flysafe', name: 'Flysafe Solutions', image: '/images/projects/project-2.jpg' },
  { id: 'aj', name: 'AJ Industries', image: '/images/projects/project-4.jpg' },
  { id: 'hs', name: 'H&S Holidays', image: '/images/projects/project-3.jpg' },
  { id: 'atw', name: 'ATW', image: '/images/projects/project-5.jpg' },
  { id: 'rbip', name: 'RBIP FF', image: '/images/projects/project-6.jpg' },
  { id: 'intechnix', name: 'Intechnix', image: '/images/projects/project-7.jpg' },
  { id: 'luxury', name: 'Luxury Property', image: '/images/projects/project-8.jpg' },
];

// Page content for the banner and for search engines.
export const PROJECTS_PAGE = {
  title: 'Our Works',
  banner: {
    title: 'Our Works',
    description:
      'Explore how we transform business challenges into meaningful digital solutions. From innovative websites and mobile applications to intelligent software systems and digital experiences, every project reflects our commitment to quality, creativity, and technology.',
  },
  seo: {
    title: 'Our Works: Website & App Projects | Unizova Technologies',
    description:
      'See websites, mobile apps and digital projects delivered by Unizova Technologies for clients in travel, interiors, retail, wellness, property and more.',
  },
};
