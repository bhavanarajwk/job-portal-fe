import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { MapPin, Building2, ExternalLink, FileText } from 'lucide-react';

const RESUME_BASE = 'http://localhost:8081';
const AVATAR_COLORS = ['#0a66c2','#7c3aed','#059669','#d97706','#db2777'];
const getColor = (str) => AVATAR_COLORS[(str?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const AdminApplications = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-applications', page],
    queryFn: () => adminApi.getApplications(page, 10).then(r => r.data.data),
  });

  return (
    <div className="page-container">

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: 'var(--text-primary)', fontSize: 22, fontWeight: 700 }}>All Applications</h1>
        {data && <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{data.total} application{data.total !== 1 ? 's' : ''}</p>}
      </div>

      {isLoading ? (
        <div className="card-list">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card" style={{ padding: '16px 24px' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div className="skeleton" style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="skeleton" style={{ height: 13, width: '25%', borderRadius: 4 }} />
                  <div className="skeleton" style={{ height: 11, width: '40%', borderRadius: 4 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : data?.items?.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <FileText size={40} style={{ color: 'var(--border)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>No applications yet</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {/* Header row */}
          <div style={{
            display: 'grid', gridTemplateColumns: '220px 1fr 130px 80px 60px',
            background: 'var(--bg-hover)', borderBottom: '1px solid var(--border)',
          }}>
            {['Candidate', 'Job', 'Status', 'Applied', 'CV'].map((h, i) => (
              <div key={i} style={{
                padding: '12px 20px', fontSize: 11, fontWeight: 600,
                color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>{h}</div>
            ))}
          </div>

          {data?.items?.map((app, idx) => {
            const avatarColor = getColor(app.user?.name);
            const daysAgo = Math.floor((Date.now() - new Date(app.created_at)) / 86400000);
            const isLast = idx === data.items.length - 1;

            return (
              <div key={app.id} style={{
                display: 'grid', gridTemplateColumns: '220px 1fr 130px 80px 60px',
                borderBottom: !isLast ? '1px solid var(--border)' : 'none',
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Candidate */}
                <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    background: avatarColor, width: 32, height: 32, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontWeight: 600, fontSize: 12, flexShrink: 0,
                  }}>
                    {app.user?.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {app.user?.name || '—'}
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {app.user?.email || '—'}
                    </p>
                  </div>
                </div>

                {/* Job */}
                <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center' }}>
                  {app.job ? (
                    <div style={{ minWidth: 0 }}>
                      <p style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {app.job.title}
                      </p>
                      <div style={{ display: 'flex', gap: 10, marginTop: 2 }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: 11, display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Building2 size={10} /> {app.job.company}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: 11, display: 'flex', alignItems: 'center', gap: 3 }}>
                          <MapPin size={10} /> {app.job.location}
                        </span>
                      </div>
                    </div>
                  ) : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>—</span>}
                </div>

                {/* Status */}
                <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center' }}>
                  <StatusBadge status={app.status} />
                </div>

                {/* Date */}
                <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}
                  </span>
                </div>

                {/* CV */}
                <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center' }}>
                  {app.resume_url ? (
                    <a href={`${RESUME_BASE}/${app.resume_url}`} target="_blank" rel="noopener noreferrer"
                      style={{ color: 'var(--brand)', fontSize: 12, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
                      <ExternalLink size={11} /> CV
                    </a>
                  ) : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} />}
    </div>
  );
};

export default AdminApplications;
