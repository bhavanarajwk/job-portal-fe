import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationsApi } from '../../api';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { ArrowLeft, ExternalLink, Users, Clock, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const RESUME_BASE = 'http://localhost:8081';
const STATUSES = ['APPLIED', 'REVIEWED', 'ACCEPTED', 'REJECTED'];
const BORDER_COLORS = { APPLIED: '#3b82f6', REVIEWED: '#f59e0b', ACCEPTED: '#10b981', REJECTED: '#ef4444' };
const AVATAR_COLORS = ['#0a66c2','#7c3aed','#059669','#d97706','#db2777'];
const getAvatarColor = (str) => AVATAR_COLORS[(str?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const Applicants = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['applicants', id, page],
    queryFn: () => applicationsApi.getByJob(id, page, 10).then(r => r.data.data),
  });

  const statusMutation = useMutation({
    mutationFn: ({ appId, status }) => applicationsApi.updateStatus(appId, status),
    onSuccess: () => { toast.success('Status updated'); queryClient.invalidateQueries(['applicants', id]); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to update'),
  });

  const counts = data?.items?.reduce((acc, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc; }, {}) || {};

  return (
    <div className="page-container">

      {/* Back */}
      <button onClick={() => navigate(-1)} style={{
        display: 'flex', alignItems: 'center', gap: 6,
        color: 'var(--text-secondary)', fontSize: 13, background: 'none',
        border: 'none', cursor: 'pointer', marginBottom: 24, padding: 0,
      }}>
        <ArrowLeft size={15} /> Back to jobs
      </button>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: 22, fontWeight: 700 }}>Applicants</h1>
          {data && (
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
              {data.total} application{data.total !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        {/* Status summary */}
        {data && data.items.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {STATUSES.map(s => counts[s] ? (
              <span key={s} className={`badge status-${s}`}>{counts[s]} {s}</span>
            ) : null)}
          </div>
        )}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="card-list">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card" style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div className="skeleton" style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skeleton" style={{ height: 14, width: '25%', borderRadius: 4 }} />
                  <div className="skeleton" style={{ height: 12, width: '35%', borderRadius: 4 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : data?.items?.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <Users size={40} style={{ color: 'var(--border)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No applicants yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Share your job posting to attract candidates</p>
        </div>
      ) : (
        <div className="card-list">
          {data?.items?.map(app => {
            const isExp = expanded === app.id;
            const daysAgo = Math.floor((Date.now() - new Date(app.created_at)) / 86400000);
            const borderColor = BORDER_COLORS[app.status] || 'var(--border)';
            const avatarColor = getAvatarColor(app.user?.name);

            return (
              <div key={app.id} className="card" style={{ borderLeft: `4px solid ${borderColor}`, overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                    {/* Left: avatar + info */}
                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                      <div style={{
                        background: avatarColor, width: 40, height: 40, borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 600, fontSize: 14, flexShrink: 0,
                      }}>
                        {app.user?.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <div>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 14 }}>
                          {app.user?.name || 'Unknown'}
                        </p>
                        <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>{app.user?.email}</p>
                        <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={11} /> Applied {daysAgo === 0 ? 'today' : `${daysAgo}d ago`}
                          </span>
                          {app.resume_url && (
                            <a href={`${RESUME_BASE}/${app.resume_url}`} target="_blank" rel="noopener noreferrer"
                              style={{ color: 'var(--brand)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
                              <ExternalLink size={11} /> Resume
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: status + actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                      <StatusBadge status={app.status} />
                      <div style={{ position: 'relative' }}>
                        <select
                          value={app.status}
                          onChange={e => statusMutation.mutate({ appId: app.id, status: e.target.value })}
                          disabled={statusMutation.isPending}
                          style={{
                            appearance: 'none', paddingLeft: 10, paddingRight: 24, paddingTop: 6, paddingBottom: 6,
                            border: '1px solid var(--border)', borderRadius: 20, fontSize: 12, fontWeight: 500,
                            background: 'var(--bg-input)', color: 'var(--text-primary)', cursor: 'pointer', outline: 'none',
                          }}
                        >
                          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <ChevronDown size={11} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                      </div>
                      {app.cover_letter && (
                        <button onClick={() => setExpanded(isExp ? null : app.id)}
                          style={{ color: 'var(--brand)', fontSize: 12, fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
                          {isExp ? 'Hide' : 'Cover letter'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Cover letter expand */}
                  {isExp && app.cover_letter && (
                    <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                      <p style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                        Cover Letter
                      </p>
                      <p style={{
                        color: 'var(--text-secondary)', background: 'var(--bg-hover)',
                        fontSize: 13, fontStyle: 'italic', lineHeight: 1.6,
                        borderRadius: 8, padding: '12px 16px',
                      }}>
                        "{app.cover_letter}"
                      </p>
                    </div>
                  )}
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

export default Applicants;
