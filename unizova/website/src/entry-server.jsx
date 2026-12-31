// Server-side rendering entry. Built with `vite build --ssr` and used by the Express server.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { DataContext } from './lib/hooks';
import App from './App';

export { buildHead, headToHtml, routeInfo, safeJson } from './lib/seo';
export { SOLUTIONS_PAGE } from './lib/solutions';
export { PROJECTS_PAGE } from './lib/projects';

export function render(url, data) {
  // Rendering consumes the cache entries, so render from a copy and send the original to the browser.
  const cache = { ...data };
  return renderToString(
    <DataContext.Provider value={cache}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </DataContext.Provider>
  );
}
