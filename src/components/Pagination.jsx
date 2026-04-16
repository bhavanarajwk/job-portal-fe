import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    }
  }

  const rendered = [];
  let prev = null;
  for (const p of pages) {
    if (prev && p - prev > 1) {
      rendered.push(<span key={`e${p}`} style={{ color: 'var(--text-muted)' }} className="px-1 text-sm">…</span>);
    }
    rendered.push(
      <button
        key={p}
        onClick={() => onPageChange(p)}
        style={p === page
          ? { background: 'var(--brand)', color: '#fff' }
          : { color: 'var(--text-secondary)', background: 'transparent' }
        }
        className="w-8 h-8 rounded-full text-sm font-medium transition-colors hover:opacity-80"
      >
        {p}
      </button>
    );
    prev = p;
  }

  return (
    <div className="flex items-center justify-center gap-1 mt-6">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        style={{ color: 'var(--text-secondary)' }}
        className="w-8 h-8 flex items-center justify-center rounded-full disabled:opacity-30 hover:opacity-70 transition-opacity"
      >
        <ChevronLeft size={16} />
      </button>
      {rendered}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        style={{ color: 'var(--text-secondary)' }}
        className="w-8 h-8 flex items-center justify-center rounded-full disabled:opacity-30 hover:opacity-70 transition-opacity"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

export default Pagination;
