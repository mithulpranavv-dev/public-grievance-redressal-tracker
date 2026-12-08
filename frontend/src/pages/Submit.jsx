import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Priority } from '../ui';

const empty = { title: '', description: '', category: '', citizenName: '', email: '', phone: '', location: '' };

export default function Submit() {
  const [f, setF] = useState(empty), [cats, setCats] = useState([]), [sug, setSug] = useState(null);
  const [err, setErr] = useState(''), [fields, setFields] = useState({}), [done, setDone] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { api.categories().then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    if ((f.title + f.description).length < 12) { setSug(null); return; }
    const t = setTimeout(() => api.classify(f.title, f.description).then(setSug).catch(() => {}), 350);
    return () => clearTimeout(t);
  }, [f.title, f.description]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr(''); setFields({});
    try { setDone(await api.create({ ...f, category: f.category || sug?.category || '' })); }
    catch (x) { setErr(x.message); setFields(x.fields || {}); }
    setBusy(false);
  };
  if (done) return (
    <div className="ticket">
      <p>Grievance received</p><h2>{done.ticketId}</h2>
      <div className="perf" />
      <dl><dt>Routed to</dt><dd>{done.department}</dd><dt>Priority</dt><dd><Priority p={done.priority} /></dd><dt>Resolve by</dt><dd>{new Date(done.dueDate).toLocaleDateString('en-IN', { dateStyle: 'long' })}</dd></dl>
      <p className="note">Save this ticket number. You need it to check progress.</p>
      <div className="cta"><button className="btn" onClick={() => navigator.clipboard?.writeText(done.ticketId)}>Copy ticket number</button><Link className="btn ghost" to={'/track/' + done.ticketId}>Track this ticket</Link></div>
    </div>);
  const E = ({ k }) => (fields[k] ? <small className="err">{fields[k]}</small> : null);
  return (
    <form className="card form" onSubmit={submit}>
      <h2>File a grievance</h2><p className="sub">Describe the problem in your own words. We pick the department and the deadline for you.</p>
      <label>Short title<input value={f.title} onChange={set('title')} placeholder="e.g. No water supply in our street for four days" /><E k="title" /></label>
      <label>What happened?<textarea rows="5" value={f.description} onChange={set('description')} placeholder="Where, since when, and who is affected" /><E k="description" /></label>
      {sug && sug.confidence > 0 && (
        <div className="suggest"><b>{sug.category}</b> goes to {sug.department}. <Priority p={sug.priority} /> priority, resolved within {sug.slaDays} day{sug.slaDays > 1 ? 's' : ''}. Match: {sug.confidence}%.</div>)}
      <label>Category<select value={f.category} onChange={set('category')}><option value="">{sug?.confidence ? `Auto (${sug.category})` : 'Auto-detect from my description'}</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Location<input value={f.location} onChange={set('location')} placeholder="Ward, street or landmark" /><E k="location" /></label>
      <div className="grid2">
        <label>Your name<input value={f.citizenName} onChange={set('citizenName')} /><E k="citizenName" /></label>
        <label>Email<input type="email" value={f.email} onChange={set('email')} /><E k="email" /></label>
      </div>
      <label>Phone (optional)<input value={f.phone} onChange={set('phone')} /></label>
      {err && <div className="alert">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? 'Submitting...' : 'Submit grievance'}</button>
      <small className="sub">Your email and phone stay private. The public board shows only the first letter of your name.</small>
    </form>);
}
