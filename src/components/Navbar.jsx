import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">🏥</span>
          <span className="brand-text">LifeSaver</span>
        </NavLink>

        <button
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} onClick={closeMenu}>
            Dashboard
          </NavLink>
          <NavLink to="/wound-tracker" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} onClick={closeMenu}>
            Wound Tracker
          </NavLink>
          <NavLink to="/health-checkup" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} onClick={closeMenu}>
            Health Checkup
          </NavLink>
          <NavLink to="/medicines" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} onClick={closeMenu}>
            Medicines
          </NavLink>
          <NavLink to="/hospitals" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} onClick={closeMenu}>
            Hospitals
          </NavLink>
          <NavLink to="/health-card" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} onClick={closeMenu}>
            Health Card
          </NavLink>
          <NavLink to="/sos" className={({ isActive }) => (isActive ? 'nav-sos active' : 'nav-sos')} onClick={closeMenu}>
            🚨 SOS
          </NavLink>

          <div className="navbar-user-group">
            <span className="navbar-username">{user?.name}</span>
            <NavLink to="/profile" className={({ isActive }) => (isActive ? 'nav-btn-profile active' : 'nav-btn-profile')} onClick={closeMenu}>
              Profile
            </NavLink>
            <button type="button" className="nav-btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
