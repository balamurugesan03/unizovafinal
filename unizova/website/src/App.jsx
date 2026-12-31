import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { SiteContext, useApi } from './lib/hooks';
import Layout from './components/Layout';
import { Loader } from './components/ui';
import Home from './pages/Home';
import About from './pages/About';
import Industries from './pages/Industries';
import Contact from './pages/Contact';
import Solutions from './pages/Solutions';
import Projects from './pages/Projects';
import Service from './pages/Service';
import NotFound from './pages/NotFound';

// Old static URLs like /about-us.html keep working (the server answers these with a 301 redirect).
function SlugRoute() {
  const { slug } = useParams();
  const { search } = useLocation();
  if (slug === 'index.html') return <Navigate to={'/' + search} replace />;
  if (slug.endsWith('.html')) return <Navigate to={'/' + slug.replace(/\.html$/, '') + search} replace />;
  return <Service key={slug} slug={slug} />;
}

export default function App() {
  const { data, error } = useApi('/site-api/site');
  if (error) {
    return (
      <div style={{ padding: 40, fontFamily: 'sans-serif', textAlign: 'center' }}>
        <h3>Website is temporarily unavailable</h3>
        <p>Could not reach the content server. Please try again shortly.</p>
      </div>
    );
  }
  if (!data) return <Loader />;
  return (
    <SiteContext.Provider value={data}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about-us" element={<About />} />
          <Route path="industries" element={<Industries />} />
          <Route path="contact-us" element={<Contact />} />
          <Route path="solutions" element={<Solutions />} />
          <Route path="projects" element={<Projects />} />
          <Route path=":slug" element={<SlugRoute />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </SiteContext.Provider>
  );
}
