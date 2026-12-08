export const STATUS = {
  SUBMITTED: { label: 'Submitted', color: '#6B7A8C' },
  UNDER_REVIEW: { label: 'Under review', color: '#2F6FDE' },
  IN_PROGRESS: { label: 'In progress', color: '#F2A900' },
  RESOLVED: { label: 'Resolved', color: '#0B7A75' },
  REJECTED: { label: 'Rejected', color: '#D6336C' },
};
export const FLOW = ['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED'];
export const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtTime = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.SUBMITTED;
  return <span className="badge" style={{ '--c': s.color }}>{s.label}</span>;
}
export function Priority({ p }) { return <span className={'prio ' + p.toLowerCase()}>{p.charAt(0) + p.slice(1).toLowerCase()}</span>; }

export function dueText(g) {
  if (['RESOLVED', 'REJECTED'].includes(g.status)) return g.status === 'RESOLVED' ? 'Closed ' + fmt(g.updatedAt) : 'Rejected';
  const h = Math.round((new Date(g.dueDate) - new Date()) / 36e5);
  if (h < 0) { const d = Math.ceil(-h / 24); return `Overdue by ${d} day${d > 1 ? 's' : ''}`; }
  return h < 48 ? `Due in ${h} hours` : `Due in ${Math.ceil(h / 24)} days`;
}
