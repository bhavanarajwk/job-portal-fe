import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, FileText, PlusCircle, LayoutDashboard, Users, Search } from 'lucide-react';

const NavLink = ({ to, icon: Icon, label }) => {
  const { pathname } = useLocation();
  const active = pathname === to || (to !== '/' && pathname.startsWith(to));
  return (
    <Link
      to={to}
      style={{
        borderBottomColor: active ? 'var(--brand)' : 'transparent',
        borderBottomWidth: 2,
        borderBottomStyle: 'solid',
        color: active ? 'var(--brand)' : 'var(--text-secondary)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 2, padding: '4px 14px', fontSize: 12, fontWeight: 500,
        textDecoration: 'none', transition: 'color 0.15s',
        height: 56, justifyContent: 'center',
      }}
    >
      <Icon size={20} />
      <span>{label}</span>
    </Link>
  );
};

const Navbar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  if (!user) return null;

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/jobs?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const navLinks = {
    CANDIDATE: [
      { to: '/jobs', icon: Search, label: 'Jobs' },
      { to: '/applications', icon: FileText, label: 'Applications' },
    ],
    RECRUITER: [
      { to: '/recruiter/jobs', icon: Briefcase, label: 'My Jobs' },
      { to: '/recruiter/jobs/new', icon: PlusCircle, label: 'Post Job' },
    ],
    ADMIN: [
      { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/admin/users', icon: Users, label: 'Users' },
      { to: '/admin/jobs', icon: Briefcase, label: 'Jobs' },
      { to: '/admin/applications', icon: FileText, label: 'Applications' },
    ],
  };

  const links = navLinks[user.role] || [];

  return (
    <header style={{
      background: 'var(--bg-card)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0, zIndex: 100,
      boxShadow: 'var(--shadow)',
    }}>
      <div style={{
        maxWidth: 1080, margin: '0 auto', padding: '0 24px',
        display: 'flex', alignItems: 'center', height: 56, gap: 16,
      }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ background: 'var(--brand)', borderRadius: 8, padding: 6, display: 'flex' }}>
            <Briefcase size={18} color="#fff" />
          </div>
          <span style={{ color: 'var(--brand)', fontWeight: 700, fontSize: 18 }}>JobPortal</span>
        </Link>

        {/* Search bar */}
        {(user.role === 'CANDIDATE' || user.role === 'ADMIN') && (
          <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: 300 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'var(--bg-hover)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '7px 12px',
            }}>
              <Search size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search jobs..."
                style={{
                  background: 'transparent', color: 'var(--text-primary)',
                  outline: 'none', border: 'none', fontSize: 13, width: '100%',
                }}
              />
            </div>
          </form>
        )}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Nav links */}
        <nav style={{ display: 'flex', alignItems: 'stretch', height: 56 }}>
          {links.map(l => <NavLink key={l.to} {...l} />)}
        </nav>

        {/* Profile avatar — top right */}
        <Link
          to="/profile"
          title="My Profile"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, textDecoration: 'none', flexShrink: 0 }}
        >
          <div style={{
            background: 'var(--brand)', width: 34, height: 34, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 14,
            boxShadow: '0 0 0 2px var(--bg-card), 0 0 0 3.5px var(--brand)',
          }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: 10, lineHeight: 1 }}>
            {user.name.split(' ')[0]}
          </span>
        </Link>

      </div>
    </header>
  );
};

export default Navbar;
