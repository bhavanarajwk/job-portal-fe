import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usersApi } from '../api';
import {
  User, Mail, Lock, Edit2, CheckCircle, X,
  Briefcase, Calendar, Shield, KeyRound, LogOut, Sun, Moon, Eye, EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';

const ROLE_COLORS = {
  ADMIN:     { bg: '#f5f3ff', color: '#6d28d9', border: '#ddd6fe' },
  RECRUITER: { bg: 'var(--brand-light)', color: 'var(--brand)', border: '#bfdbfe' },
  CANDIDATE: { bg: '#f0fdf4', color: '#059669', border: '#bbf7d0' },
};
const AVATAR_COLORS = ['#0a66c2','#7c3aed','#059669','#d97706','#db2777','#0891b2'];
const getAvatarColor = (s) => AVATAR_COLORS[(s?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const EditProfileForm = ({ user, onCancel, onSaved }) => {
  const [form, setForm] = useState({ name: user.name, email: user.email });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await usersApi.updateMe({ name: form.name, email: form.email });
      const updated = res.data?.data || res.data;
      const merged = { ...user, ...updated };
      localStorage.setItem('user', JSON.stringify(merged));
      toast.success('Profile updated!');
      onSaved(merged);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Full name</label>
          <input className="input" type="text" required minLength={2}
            value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Email address</label>
          <input className="input" type="email" required
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
          <button type="submit" disabled={loading} className="btn-primary" style={{ fontSize: 13 }}>
            {loading ? 'Saving…' : <><CheckCircle size={14} /> Save changes</>}
          </button>
          <button type="button" onClick={onCancel} className="btn-ghost" style={{ fontSize: 13 }}>
            <X size={14} /> Cancel
          </button>
        </div>
      </div>
    </form>
  );
};

const ChangePasswordForm = ({ onCancel }) => {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.next !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.next.length < 6) { toast.error('Min. 6 characters'); return; }
    setLoading(true);
    try {
      await usersApi.updateMe({ current_password: form.current, new_password: form.next });
      toast.success('Password changed!');
      onCancel();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: 'Current password', key: 'current', ph: 'Enter current password' },
    { label: 'New password',     key: 'next',    ph: 'Min. 6 characters' },
    { label: 'Confirm password', key: 'confirm', ph: 'Repeat new password' },
  ];

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {fields.map(({ label, key, ph }) => (
          <div key={key}>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                type={show[key] ? 'text' : 'password'}
                required
                placeholder={ph}
                style={{ paddingRight: 40 }}
                value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShow(s => ({ ...s, [key]: !s[key] }))}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', display: 'flex', alignItems: 'center',
                  padding: 0,
                }}
              >
                {show[key] ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
          <button type="submit" disabled={loading} className="btn-primary" style={{ fontSize: 13 }}>
            {loading ? 'Updating…' : <><CheckCircle size={14} /> Update password</>}
          </button>
          <button type="button" onClick={onCancel} className="btn-ghost" style={{ fontSize: 13 }}>
            <X size={14} /> Cancel
          </button>
        </div>
      </div>
    </form>
  );
};

const SignOutDialog = ({ onConfirm, onCancel }) => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 1000,
    background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
  }}>
    <div style={{
      background: 'var(--bg-card)', borderRadius: 16, padding: '32px 28px',
      width: '100%', maxWidth: 360, border: '1px solid var(--border)',
      boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: '50%', background: 'var(--danger-light)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
      }}>
        <LogOut size={22} style={{ color: 'var(--danger)' }} />
      </div>
      <h3 style={{ color: 'var(--text-primary)', fontSize: 18, fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>
        Sign out?
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, textAlign: 'center', lineHeight: 1.6, marginBottom: 24 }}>
        You'll need to sign in again to access your account.
      </p>
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={onCancel} style={{
          flex: 1, padding: '10px 0', borderRadius: 20, fontSize: 14, fontWeight: 600,
          color: 'var(--text-secondary)', border: '1px solid var(--border)',
          background: 'transparent', cursor: 'pointer',
        }}>Cancel</button>
        <button onClick={onConfirm} style={{
          flex: 1, padding: '10px 0', borderRadius: 20, fontSize: 14, fontWeight: 600,
          color: '#fff', background: 'var(--danger)', border: 'none', cursor: 'pointer',
        }}>Yes, sign out</button>
      </div>
    </div>
  </div>
);

/* ── Section card wrapper ── */
const SectionCard = ({ title, action, children }) => (
  <div className="card" style={{ padding: '24px 28px', marginBottom: 16 }}>
    {(title || action) && (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        {title && <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 15 }}>{title}</p>}
        {action}
      </div>
    )}
    {children}
  </div>
);

