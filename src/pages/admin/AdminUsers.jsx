import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api';
import Pagination from '../../components/Pagination';
import { Trash2, Search, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const AVATAR_COLORS = ['#0a66c2','#7c3aed','#059669','#d97706','#db2777','#0891b2'];
const getColor = (str) => AVATAR_COLORS[(str?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const AdminUsers = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => adminApi.getUsers(page, 10).then(r => r.data.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminApi.deleteUser(id),
    onSuccess: () => { toast.success('User deleted'); queryClient.invalidateQueries(['admin-users']); },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to delete'),
  });

  const filtered = data?.items?.filter(u =>
    !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="page-container">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ color: 'var(--text-primary)', fontSize: 22, fontWeight: 700 }}>All Users</h1>
          {data && <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{data.total} registered user{data.total !== 1 ? 's' : ''}</p>}
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input" style={{ paddingLeft: 34, width: 220 }} type="text"
            placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="card" style={{ overflow: 'hidden' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
              <div className="skeleton" style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="skeleton" style={{ height: 13, width: '25%', borderRadius: 4 }} />
                <div className="skeleton" style={{ height: 11, width: '35%', borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <Users size={40} style={{ color: 'var(--border)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>No users found</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {/* Table header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 120px 140px 100px',
            background: 'var(--bg-hover)', borderBottom: '1px solid var(--border)',
          }}>
            {['User', 'Role', 'Joined', ''].map((h, i) => (
              <div key={i} style={{
                padding: '12px 24px', fontSize: 11, fontWeight: 600,
                color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em',
                textAlign: i === 3 ? 'right' : 'left',
              }}>{h}</div>
            ))}
          </div>

          {filtered.map((user, idx) => (
            <div key={user.id} style={{
              display: 'grid', gridTemplateColumns: '1fr 120px 140px 100px',
              borderBottom: idx < filtered.length - 1 ? '1px solid var(--border)' : 'none',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {/* User */}
              <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  background: getColor(user.name), width: 36, height: 36, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 600, fontSize: 13, flexShrink: 0,
                }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 500 }}>{user.name}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 1 }}>{user.email}</p>
                </div>
              </div>
              {/* Role */}
              <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center' }}>
                <span className={`badge role-${user.role}`}>{user.role}</span>
              </div>
              {/* Joined */}
              <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                  {new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              {/* Action */}
              <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <button onClick={() => window.confirm(`Delete "${user.name}"?`) && deleteMutation.mutate(user.id)}
                  disabled={deleteMutation.isPending} className="btn-danger">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} />}
    </div>
  );
};

export default AdminUsers;
