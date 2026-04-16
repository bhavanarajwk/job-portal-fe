import { Link, useNavigate } from 'react-router-dom';
import { ShieldOff, ArrowLeft } from 'lucide-react';

const Unauthorized = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4"
      style={{ background: 'var(--bg-base)' }}>
      <div style={{ background: 'var(--danger-light)' }} className="rounded-xl p-3 mb-6">
        <ShieldOff size={28} style={{ color: 'var(--danger)' }} />
      </div>
      <h1 style={{ color: 'var(--text-primary)' }} className="text-3xl font-bold">Access Denied</h1>
      <p style={{ color: 'var(--text-secondary)' }} className="mt-2 text-sm max-w-sm">
        You don't have permission to view this page.
      </p>
      <div className="flex gap-3 mt-6">
        <button onClick={() => navigate(-1)} className="btn-ghost">
          <ArrowLeft size={14} /> Go back
        </button>
        <Link to="/" className="btn-primary">Go home</Link>
      </div>
    </div>
  );
};

export default Unauthorized;
