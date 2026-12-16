// Official social pages: always shown, whatever the saved settings say.
export const SOCIAL_LINKS = [
  { id: 'facebook', name: 'Facebook', icon: 'facebook', url: 'https://www.facebook.com/unizovatechnologies/' },
  { id: 'instagram', name: 'Instagram', icon: 'instagram', url: 'https://www.instagram.com/unizova_tech' },
];

// The official links first, then any other networks added in the admin.
export function getSocials(settings = {}) {
  const fixed = new Set(SOCIAL_LINKS.map((s) => s.icon));
  const extra = (settings.socials || []).filter((s) => !fixed.has(String(s.icon || '').toLowerCase()));
  return [...SOCIAL_LINKS, ...extra];
}
