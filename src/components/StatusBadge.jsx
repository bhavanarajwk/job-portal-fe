const StatusBadge = ({ status }) => (
  <span className={`badge status-${status}`}>
    <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: 'currentColor' }} />
    {status}
  </span>
);

export default StatusBadge;
