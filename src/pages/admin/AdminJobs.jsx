import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, jobsApi } from '../../api';
import Pagination from '../../components/Pagination';
import { Trash2, MapPin, Building2, Search, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#0a66c2','#7c3aed','#059669','#d97706','#db2777','#0891b2'];
const getColor = (str) => COLORS[(str?.charCodeAt(0) || 0) % COLORS.length];

const AdminJobs = () => {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ location: '', company: '' });
  const [applied, setApplied] = useState({ location: '', company: '' });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-jobs', page, applied],
    queryFn: () => adminApi.getJobs(page, 10, applied).then(r => r.data.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => jobsApi.delete(id),
    onSuccess: () => { toast.success('Job deleted'); queryClient.invalidateQueries(['admin-jobs']); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to delete'),
  });

  const handleSearch = (e) => { e.preventDefault(); setPage(1); setApplied({ ...filters }); };
  const hasFilters = applied.location || applied.company;

  return (
    <div className="page-container">

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: 'var(--text-primary)', fontSize: 22, fontWeight: 700 }}>All Jobs</h1>
        {data && <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{data.total} job{data.total !== 1 ? 's' : ''}</p>}
      </div>

      {/* Filter */}
      <form onSubmit={handleSearch} className="card" style={{ padding: '16px 20px', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 160, position: 'relative' }}>
            <MapPin size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="input" style={{ paddingLeft: 34 }} type="text" placeholder="Filter by location…"
              value={filters.location} onChange={e => setFilters({ ...filters, location: e.target.value })} />
          </div>
          <div style={{ flex: 1, minWidth: 160, position: 'relative' }}>
            <Building2 size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="input" style={{ paddingLeft: 34 }} type="text" placeholder="Filter by company…"
              value={filters.company} onChange={e => setFilters({ ...filters, company: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn-primary" style={{ borderRadius: 8, padding: '10px 20px' }}>
              <Search size={13} /> Search
            </button>
            {hasFilters && (
              <button type="button" className="btn-ghost"
                onClick={() => { setFilters({ location: '', company: '' }); setApplied({ location: '', company: '' }); setPage(1); }}>
                Clear
              </button>
            )}
          </div>
        </div>
      </form>

      {/* List */}
      {isLoading ? (
        <div className="card-list">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card" style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skeleton" style={{ height: 14, width: '35%', borderRadius: 4 }} />
                  <div className="skeleton" style={{ height: 12, width: '25%', borderRadius: 4 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : data?.items?.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <Briefcase size={40} style={{ color: 'var(--border)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>No jobs found</p>
        </div>
      ) : (
        <div className="card-list">
          {data?.items?.map(job => {
            const color = getColor(job.company);
            const daysAgo = Math.floor((Date.now() - new Date(job.created_at)) / 86400000);
            return (
              <div key={job.id} className="card" style={{ padding: '20px 24px', transition: 'box-shadow 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
              >
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{
                    background: color, width: 44, height: 44, borderRadius: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0,
                  }}>
                    {job.company?.slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ minWidth: 0 }}>
                        <h2 style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 15 }}>{job.title}</h2>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', marginTop: 6 }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Building2 size={11} /> {job.company}
                          </span>
                          <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <MapPin size={11} /> {job.location}
                          </span>
                          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                            {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}
                          </span>
                        </div>
                        {job.recruiter && (
                          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
                            By {job.recruiter.name} · {job.recruiter.email}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => window.confirm(`Delete "${job.title}"?`) && deleteMutation.mutate(job.id)}
                        disabled={deleteMutation.isPending} className="btn-danger" style={{ flexShrink: 0 }}>
                        <Trash2 size={13} /> Delete
                      </button>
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

export default AdminJobs;
