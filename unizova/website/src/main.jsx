import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { DataContext } from './lib/hooks';
import App from './App';

// In production the server sends the page already rendered, plus the data it used.
// In development (Vite) there is no server rendering, so the app renders from scratch.
const initialData = window.__INITIAL_DATA__ || {};
const container = document.getElementById('root');
const app = (
  <DataContext.Provider value={initialData}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </DataContext.Provider>
);

if (container.hasChildNodes() && window.__INITIAL_DATA__) hydrateRoot(container, app);
else createRoot(container).render(app);
