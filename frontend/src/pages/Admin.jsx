import { useEffect, useState } from 'react';
import { api } from '../api';
import { STATUS, StatusBadge, Priority, dueText } from '../ui';

export default function Admin() {
  const [key, setKey] = useState(sessionStorage.getItem('adminKey') || ''), [rows, setRows] = useState(null), [err, setErr] = useState('');
  const [f, setF] = useState('OPEN'), [open, setOpen] = useState(null), [st, setSt] = useState('IN_PROGRESS'), [remark, setRemark] = useState('');
  const load = (k = key) => api.adminList(k).then((d) => { sessionStorage.setItem('adminKey', k); setRows(d); setErr(''); }).catch((e) => { setRows(null); setErr(e.message); });
  useEffect(() => { if (key) load(); }, []); // eslint-disable-line
  const save = async (g) => {
    try { await api.setStatus(key, g.id, st, remark); setOpen(null); setRemark(''); load(); } catch (e) { setErr(e.message); }
  };
  if (!rows) return (
    <form className="card search narrow" onSubmit={(e) => { e.preventDefault(); load(); }}>
      <h2>Officer login</h2><p className="sub">Enter the admin key to update grievance status. The demo key is set in application.properties.</p>
      <div className="row"><input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Admin key" aria-label="Admin key" /><button className="btn">Sign in</button></div>
      {err && <div className="alert">{err}</div>}
    </form>);
  const isOpen = (g) => !['RESOLVED', 'REJECTED'].includes(g.status);
  const late = (g) => isOpen(g) && new Date(g.dueDate) < new Date();
  const view = rows.filter((g) => f === 'ALL' || (f === 'OPEN' ? isOpen(g) : f === 'OVERDUE' ? late(g) : g.status === f))
    .sort((a, b) => (late(b) - late(a)) || new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 60);
  return (
    <section className="card board">
      <div className="filters"><h3>Officer desk</h3>
        <select value={f} onChange={(e) => setF(e.target.value)} aria-label="Filter"><option value="OPEN">All open</option><option value="OVERDUE">Overdue</option><option value="ALL">Everything</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        <button className="btn ghost" onClick={() => { sessionStorage.removeItem('adminKey'); setRows(null); setKey(''); }}>Sign out</button></div>
      {err && <div className="alert">{err}</div>}
      <div className="scroll"><table>
        <thead><tr><th>Ticket</th><th>Issue</th><th>Citizen</th><th>Priority</th><th>Status</th><th>Deadline</th><th /></tr></thead>
        <tbody>{view.flatMap((g) => [
          <tr key={g.id}><td>{g.ticketId}</td><td><b>{g.title}</b><small>{g.department}</small></td><td>{g.citizenName}<small>{g.phone || g.email}</small></td><td><Priority p={g.priority} /></td>
            <td><StatusBadge status={g.status} /></td><td className={late(g) ? 'late' : ''}>{dueText(g)}</td>
            <td><button className="btn ghost" onClick={() => { setOpen(open === g.id ? null : g.id); setSt(g.status); }}>Update</button></td></tr>,
          open === g.id && <tr key={g.id + 'u'} className="edit"><td colSpan="7"><div className="row">
            <select value={st} onChange={(e) => setSt(e.target.value)} aria-label="New status">{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
            <input value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="Note shown to the citizen" aria-label="Remark" />
            <button className="btn" onClick={() => save(g)}>Save update</button></div></td></tr>])}</tbody>
      </table>{!view.length && <div className="empty">Nothing in this view.</div>}</div>
    </section>);
}
