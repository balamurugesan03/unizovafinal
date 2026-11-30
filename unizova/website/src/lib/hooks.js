import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { get } from './api';
import { applyHead, buildHead } from './seo';

export const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext);

// Data the server already loaded for the first page (server-side rendering).
// Keyed by API path; a value of { __error: status } means the server got an error.
export const DataContext = createContext({});

function fromCache(cache, path) {
  if (!(path in cache)) return null;
  const v = cache[path];
  if (v && v.__error) {
    const error = new Error('Request failed');
    error.status = v.__error;
    return { data: null, error, loading: false };
  }
  return { data: v, error: null, loading: false };
}

// Fetch JSON from the API; re-fetches when `path` changes.
export function useApi(path) {
  const cache = useContext(DataContext);
  const [state, setState] = useState(() => fromCache(cache, path) || { data: null, error: null, loading: true });
  const first = useRef(true);
  useEffect(() => {
    // The first render used server data: use it once, then fetch fresh on later visits.
    if (first.current && path in cache) {
      first.current = false;
      delete cache[path];
      return;
    }
    first.current = false;
    let alive = true;
    setState({ data: null, error: null, loading: true });
    get(path)
      .then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((error) => alive && setState({ data: null, error, loading: false }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  return state;
}

// Keeps <head> (title, meta, canonical, Open Graph, structured data) in step with the page.
export function useSeo(page, { notFound = false } = {}) {
  const site = useSite();
  const { pathname } = useLocation();
  useEffect(() => {
    if (!page && !notFound) return;
    applyHead(buildHead({ pathname, site, page, notFound, origin: window.location.origin }));
  }, [page, notFound, pathname, site]);
}

// The template's jQuery plugins load as deferred scripts and may arrive after React starts.
export function onTheme(fn) {
  if (typeof window === 'undefined') return () => {};
  if (window.Theme) {
    fn(window.Theme);
    return () => {};
  }
  const run = () => window.Theme && fn(window.Theme);
  document.addEventListener('DOMContentLoaded', run, { once: true });
  return () => document.removeEventListener('DOMContentLoaded', run);
}

// Runs the template's jQuery plugins over a page once its content is in the DOM.
export function useTheme(ready) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const el = ref.current;
    let started = false;
    const cancel = onTheme((T) => {
      started = true;
      T.initPage(el);
    });
    return () => {
      cancel();
      if (started) window.Theme.destroyPage(el);
    };
  }, [ready]);
  return ref;
}
