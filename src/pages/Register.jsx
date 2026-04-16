import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Briefcase, UserCheck, Building2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CANDIDATE' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-base)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 900,
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: '0 8px 40px rgba(0,0,0,0.15)',
        border: '1px solid var(--border)',
      }}
        className="auth-grid"
      >
        {/* ── Left panel — branding ── */}
        <div style={{
          background: 'linear-gradient(145deg, var(--brand) 0%, #004494 100%)',
          padding: '56px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 10, padding: 8, display: 'flex' }}>
              <Briefcase size={22} color="#fff" />
            </div>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 20 }}>JobPortal</span>
          </div>

          <div>
            <h1 style={{ color: '#fff', fontSize: 32, fontWeight: 800, lineHeight: 1.2, marginBottom: 16 }}>
              Start your career journey today
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 15, lineHeight: 1.6 }}>
              Join thousands of professionals finding their dream jobs and top companies hiring great talent.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 40 }}>
              {[
                '✓  Free to join — no hidden fees',
                '✓  Apply to jobs in seconds',
                '✓  Get notified about new opportunities',
              ].map(item => (
                <p key={item} style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>{item}</p>
              ))}
            </div>
          </div>

          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>
            © {new Date().getFullYear()} JobPortal. All rights reserved.
          </p>
        </div>

        {/* ── Right panel — form ── */}
        <div style={{
          background: 'var(--bg-card)',
          padding: '48px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          overflowY: 'auto',
        }}>
          <h2 style={{ color: 'var(--text-primary)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
            Create your account
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32 }}>
            It's free and takes less than a minute
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

              {/* Name */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Full name
                </label>
                <input className="input" type="text" required minLength={2}
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Alice Smith" />
              </div>

              {/* Email */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Email address
                </label>
                <input className="input" type="email" required
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com" />
              </div>

              {/* Password */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input className="input" type={showPw ? 'text' : 'password'} required minLength={6}
                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                    placeholder="Min. 6 characters" style={{ paddingRight: 42 }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-muted)', display: 'flex', alignItems: 'center', padding: 0,
                  }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Role */}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 10 }}>
                  I'm joining as…
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { value: 'CANDIDATE', label: 'Job Seeker', icon: UserCheck, desc: 'Find your next role' },
                    { value: 'RECRUITER', label: 'Recruiter',  icon: Building2,  desc: 'Hire top talent' },
                  ].map(({ value, label, icon: Icon, desc }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setForm({ ...form, role: value })}
                      style={{
                        padding: '14px 12px',
                        borderRadius: 10,
                        border: `2px solid ${form.role === value ? 'var(--brand)' : 'var(--border)'}`,
                        background: form.role === value ? 'var(--brand-light)' : 'var(--bg-input)',
                        color: form.role === value ? 'var(--brand)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                        transition: 'all 0.15s',
                      }}
                    >
                      <Icon size={20} />
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', marginTop: 4, padding: '12px 0', fontSize: 15, borderRadius: 10, justifyContent: 'center' }}
              >
                {loading
                  ? <><span style={{ width: 16, height: 16, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} /> Creating…</>
                  : <>Create account <ArrowRight size={16} /></>
                }
              </button>
            </div>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .auth-grid { grid-template-columns: 1fr !important; }
          .auth-grid > div:first-child { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default Register;
