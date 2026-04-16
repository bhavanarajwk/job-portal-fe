import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '../../api';
import { ArrowLeft, Briefcase, MapPin, Building2, FileText, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const JobForm = ({ mode = 'create' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ title: '', description: '', company: '', location: '' });

  const { data: existing } = useQuery({
    queryKey: ['job', id],
    queryFn: () => jobsApi.getById(id).then(r => r.data.data),
    enabled: mode === 'edit' && !!id,
  });

  useEffect(() => {
    if (existing) setForm({ title: existing.title, description: existing.description, company: existing.company, location: existing.location });
  }, [existing]);

  const createMutation = useMutation({
    mutationFn: (data) => jobsApi.create(data),
    onSuccess: () => { toast.success('Job posted!'); queryClient.invalidateQueries(['recruiter-jobs']); navigate('/recruiter/jobs'); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to create'),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => jobsApi.update(id, data),
    onSuccess: () => { toast.success('Job updated!'); queryClient.invalidateQueries(['recruiter-jobs']); queryClient.invalidateQueries(['job', id]); navigate('/recruiter/jobs'); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to update'),
  });

  const isPending = createMutation.isPending || updateMutation.isPending;
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = e => { e.preventDefault(); mode === 'create' ? createMutation.mutate(form) : updateMutation.mutate(form); };

  return (
    <div className="page-container max-w-2xl">
      <button onClick={() => navigate(-1)} style={{ color: 'var(--text-secondary)' }}
        className="flex items-center gap-1.5 text-sm mb-4 hover:opacity-70 transition-opacity">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6 pb-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <div style={{ background: 'var(--brand)' }} className="w-10 h-10 rounded-lg flex items-center justify-center">
            <Briefcase size={18} color="#fff" />
          </div>
          <div>
            <h1 style={{ color: 'var(--text-primary)' }} className="text-xl font-bold">
              {mode === 'create' ? 'Post a new job' : 'Edit job posting'}
            </h1>
            <p style={{ color: 'var(--text-muted)' }} className="text-sm">
              {mode === 'create' ? 'Reach thousands of qualified candidates' : 'Update your listing'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label style={{ color: 'var(--text-secondary)' }} className="block text-sm font-medium mb-1.5">
              Job Title <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <div className="relative">
              <Briefcase size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input name="title" className="input pl-9" type="text" required minLength={3} maxLength={255}
                value={form.title} onChange={handleChange} placeholder="e.g. Senior Software Engineer" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label style={{ color: 'var(--text-secondary)' }} className="block text-sm font-medium mb-1.5">
                Company <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <div className="relative">
                <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input name="company" className="input pl-9" type="text" required minLength={2} maxLength={255}
                  value={form.company} onChange={handleChange} placeholder="e.g. Acme Corp" />
              </div>
            </div>
            <div>
              <label style={{ color: 'var(--text-secondary)' }} className="block text-sm font-medium mb-1.5">
                Location <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input name="location" className="input pl-9" type="text" required minLength={2} maxLength={255}
                  value={form.location} onChange={handleChange} placeholder="e.g. Bangalore, India" />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label style={{ color: 'var(--text-secondary)' }} className="text-sm font-medium">
                Description <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <span style={{ color: 'var(--text-muted)' }} className="text-xs">{form.description.length} chars</span>
            </div>
            <div className="relative">
              <FileText size={14} className="absolute left-3 top-3" style={{ color: 'var(--text-muted)' }} />
              <textarea name="description" className="input pl-9 resize-none" required minLength={10} rows={8}
                value={form.description} onChange={handleChange}
                placeholder="Describe the role, responsibilities, requirements…" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isPending} className="btn-primary">
              {isPending
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{mode === 'create' ? 'Posting…' : 'Saving…'}</>
                : <><CheckCircle size={15} />{mode === 'create' ? 'Post job' : 'Save changes'}</>
              }
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobForm;
