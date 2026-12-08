const H = { 'Content-Type': 'application/json' };
const j = async (r) => {
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Something went wrong. Try again.'), { fields: d.fields || {} });
  return d;
};
export const api = {
  stats: () => fetch('/api/stats').then(j),
  list: () => fetch('/api/grievances').then(j),
  categories: () => fetch('/api/categories').then(j),
  track: (t) => fetch('/api/grievances/track/' + encodeURIComponent(t.trim())).then(j),
  classify: (title, description) => fetch('/api/classify', { method: 'POST', headers: H, body: JSON.stringify({ title, description }) }).then(j),
  create: (g) => fetch('/api/grievances', { method: 'POST', headers: H, body: JSON.stringify(g) }).then(j),
  adminList: (key) => fetch('/api/admin/grievances', { headers: { 'X-Admin-Key': key } }).then(j),
  setStatus: (key, id, status, remark) =>
    fetch(`/api/admin/grievances/${id}/status`, { method: 'PUT', headers: { ...H, 'X-Admin-Key': key }, body: JSON.stringify({ status, remark }) }).then(j),
};