/* ── Info row ── */
const InfoRow = ({ icon: Icon, label, value, last }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 16,
    padding: '14px 0',
    borderBottom: last ? 'none' : '1px solid var(--border)',
  }}>
    <div style={{
      width: 36, height: 36, borderRadius: 8, background: 'var(--bg-hover)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <Icon size={15} style={{ color: 'var(--text-muted)' }} />
    </div>
    <div>
      <p style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 3 }}>{label}</p>
      <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 500 }}>{value}</p>
    </div>
  </div>
);

/* ── Main ── */
const Profile = () => {
  const { user: authUser, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const [editMode, setEditMode] = useState(null);
  const [localUser, setLocalUser] = useState(authUser);
  const [showSignOut, setShowSignOut] = useState(false);

  const { data: profileData } = useQuery({
    queryKey: ['my-profile'],
    queryFn: () => usersApi.getMe().then(r => r.data.data),
    onSuccess: (d) => setLocalUser(d),
    retry: false,
  });

  const user = profileData || localUser || authUser;
  if (!user) return null;

  const avatarColor = getAvatarColor(user.name);
  const roleStyle = ROLE_COLORS[user.role] || ROLE_COLORS.CANDIDATE;
  const joinedDate = new Date(user.created_at).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '40px 24px 80px' }}>

      <h1 style={{ color: 'var(--text-primary)', fontSize: 22, fontWeight: 700, marginBottom: 28 }}>
        My Profile
      </h1>

      {/* Card 1 — Profile header */}
      <SectionCard>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
          <div style={{
            background: avatarColor, width: 72, height: 72, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 28, flexShrink: 0,
          }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h2 style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 700 }}>{user.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{user.email}</p>
              </div>
              {editMode === null && (
                <button onClick={() => setEditMode('profile')} className="btn-ghost" style={{ fontSize: 13, flexShrink: 0 }}>
                  <Edit2 size={13} /> Edit
                </button>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              <span style={{
                background: roleStyle.bg, color: roleStyle.color,
                border: `1px solid ${roleStyle.border}`,
                borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 600,
                display: 'inline-flex', alignItems: 'center', gap: 5,
              }}>
                <Shield size={11} /> {user.role}
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={13} /> Joined {joinedDate}
              </span>
            </div>
          </div>
        </div>

        {editMode === 'profile' && (
          <div style={{ marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
            <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Edit profile</p>
            <EditProfileForm
              user={user}
              onCancel={() => setEditMode(null)}
              onSaved={(u) => { setLocalUser(u); setEditMode(null); }}
            />
          </div>
        )}
      </SectionCard>

      {/* Card 2 — Account details */}
      <SectionCard title="Account details">
        <InfoRow icon={User}      label="Full name"     value={user.name} />
        <InfoRow icon={Mail}      label="Email address" value={user.email} />
        <InfoRow icon={Briefcase} label="Role"          value={user.role} />
        <InfoRow icon={Calendar}  label="Member since"  value={joinedDate} last />
      </SectionCard>

      {/* Card 3 — Security */}
      <SectionCard
        title="Security"
        action={editMode !== 'password' && (
          <button onClick={() => setEditMode('password')} className="btn-ghost" style={{ fontSize: 13 }}>
            <Lock size={13} /> Change password
          </button>
        )}
      >
        {editMode === 'password' ? (
          <ChangePasswordForm onCancel={() => setEditMode(null)} />
        ) : (
          <InfoRow icon={KeyRound} label="Password" value="••••••••••" last />
        )}
      </SectionCard>

      {/* Card 4 — Appearance */}
      <SectionCard title="Appearance">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8, background: 'var(--bg-hover)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {isDark ? <Moon size={15} style={{ color: 'var(--text-muted)' }} /> : <Sun size={15} style={{ color: 'var(--text-muted)' }} />}
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 3 }}>Theme</p>
              <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 500 }}>
                {isDark ? 'Dark mode' : 'Light mode'}
              </p>
            </div>
          </div>
          {/* Toggle pill */}
          <button
            onClick={toggle}
            style={{
              width: 48, height: 26, borderRadius: 13, border: 'none', cursor: 'pointer',
              background: isDark ? 'var(--brand)' : 'var(--border)',
              position: 'relative', transition: 'background 0.2s', flexShrink: 0,
            }}
          >
            <span style={{
              position: 'absolute', top: 3, left: isDark ? 25 : 3,
              width: 20, height: 20, borderRadius: '50%', background: '#fff',
              transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }} />
          </button>
        </div>
      </SectionCard>

      {/* Sign out button — bottom right, fixed */}
      <button
        onClick={() => setShowSignOut(true)}
        style={{
          position: 'fixed', bottom: 28, right: 28,
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 20px', borderRadius: 20,
          background: 'var(--danger)', color: '#fff',
          border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
          zIndex: 50,
        }}
      >
        <LogOut size={15} /> Sign out
      </button>

      {showSignOut && (
        <SignOutDialog
          onConfirm={() => { setShowSignOut(false); logout(); }}
          onCancel={() => setShowSignOut(false)}
        />
      )}
    </div>
  );
};

export default Profile;
