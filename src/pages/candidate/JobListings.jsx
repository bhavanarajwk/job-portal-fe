import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { jobsApi } from '../../api';
import Pagination from '../../components/Pagination';
import { MapPin, Building2, Search, Clock, SlidersHorizontal, Briefcase, X } from 'lucide-react';

const COLORS = ['#0a66c2', '#7c3aed', '#059669', '#d97706', '#db2777', '#0891b2'];
const getColor = (str) => COLORS[(str?.charCodeAt(0) || 0) % COLORS.length];

const SkeletonCard = () => (
  <div className="card" style={{ padding: '20px 24px' }}>
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 10, flexShrink: 0 }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="skeleton" style={{ height: 16, width: '40%', borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 12, width: '25%', borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 12, width: '60%', borderRadius: 4 }} />
      </div>
    </div>
  </div>
);

const JobCard = ({ job }) => {
  const color = getColor(job.company);
  const daysAgo = Math.floor((Date.now() - new Date(job.created_at)) / 86400000);

  return (
    <div className="card" style={{ padding: '20px 24px', transition: 'box-shadow 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
    >
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        {/* Company logo */}
        <div style={{
          background: color, width: 48, height: 48, borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0,
        }}>
          {job.company?.slice(0, 2).toUpperCase()}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 15, lineHeight: 1.3 }}>
                {job.title}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>{job.company}</p>
            </div>

            {/* View button */}
            <Link to={`/jobs/${job.id}`} style={{
              color: 'var(--brand)', border: '1.5px solid var(--brand)',
              borderRadius: 20, padding: '5px 16px', fontSize: 12, fontWeight: 600,
              whiteSpace: 'nowrap', flexShrink: 0, textDecoration: 'none',
              transition: 'all 0.15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--brand)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--brand)'; }}
            >
              View
            </Link>
          </div>

          {/* Meta */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginTop: 8 }}>
            <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={11} /> {job.location}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}
            </span>
            {job.recruiter && (
              <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Building2 size={11} /> {job.recruiter.name}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const JobListings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState(searchParams.get('q') || searchParams.get('company') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [showFilters, setShowFilters] = useState(false);

  // What's actually sent to the API
  const [applied, setApplied] = useState({
    location: searchParams.get('location') || '',
    company: searchParams.get('company') || searchParams.get('q') || '',
  });

  // Sync when navbar search changes URL
  useEffect(() => {
    const q = searchParams.get('q') || '';
    const loc = searchParams.get('location') || '';
    const comp = searchParams.get('company') || '';
    const kw = comp || q;
    setKeyword(kw);
    setLocation(loc);
    setApplied({ location: loc, company: kw });
    setPage(1);
    if (kw || loc) setShowFilters(true);
  }, [searchParams.toString()]);

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', page, applied],
    queryFn: () => jobsApi.getAll(page, 10, applied).then(r => r.data.data),
  });

  // Client-side title filter on top of backend company filter
  // This handles cases where user searches by job title (backend only supports company/location)
  const filteredItems = applied.company
    ? data?.items?.filter(job =>
        job.title?.toLowerCase().includes(applied.company.toLowerCase()) ||
        job.company?.toLowerCase().includes(applied.company.toLowerCase())
      )
    : data?.items;

  const handleSearch = (e) => {
    e.preventDefault();
    setApplied({ location, company: keyword });
    setPage(1);
    const params = {};
    if (location) params.location = location;
    if (keyword) params.company = keyword;
    setSearchParams(params);
  };

  const handleClear = () => {
    setKeyword(''); setLocation('');
    setApplied({ location: '', company: '' });
    setPage(1); setSearchParams({});
  };

  const hasFilters = applied.location || applied.company;

  return (
    <div className="page-container">

      {/* ── Header ── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h1 style={{ color: 'var(--text-primary)', fontSize: 22, fontWeight: 700 }}>
              {hasFilters ? 'Search Results' : 'Jobs for you'}
            </h1>
            {data && (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
                {data.total} result{data.total !== 1 ? 's' : ''}
                {hasFilters && applied.company && <> for "<strong style={{ color: 'var(--text-secondary)' }}>{applied.company}</strong>"</>}
                {hasFilters && applied.location && <> in <strong style={{ color: 'var(--text-secondary)' }}>{applied.location}</strong></>}
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {hasFilters && (
              <button onClick={handleClear} className="btn-ghost" style={{ fontSize: 12, padding: '6px 12px' }}>
                <X size={12} /> Clear
              </button>
            )}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-ghost"
              style={showFilters || hasFilters ? { borderColor: 'var(--brand)', color: 'var(--brand)' } : {}}
            >
              <SlidersHorizontal size={14} /> Filters {hasFilters ? '·' : ''}
            </button>
          </div>
        </div>

        {/* Active filter chips */}
        {hasFilters && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {applied.company && (
              <span style={{
                background: 'var(--brand-light)', color: 'var(--brand)',
                border: '1px solid var(--brand)', borderRadius: 20,
                padding: '4px 12px', fontSize: 12, fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <Search size={11} /> {applied.company}
                <button onClick={() => { setKeyword(''); setApplied(a => ({ ...a, company: '' })); setSearchParams(p => { p.delete('company'); p.delete('q'); return p; }); }}
                  style={{ lineHeight: 1, cursor: 'pointer', background: 'none', border: 'none', color: 'inherit', padding: 0 }}>
                  <X size={11} />
                </button>
              </span>
            )}
            {applied.location && (
              <span style={{
                background: 'var(--brand-light)', color: 'var(--brand)',
                border: '1px solid var(--brand)', borderRadius: 20,
                padding: '4px 12px', fontSize: 12, fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <MapPin size={11} /> {applied.location}
                <button onClick={() => { setLocation(''); setApplied(a => ({ ...a, location: '' })); setSearchParams(p => { p.delete('location'); return p; }); }}
                  style={{ lineHeight: 1, cursor: 'pointer', background: 'none', border: 'none', color: 'inherit', padding: 0 }}>
                  <X size={11} />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Filter panel ── */}
      {showFilters && (
        <form onSubmit={handleSearch} className="card" style={{ padding: '16px 20px', marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 160, position: 'relative' }}>
              <Search size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" style={{ paddingLeft: 34 }} type="text"
                placeholder="Job title or company" value={keyword} onChange={e => setKeyword(e.target.value)} />
            </div>
            <div style={{ flex: 1, minWidth: 160, position: 'relative' }}>
              <MapPin size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" style={{ paddingLeft: 34 }} type="text"
                placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn-primary" style={{ borderRadius: 8, padding: '10px 20px' }}>
                <Search size={13} /> Search
              </button>
              {hasFilters && <button type="button" className="btn-ghost" onClick={handleClear}>Clear</button>}
            </div>
          </div>
        </form>
      )}

      {/* ── Job list ── */}
      {isLoading ? (
        <div className="card-list">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filteredItems?.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <Briefcase size={40} style={{ color: 'var(--border)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No jobs found</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Try different keywords or clear filters</p>
          {hasFilters && (
            <button onClick={handleClear} className="btn-primary" style={{ marginTop: 16, fontSize: 13 }}>Clear filters</button>
          )}
        </div>
      ) : (
        <div className="card-list">
          {filteredItems?.map(job => <JobCard key={job.id} job={job} />)}
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} />}
    </div>
  );
};

export default JobListings;
