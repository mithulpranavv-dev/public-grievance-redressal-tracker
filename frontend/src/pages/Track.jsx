import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { FLOW, STATUS, StatusBadge, Priority, dueText, fmt, fmtTime } from '../ui';

export default function Track() {
  const { ticket } = useParams(), nav = useNavigate();
  const [id, setId] = useState(ticket || ''), [g, setG] = useState(null), [err, setErr] = useState('');
  useEffect(() => { if (ticket) api.track(ticket).then((d) => { setG(d); setErr(''); }).catch((e) => { setG(null); setErr(e.message); }); else setG(null); }, [ticket]);
  const idx = g ? FLOW.indexOf(g.status) : 0;
  return (
    <div className="narrow">
      <form className="card search" onSubmit={(e) => { e.preventDefault(); id.trim() && nav('/track/' + id.trim()); }}>
        <h2>Track a grievance</h2>
        <div className="row"><input value={id} onChange={(e) => setId(e.target.value)} placeholder="GRV-2026-01001" aria-label="Ticket number" /><button className="btn">Check status</button></div>
        {err && <div className="alert">{err}</div>}
      </form>
      {g && (
        <article className="card">
          <div className="ticket-head"><div><small>{g.ticketId}</small><h2>{g.title}</h2></div><StatusBadge status={g.status} /></div>
          <p>{g.description}</p>
          <div className="meta"><span>{g.category}</span><span>{g.department}</span><span>{g.location}</span><Priority p={g.priority} /><span>Filed {fmt(g.createdAt)}</span><span className={g.overdue ? 'late' : ''}>{dueText(g)}</span></div>
          {g.status !== 'REJECTED' && <div className="steps">{FLOW.map((s, i) => <div key={s} className={i <= idx ? 'on' : ''}><i />{STATUS[s].label}</div>)}</div>}
          <h3>History</h3>
          <ol className="timeline">{[...g.timeline].reverse().map((t, i) => (
            <li key={i}><i style={{ background: STATUS[t.status].color }} /><div><b>{STATUS[t.status].label}</b><small>{fmtTime(t.at)}</small><p>{t.remark}</p></div></li>))}</ol>
        </article>)}
    </div>);
}
