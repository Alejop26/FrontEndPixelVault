import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const location    = useLocation();
  const from        = location.state?.from?.pathname || '/games';
  const [form, setForm]     = useState({ email: '', password: '' });
  const [show, setShow]     = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('¡Bienvenido de vuelta!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al iniciar sesión');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', display: 'flex', alignItems: 'center' }}
      className="fade-up">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-sm-10 col-md-6 col-lg-4">

            <div className="glass-card p-4">
              <div className="text-center mb-4">
                <div className="font-game mb-1" style={{ color: 'var(--neon)', fontSize: '1.3rem', letterSpacing: 3 }}>
                  LOGIN
                </div>
                <div style={{ color: 'var(--muted)', fontSize: '0.83rem' }}>
                  Introduce tus credenciales
                </div>
              </div>

              <form onSubmit={handle}>
                <div className="mb-3">
                  <label style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: 1, fontFamily: 'Orbitron, monospace', display: 'block', marginBottom: 4 }}>
                    EMAIL
                  </label>
                  <input type="email" className="pv-input" placeholder="tu@email.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required />
                </div>

                <div className="mb-4" style={{ position: 'relative' }}>
                  <label style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: 1, fontFamily: 'Orbitron, monospace', display: 'block', marginBottom: 4 }}>
                    PASSWORD
                  </label>
                  <input
                    type={show ? 'text' : 'password'}
                    className="pv-input"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                    style={{ paddingRight: 44 }}
                  />
                  <button type="button" onClick={() => setShow(!show)}
                    style={{ position: 'absolute', right: 12, bottom: 11, background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 0 }}>
                    <i className={`bi bi-eye${show ? '-slash' : ''}`}></i>
                  </button>
                </div>

                <button type="submit" className="btn-neon w-100" disabled={loading}>
                  {loading ? '...' : '▶ ENTRAR'}
                </button>
              </form>

              <div className="text-center mt-4" style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                ¿No tienes cuenta?{' '}
                <Link to="/register" style={{ color: 'var(--neon)', fontWeight: 600 }}>Regístrate</Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
