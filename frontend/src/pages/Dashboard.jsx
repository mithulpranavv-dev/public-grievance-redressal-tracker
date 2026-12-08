import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, Cell, Area, AreaChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../api';
import { STATUS, StatusBadge, Priority, dueText, fmt } from '../ui';

export default function Dashboard() {
  const [s, setS] = useState(null), [list, setList] = useState([]), [err, setErr] = useState('');
  const [q, setQ] = useState(''), [st, setSt] = useState(''), [cat, setCat] = useState(''), [page, setPage] = useState(1);
  useEffect(() => { Promise.all([api.stats(), api.list()]).then(([a, b]) => { setS(a); setList(b); }).catch(() => setErr('Cannot reach the server. Start the Java backend on port 8080.')); }, []);
  const rows = useMemo(() => list.filter((g) => (!st || g.status === st) && (!cat || g.category === cat) &&
    (!q || (g.title + g.ticketId + g.location + g.description).toLowerCase().includes(q.toLowerCase()))), [list, q, st, cat]);
  useEffect(() => setPage(1), [q, st, cat]);
  if (err) return <div className="empty">{err}</div>;
  if (!s) return <div className="empty">Loading the public board...</div>;
  const pie = Object.entries(s.byStatus).map(([k, v]) => ({ name: STATUS[k].label, value: v, color: STATUS[k].color }));
  const bars = Object.entries(s.byCategory).map(([k, v]) => ({ name: k, value: v })).sort((a, b) => b.value - a.value);
  const trend = Object.entries(s.monthly).map(([k, v]) => ({ month: k.slice(5) + '/' + k.slice(2, 4), v }));
  const cats = Object.keys(s.byCategory);
  return (
    <>
      <section className="hero">
        <div>
          <h1>{s.resolutionRate}% of complaints on this board are resolved.</h1>
          <p>{s.open} are still open and {s.overdue} have crossed their deadline. Every number here is public, so you can hold each department to its promise.</p>
          <div className="cta"><Link className="btn" to="/submit">File a grievance</Link><Link className="btn ghost" to="/track">Track a ticket</Link></div>
        </div>
        <div className="ticket-art" aria-hidden="true">
          <b>GRV-2026-01042</b><span>Water Board</span><i style={{ width: '70%' }} /><i style={{ width: '45%' }} /><em>Due in 2 days</em>
        </div>
      </section>

      <section className="stats">
        <div className="stat"><b>{s.total}</b><span>Grievances filed</span></div>
        <div className="stat"><b>{s.avgResolutionDays}<small> days</small></b><span>Average time to resolve</span></div>
        <div className="stat"><b>{s.onTimeRate}%</b><span>Resolved within deadline</span></div>
        <div className="stat warn"><b>{s.overdue}</b><span>Open and overdue</span></div>
      </section>

      <section className="charts">
        <div className="card"><h3>Where complaints stand</h3>
          <ResponsiveContainer width="100%" height={230}><PieChart><Pie data={pie} dataKey="value" innerRadius={55} outerRadius={90} paddingAngle={2}>{pie.map((p) => <Cell key={p.name} fill={p.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
          <div className="legend">{pie.map((p) => <span key={p.name}><i style={{ background: p.color }} />{p.name} {p.value}</span>)}</div></div>
        <div className="card wide"><h3>Complaints by category</h3>
          <ResponsiveContainer width="100%" height={260}><BarChart data={bars} layout="vertical" margin={{ left: 40 }}><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: '#0e223310' }} /><Bar dataKey="value" fill="#0B7A75" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></div>
        <div className="card"><h3>Filed per month</h3>
          <ResponsiveContainer width="100%" height={230}><AreaChart data={trend}><XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis hide /><Tooltip /><Area dataKey="v" stroke="#F2A900" strokeWidth={3} fill="#F2A90030" /></AreaChart></ResponsiveContainer></div>
      </section>

      <section className="card board">
        <div className="filters">
          <h3>Public board</h3>
          <input placeholder="Search ticket, place or issue" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
          <select value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status"><option value="">All statuses</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <div className="scroll"><table>
          <thead><tr><th>Ticket</th><th>Issue</th><th>Department</th><th>Priority</th><th>Status</th><th>Deadline</th></tr></thead>
          <tbody>{rows.slice((page - 1) * 10, page * 10).map((g) => (
            <tr key={g.ticketId}>
              <td><Link to={'/track/' + g.ticketId}>{g.ticketId}</Link><small>{fmt(g.createdAt)}</small></td>
              <td><b>{g.title}</b><small>{g.location}</small></td><td>{g.department}</td><td><Priority p={g.priority} /></td>
              <td><StatusBadge status={g.status} /></td><td className={g.overdue ? 'late' : ''}>{dueText(g)}</td>
            </tr>))}</tbody>
        </table>{!rows.length && <div className="empty">No grievances match these filters. Clear a filter to see more.</div>}</div>
        <div className="pager"><button className="btn ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {Math.max(1, Math.ceil(rows.length / 10))}</span>
          <button className="btn ghost" disabled={page * 10 >= rows.length} onClick={() => setPage(page + 1)}>Next</button></div>
      </section>
    </>
  );
}
