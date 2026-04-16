import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { jobsApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';
import { Plus, Edit2, Trash2, Users, MapPin, Building2, Clock, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#0a66c2','#7c3aed','#059669','#d97706','#db2777','#0891b2'];
const getColor = (str) => COLORS[(str?.charCodeAt(0) || 0) % COLORS.length];

const RecruiterJobs = () => {
  const [page, setPage] = useState(1);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['recruiter-jobs', page],
    queryFn: async () => {
      const res = await jobsApi.getAll(page, 50);
      const all = res.data.data;
      const mine = all.items.filter(j => j.recruiter_id === user.id);
      return { ...all, items: mine, total: mine.length };
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => jobsApi.delete(id),
    onSuccess: () => { toast.success('Job deleted'); queryClient.invalidateQueries(['recruiter-jobs']); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to delete'),
  });

  return (
    <div className="page-container">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: 22, fontWeight: 700 }}>My Job Postings</h1>
          {data && (
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
              {data.total} active listing{data.total !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Link to="/recruiter/jobs/new" className="btn-primary" style={{ fontSize: 13 }}>
          <Plus size={14} /> Post a job
        </Link>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="card-list">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card" style={{ padding: '20px 24px' }}>
              <div className="skeleton" style={{ height: 16, width: '35%', borderRadius: 4, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 12, width: '25%', borderRadius: 4 }} />
            </div>
          ))}
        </div>
      ) : data?.items?.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <Briefcase size={40} style={{ color: 'var(--border)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No jobs posted yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4, marginBottom: 16 }}>Start attracting top talent today</p>
          <Link to="/recruiter/jobs/new" className="btn-primary" style={{ fontSize: 13 }}>Post your first job</Link>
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
                  {/* Logo */}
                  <div style={{
                    background: color, width: 48, height: 48, borderRadius: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0,
                  }}>
                    {job.company?.slice(0, 2).toUpperCase()}
                  </div>

                  {/* Content */}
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
                          <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={11} /> {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <Link to={`/recruiter/jobs/${job.id}/applicants`} className="btn-ghost" style={{ fontSize: 12, padding: '6px 12px' }}>
                          <Users size={13} /> Applicants
                        </Link>
                        <Link to={`/recruiter/jobs/${job.id}/edit`} className="btn-outline" style={{ fontSize: 12, padding: '6px 12px' }}>
                          <Edit2 size={13} /> Edit
                        </Link>
                        <button
                          onClick={() => window.confirm(`Delete "${job.title}"?`) && deleteMutation.mutate(job.id)}
                          disabled={deleteMutation.isPending}
                          className="btn-danger"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {data && <Pagination page={page} totalPages={Math.ceil((data.total || 0) / 10)} onPageChange={setPage} />}
    </div>
  );
};

export default RecruiterJobs;
