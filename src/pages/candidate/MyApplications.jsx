import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { applicationsApi } from '../../api';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { MapPin, Building2, FileText, ExternalLink, Clock } from 'lucide-react';

const RESUME_BASE = 'http://localhost:8081';
const COLORS = ['#0a66c2','#7c3aed','#059669','#d97706','#db2777','#0891b2'];
const getColor = (str) => COLORS[(str?.charCodeAt(0) || 0) % COLORS.length];

const MyApplications = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['my-applications', page],
    queryFn: () => applicationsApi.getMine(page, 10).then(r => r.data.data),
  });

  return (
    <div className="page-container">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: 22, fontWeight: 700 }}>My Applications</h1>
          {data && (
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
              {data.total} application{data.total !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Link to="/jobs" className="btn-primary" style={{ fontSize: 13 }}>Find more jobs</Link>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="card-list">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card" style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 10, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skeleton" style={{ height: 15, width: '35%', borderRadius: 4 }} />
                  <div className="skeleton" style={{ height: 12, width: '50%', borderRadius: 4 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : data?.items?.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <FileText size={40} style={{ color: 'var(--border)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No applications yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4, marginBottom: 16 }}>
            Start applying to jobs to track them here
          </p>
          <Link to="/jobs" className="btn-primary" style={{ fontSize: 13 }}>Browse Jobs</Link>
        </div>
      ) : (
        <div className="card-list">
          {data?.items?.map(app => {
            const color = getColor(app.job?.company);
            const daysAgo = Math.floor((Date.now() - new Date(app.created_at)) / 86400000);
            return (
              <div key={app.id} className="card" style={{ padding: '20px 24px', transition: 'box-shadow 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
              >
                <div style={{ display: 'flex', gap: 16 }}>
                  {/* Logo */}
                  <div style={{
                    background: color, width: 48, height: 48, borderRadius: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0,
                  }}>
                    {app.job?.company?.slice(0, 2).toUpperCase() || 'JP'}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ minWidth: 0 }}>
                        <h2 style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 15 }}>
                          {app.job?.title || 'Job'}
                        </h2>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', marginTop: 6 }}>
                          {app.job?.company && (
                            <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Building2 size={11} /> {app.job.company}
                            </span>
                          )}
                          {app.job?.location && (
                            <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <MapPin size={11} /> {app.job.location}
                            </span>
                          )}
                          <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={11} /> Applied {daysAgo === 0 ? 'today' : `${daysAgo}d ago`}
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>

                    {/* Cover letter preview */}
                    {app.cover_letter && (
                      <p style={{
                        color: 'var(--text-muted)', background: 'var(--bg-hover)',
                        fontSize: 12, fontStyle: 'italic', borderRadius: 8,
                        padding: '8px 12px', marginTop: 10,
                        display: '-webkit-box', WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical', overflow: 'hidden',
                      }}>
                        "{app.cover_letter}"
                      </p>
                    )}

                    {/* Links */}
                    <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
                      {app.resume_url && (
                        <a href={`${RESUME_BASE}/${app.resume_url}`} target="_blank" rel="noopener noreferrer"
                          style={{ color: 'var(--brand)', fontSize: 12, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
                          <ExternalLink size={11} /> View Resume
                        </a>
                      )}
                      {app.job && (
                        <Link to={`/jobs/${app.job_id}`}
                          style={{ color: 'var(--text-muted)', fontSize: 12, textDecoration: 'none' }}>
                          View Job →
                        </Link>
                      )}
                    </div>
                  </div>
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

export default MyApplications;
