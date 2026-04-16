import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-4"
    style={{ background: 'var(--bg-base)' }}>
    <div style={{ background: 'var(--brand)' }} className="rounded-xl p-3 mb-6">
      <Briefcase size={28} color="#fff" />
    </div>
    <h1 style={{ color: 'var(--border)' }} className="text-7xl font-bold">404</h1>
    <p style={{ color: 'var(--text-primary)' }} className="mt-3 text-xl font-semibold">Page not found</p>
    <p style={{ color: 'var(--text-secondary)' }} className="mt-2 text-sm">
      The page you're looking for doesn't exist or has been moved.
    </p>
    <Link to="/" className="btn-primary mt-6">Go home</Link>
  </div>
);

export default NotFound;
