import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Submit from './pages/Submit';
import Track from './pages/Track';
import Admin from './pages/Admin';

export default function App() {
  return (
    <>
      <header className="top">
        <NavLink to="/" className="brand"><span className="seal">JS</span> Jan Sunwai</NavLink>
        <nav>
          <NavLink to="/" end>Public board</NavLink>
          <NavLink to="/submit">File a grievance</NavLink>
          <NavLink to="/track">Track status</NavLink>
          <NavLink to="/admin">Officer login</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/submit" element={<Submit />} />
          <Route path="/track" element={<Track />} />
          <Route path="/track/:ticket" element={<Track />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
      <footer>sam sulek - every complaint gets a ticket, a department and a deadline.</footer>
    </>
  );
}
