import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GameCard from '../components/GameCard';
import api from '../services/api';

const GAMES = ['minesweeper', 'snake', 'tetris', 'breakout'];

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats]     = useState(null);
  const [myScores, setMyScores] = useState(null);

  useEffect(() => {
    api.get('/scores/stats').then(({ data }) => setStats(data)).catch(() => {});
    if (user) api.get('/scores/me').then(({ data }) => setMyScores(data)).catch(() => {});
  }, [user]);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }} className="fade-up">

      {/* Hero */}
      <section style={{ padding: '80px 0 56px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at 50% -10%, rgba(0,255,136,0.09) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />
        <div className="container" style={{ position: 'relative' }}>
          <p className="font-game mb-3"
            style={{ fontSize: '0.72rem', color: 'var(--neon)', letterSpacing: 5, opacity: 0.75 }}>
            INSERT COIN TO PLAY
            <span className="blink ms-1">▌</span>
          </p>
          <h1 className="font-game mb-4"
            style={{ fontSize: 'clamp(2.2rem, 7vw, 4.5rem)', lineHeight: 1.1 }}>
            <span style={{ color: 'var(--neon)' }}>PIXEL</span>
            <span style={{ color: 'var(--neon2)' }}>VAULT</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1rem', maxWidth: 460, margin: '0 auto 36px', lineHeight: 1.75 }}>
            Compite en los clásicos del arcade. Sube al ranking. Demuestra quién es el mejor jugador.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            {user ? (
              <Link to="/games">
                <button className="btn-neon pulse-neon" style={{ padding: '12px 32px', fontSize: '0.9rem' }}>
                  ▶ JUGAR AHORA
                </button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <button className="btn-neon pulse-neon" style={{ padding: '12px 32px', fontSize: '0.9rem' }}>
                    ▶ CREAR CUENTA
                  </button>
                </Link>
                <Link to="/login">
                  <button className="btn-ghost" style={{ padding: '12px 28px' }}>
                    INICIAR SESIÓN
                  </button>
                </Link>
              </>
            )}
          </div>

          {/* Live stats */}
          {stats && (
            <div className="d-flex justify-content-center gap-5 mt-5 flex-wrap">
              {[
                ['👾', stats.totalPlayers, 'Jugadores'],
                ['🎮', stats.totalGames?.toLocaleString() || '0', 'Partidas'],
                ['🏆', stats.topScore ? stats.topScore.score?.toLocaleString() : '—', 'Récord global'],
              ].map(([icon, val, label]) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.3rem', marginBottom: 4 }}>{icon}</div>
                  <div className="font-game" style={{ fontSize: '1.2rem', color: 'var(--neon)' }}>{val}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', letterSpacing: 1 }}>{label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Games grid */}
      <section className="container pb-5">
        <p className="font-game mb-4" style={{ fontSize: '0.72rem', letterSpacing: 3, color: 'var(--muted)' }}>
          // JUEGOS DISPONIBLES
        </p>
        <div className="row g-4">
          {GAMES.map(g => (
            <div key={g} className="col-12 col-sm-6 col-lg-3">
              <GameCard game={g} bestScore={myScores?.[g]?.best?.score} />
            </div>
          ))}
        </div>
      </section>

      {/* CTA — solo si no hay sesión */}
      {!user && (
        <section style={{ background: 'var(--bg2)', borderTop: '1px solid var(--border)', padding: '56px 0' }}>
          <div className="container text-center">
            <h2 className="font-game mb-3" style={{ fontSize: '1.1rem', letterSpacing: 2, color: 'var(--text)' }}>
              ¿LISTO PARA EL DESAFÍO?
            </h2>
            <p style={{ color: 'var(--muted)', marginBottom: 28, fontSize: '0.93rem' }}>
              Regístrate gratis, juega los clásicos y compite en el ranking global.
            </p>
            <Link to="/register">
              <button className="btn-neon" style={{ padding: '12px 40px' }}>▶ EMPEZAR AHORA</button>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
