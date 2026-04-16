import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { jobsApi, applicationsApi } from '../../api';
import { MapPin, Building2, Clock, ArrowLeft, Upload, X, Send, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#0a66c2','#7c3aed','#059669','#d97706','#db2777','#0891b2'];
const getColor = (str) => COLORS[(str?.charCodeAt(0) || 0) % COLORS.length];

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => jobsApi.getById(id).then(r => r.data.data),
  });

  const applyMutation = useMutation({
    mutationFn: (formData) => applicationsApi.apply(id, formData),
    onSuccess: () => {
      toast.success('Application submitted!');
      queryClient.invalidateQueries(['my-applications']);
      navigate('/applications');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to apply'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    if (coverLetter) fd.append('cover_letter', coverLetter);
    if (resume) fd.append('resume', resume);
    applyMutation.mutate(fd);
  };

  if (isLoading) {
    return (
      <div className="page-container max-w-3xl">
        <div className="card p-8 space-y-4">
          <div className="skeleton h-6 w-1/3 rounded" />
          <div className="skeleton h-4 w-1/4 rounded" />
          <div className="skeleton h-32 rounded" />
        </div>
      </div>
    );
  }

  if (!job) return <div className="page-container text-center" style={{ color: 'var(--danger)' }}>Job not found</div>;

  const color = getColor(job.company);
  const daysAgo = Math.floor((Date.now() - new Date(job.created_at)) / 86400000);

  return (
    <div className="page-container max-w-3xl">
      <button onClick={() => navigate(-1)}
        style={{ color: 'var(--text-secondary)' }}
        className="flex items-center gap-1.5 text-sm mb-4 hover:opacity-70 transition-opacity">
        <ArrowLeft size={15} /> Back to jobs
      </button>

      {/* Header card */}
      <div className="card p-6 mb-4">
        <div className="flex gap-4">
          <div style={{ background: color }}
            className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0">
            {job.company?.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h1 style={{ color: 'var(--text-primary)' }} className="text-2xl font-bold">{job.title}</h1>
            <p style={{ color: 'var(--text-secondary)' }} className="font-medium mt-0.5">{job.company}</p>
            <div className="flex flex-wrap gap-4 mt-2" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1.5 text-sm"><MapPin size={14} />{job.location}</span>
              <span className="flex items-center gap-1.5 text-sm">
                <Clock size={14} />{daysAgo === 0 ? 'Posted today' : `Posted ${daysAgo} days ago`}
              </span>
            </div>
            {job.recruiter && (
              <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-2">
                Posted by {job.recruiter.name} · {job.recruiter.email}
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-3 mt-5 pt-5" style={{ borderTop: '1px solid var(--border)' }}>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Send size={15} />
            {showForm ? 'Hide form' : 'Apply now'}
          </button>
          <button className="btn-ghost">Save job</button>
        </div>
      </div>

      {/* Apply form */}
      {showForm && (
        <div className="card p-6 mb-4" style={{ borderColor: 'var(--brand)', borderWidth: 2 }}>
          <h2 style={{ color: 'var(--text-primary)' }} className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Send size={16} style={{ color: 'var(--brand)' }} /> Submit your application
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label style={{ color: 'var(--text-secondary)' }} className="block text-sm font-medium mb-1.5">
                Cover Letter <span style={{ color: 'var(--text-muted)' }} className="font-normal">(optional)</span>
              </label>
              <textarea
                className="input resize-none"
                rows={5}
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                placeholder="Tell the recruiter why you're a great fit…"
              />
            </div>

            <div>
              <label style={{ color: 'var(--text-secondary)' }} className="block text-sm font-medium mb-1.5">
                Resume <span style={{ color: 'var(--text-muted)' }} className="font-normal">(PDF or DOCX, max 5MB)</span>
              </label>
              {resume ? (
                <div className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'var(--brand-light)', border: '1px solid var(--brand)' }}>
                  <Briefcase size={15} style={{ color: 'var(--brand)' }} />
                  <span style={{ color: 'var(--text-primary)' }} className="text-sm flex-1 truncate">{resume.name}</span>
                  <button type="button" onClick={() => setResume(null)} style={{ color: 'var(--text-muted)' }} className="hover:opacity-70">
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <label className="flex items-center gap-3 p-4 rounded-lg cursor-pointer transition-colors"
                  style={{ border: '2px dashed var(--border)', background: 'var(--bg-input)' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--brand)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <Upload size={18} style={{ color: 'var(--text-muted)' }} />
                  <span style={{ color: 'var(--text-secondary)' }} className="text-sm">Click to upload your resume</span>
                  <input type="file" accept=".pdf,.docx" onChange={e => setResume(e.target.files[0])} className="hidden" />
                </label>
              )}
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={applyMutation.isPending} className="btn-primary">
                {applyMutation.isPending
                  ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Submitting…</>
                  : <><Send size={14} /> Submit application</>
                }
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Description */}
      <div className="card p-6">
        <h2 style={{ color: 'var(--text-primary)' }} className="font-semibold text-lg mb-4">About the job</h2>
        <p style={{ color: 'var(--text-secondary)' }} className="text-sm leading-relaxed whitespace-pre-wrap">
          {job.description}
        </p>
      </div>
    </div>
  );
};

export default JobDetail;
