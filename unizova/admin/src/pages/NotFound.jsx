import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="empty" style={{ minHeight: '60vh' }}>
      <h2 style={{ fontSize: 48, margin: 0 }}>404</h2>
      <p>This page doesn’t exist.</p>
      <Link className="btn btn-primary" to="/">Go to dashboard</Link>
    </div>
  );
}
