import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import { Users, Briefcase, FileText, ChevronRight, Shield } from 'lucide-react';

const AdminDashboard = () => {
  const { data: userCount } = useQuery({
    queryKey: ['admin-users-count'],
    queryFn: () => adminApi.getUsers(1, 1).then(r => r.data.data.total),
  });
  const { data: jobCount } = useQuery({
    queryKey: ['admin-jobs-count'],
    queryFn: () => adminApi.getJobs(1, 1).then(r => r.data.data.total),
  });
  const { data: appCount } = useQuery({
    queryKey: ['admin-apps-count'],
    queryFn: () => adminApi.getApplications(1, 1).then(r => r.data.data.total),
  });

  const stats = [
    { label: 'Total Users',    value: userCount, icon: Users,    color: '#7c3aed', to: '/admin/users' },
    { label: 'Total Jobs',     value: jobCount,  icon: Briefcase, color: '#0a66c2', to: '/admin/jobs' },
    { label: 'Applications',   value: appCount,  icon: FileText,  color: '#059669', to: '/admin/applications' },
  ];

  const actions = [
    {
      to: '/admin/users',
      icon: Users,
      title: 'Manage Users',
      desc: 'View, search, and delete user accounts',
      iconBg: '#7c3aed',
    },
    {
      to: '/admin/jobs',
      icon: Briefcase,
      title: 'Manage Jobs',
      desc: 'Browse all job postings, filter and delete',
      iconBg: '#0a66c2',
    },
    {
      to: '/admin/applications',
      icon: FileText,
      title: 'All Applications',
      desc: 'View every application across the platform',
      iconBg: '#059669',
    },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px 60px' }}>

      {/* Hero banner */}
      <div style={{
        background: 'linear-gradient(135deg, var(--brand) 0%, #004494 100%)',
        borderRadius: 16,
        padding: '28px 32px',
        marginBottom: 32,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: 'rgba(255,255,255,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Shield size={24} color="#fff" />
        </div>
        <div>
          <h1 style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
            Admin Dashboard
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>
            Full platform overview and management
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {stats.map(({ label, value, icon: Icon, color, to }) => (
          <Link key={to} to={to} style={{ textDecoration: 'none' }}>
            <div
              className="card"
              style={{ padding: '24px 24px 20px', transition: 'box-shadow 0.2s', cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 500 }}>{label}</p>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={18} color="#fff" />
                </div>
              </div>
              <p style={{ color: 'var(--text-primary)', fontSize: 32, fontWeight: 700, lineHeight: 1, marginBottom: 14 }}>
                {value ?? '—'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--brand)', fontSize: 12, fontWeight: 500 }}>
                View all <ChevronRight size={13} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick action cards */}
      <p style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        Quick actions
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {actions.map(({ to, icon: Icon, title, desc, iconBg }) => (
          <Link key={to} to={to} style={{ textDecoration: 'none' }}>
            <div
              className="card"
              style={{ padding: '24px', transition: 'box-shadow 0.2s', cursor: 'pointer', height: '100%' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
            >
              <div style={{
                width: 42, height: 42, borderRadius: 10,
                background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
              }}>
                <Icon size={20} color="#fff" />
              </div>
              <p style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 600, marginBottom: 8 }}>
                {title}
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.5, marginBottom: 16 }}>
                {desc}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--brand)', fontSize: 12, fontWeight: 500 }}>
                Go to {title.split(' ')[1]} <ChevronRight size={13} />
              </div>
            </div>
          </Link>
        ))}
      </div>

    </div>
  );
};

export default AdminDashboard;
