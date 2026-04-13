import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]     = useState({ username: '', email: '', password: '', confirm: '' });
  const [show, setShow]     = useState(false);
  const [loading, setLoading] = useState(false);

  const strength = form.password.length >= 8
    && /[A-Z]/.test(form.password)
    && /\d/.test(form.password);

  const handle = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Las contraseñas no coinciden'); return; }
    if (!strength) { toast.error('Contraseña no segura'); return; }
    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      toast.success('¡Cuenta creada! Game on 🎮');
      navigate('/games');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrarse');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', display: 'flex', alignItems: 'center' }}
      className="fade-up">
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-sm-10 col-md-6 col-lg-4">

            <div className="glass-card p-4">
              <div className="text-center mb-4">
                <div className="font-game mb-1" style={{ color: 'var(--neon2)', fontSize: '1.3rem', letterSpacing: 3 }}>
                  REGISTER
                </div>
                <div style={{ color: 'var(--muted)', fontSize: '0.83rem' }}>Únete al juego</div>
              </div>

              <form onSubmit={handle}>
                {[
                  { k: 'username', l: 'USERNAME', t: 'text',  ph: 'tu_alias_gamer' },
                  { k: 'email',    l: 'EMAIL',    t: 'email', ph: 'tu@email.com' },
                ].map(({ k, l, t, ph }) => (
                  <div className="mb-3" key={k}>
                    <label style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: 1, fontFamily: 'Orbitron, monospace', display: 'block', marginBottom: 4 }}>
                      {l}
                    </label>
                    <input type={t} className="pv-input" placeholder={ph}
                      value={form[k]}
                      onChange={e => setForm({ ...form, [k]: e.target.value })}
                      required />
                  </div>
                ))}

                <div className="mb-2">
                  <label style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: 1, fontFamily: 'Orbitron, monospace', display: 'block', marginBottom: 4 }}>
                    PASSWORD
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={show ? 'text' : 'password'}
                      className="pv-input"
                      placeholder="Mín. 8 chars, mayúscula y número"
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      required
                      style={{ paddingRight: 44 }}
                    />
                    <button type="button" onClick={() => setShow(!show)}
                      style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 0 }}>
                      <i className={`bi bi-eye${show ? '-slash' : ''}`}></i>
                    </button>
                  </div>
                </div>

                {/* Strength bar */}
                {form.password && (
                  <div className="mb-3">
                    <div style={{ height: 3, background: 'var(--bg3)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: strength ? '100%' : '33%',
                        background: strength ? 'var(--neon)' : 'var(--danger)',
                        borderRadius: 2,
                        transition: 'all .3s',
                        boxShadow: strength ? '0 0 8px rgba(0,255,136,0.6)' : 'none',
                      }} />
                    </div>
                    <small style={{ color: strength ? 'var(--neon)' : 'var(--danger)', fontSize: '0.73rem' }}>
                      {strength ? '✓ Contraseña segura' : 'Agrega mayúscula y número'}
                    </small>
                  </div>
                )}

                <div className="mb-4">
                  <label style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: 1, fontFamily: 'Orbitron, monospace', display: 'block', marginBottom: 4 }}>
                    CONFIRMAR PASSWORD
                  </label>
                  <input type="password" className="pv-input" placeholder="Repite tu contraseña"
                    value={form.confirm}
                    onChange={e => setForm({ ...form, confirm: e.target.value })}
                    required />
                </div>

                <button type="submit" className="btn-purple w-100" disabled={loading}>
                  {loading ? '...' : '▶ CREAR CUENTA'}
                </button>
              </form>

              <div className="text-center mt-4" style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                ¿Ya tienes cuenta?{' '}
                <Link to="/login" style={{ color: 'var(--neon)', fontWeight: 600 }}>Inicia sesión</Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
