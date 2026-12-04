import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="px-5 pb-28 pt-44 text-center">
      <h1 className="mb-3.5 text-5xl text-maroon-d">Page not found</h1>
      <p className="mb-6 text-muted">The page you were looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">Go home</Link>
    </div>
  );
}
