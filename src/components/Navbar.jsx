import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isActive = (p) =>
    p === '/' ? pathname === '/' : pathname.startsWith(p);

  const linkStyle = (p) => ({
    color: isActive(p) ? 'var(--neon)' : 'var(--muted)',
    fontFamily: 'Orbitron, monospace',
    fontSize: '0.75rem',
    letterSpacing: 1,
    textDecoration: 'none',
    transition: 'color .2s',
    borderBottom: isActive(p) ? '2px solid var(--neon)' : '2px solid transparent',
    paddingBottom: 2,
  });

  return (
    <nav className="pv-nav">
      <div className="container d-flex align-items-center justify-content-between">

        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '1.3rem' }}>🎮</span>
          <span className="font-game" style={{ fontSize: '1.05rem', color: 'var(--neon)', letterSpacing: 2 }}>
            PIXEL<span style={{ color: 'var(--neon2)' }}>VAULT</span>
          </span>
        </Link>

        {/* Nav links */}
        <div className="d-none d-md-flex align-items-center gap-4">
          <Link to="/"           style={linkStyle('/')}>INICIO</Link>
          <Link to="/games"      style={linkStyle('/games')}>JUEGOS</Link>
          <Link to="/leaderboard" style={linkStyle('/leaderboard')}>RANKING</Link>
        </div>

        {/* Right side */}
        <div className="d-flex align-items-center gap-2">
          {user ? (
            <div className="dropdown">
              <button
                className="btn-ghost d-flex align-items-center gap-2 dropdown-toggle"
                data-bs-toggle="dropdown"
                style={{ border: '1px solid var(--border2)', borderRadius: 8, padding: '6px 12px' }}>
                <span
                  className={`avatar-${user.avatar} d-inline-flex align-items-center justify-content-center`}
                  style={{ width: 28, height: 28, borderRadius: '50%', fontSize: '0.75rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                  {user.username[0].toUpperCase()}
                </span>
                <span style={{ fontSize: '0.82rem', fontFamily: 'Orbitron, monospace', letterSpacing: 1 }}>
                  {user.username}
                </span>
              </button>
              <ul className="dropdown-menu dropdown-menu-end"
                style={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 10, marginTop: 8, minWidth: 160 }}>
                <li>
                  <Link className="dropdown-item" to="/leaderboard"
                    style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                    <i className="bi bi-trophy me-2" style={{ color: 'var(--warn)' }}></i>Mi ranking
                  </Link>
                </li>
                <li><hr className="dropdown-divider" style={{ borderColor: 'var(--border)' }} /></li>
                <li>
                  <button
                    className="dropdown-item text-danger"
                    style={{ fontSize: '0.88rem' }}
                    onClick={() => { logout(); navigate('/'); }}>
                    <i className="bi bi-box-arrow-right me-2"></i>Salir
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <Link to="/login"><button className="btn-ghost">Entrar</button></Link>
              <Link to="/register">
                <button className="btn-neon" style={{ padding: '8px 16px', fontSize: '0.78rem' }}>
                  ▶ JUGAR
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
