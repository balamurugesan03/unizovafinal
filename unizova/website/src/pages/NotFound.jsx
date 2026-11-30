import { Link } from 'react-router-dom';
import { useSeo } from '../lib/hooks';

export default function NotFound() {
  useSeo(null, { notFound: true });
  return (
    <div className="content-wrapper">
      <section className="space-ptb">
        <div className="container text-center" style={{ paddingTop: 140, paddingBottom: 60 }}>
          <h1 className="title" style={{ fontSize: 96 }}>404</h1>
          <h2 className="h3 mb-3">Page not found</h2>
          <p className="mb-4">The page you are looking for doesn’t exist or has been moved.</p>
          <Link className="btn" to="/">Back to Home</Link>
        </div>
      </section>
    </div>
  );
}
