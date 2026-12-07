const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function get(path) {
  const res = await fetch(API + path);
  if (!res.ok) {
    const err = new Error((await res.json().catch(() => ({}))).error || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function post(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Images uploaded in the admin live on the API server (/site-uploads/...);
// the original template images are bundled with the website (/images/...).
export function asset(src) {
  if (!src) return '';
  if (/^(https?:)?\/\//.test(src) || src.startsWith('data:')) return src;
  if (src.startsWith('/site-uploads/')) return API + src;
  return src.startsWith('/') ? src : '/' + src;
}

export function esc(s = '') {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
