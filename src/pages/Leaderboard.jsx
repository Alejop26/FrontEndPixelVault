import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const GAMES = ['snake', 'tetris', 'breakout', 'minesweeper'];
const COLORS = { minesweeper: '#ef4444', snake: '#00ff88', tetris: '#06b6d4', breakout: '#f59e0b' };
const LABELS = { minesweeper: '💣 BUSCAMINAS', snake: '🐍 SNAKE', tetris: '🟦 TETRIS', breakout: '🧱 BREAKOUT' };
const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { user }  = useAuth();
  const [active, setActive]   = useState('snake');
  const [data, setData]       = useState([]);
  const [myScores, setMyScores] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/scores/leaderboard?game=${active}&limit=20`)
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, [active]);

  useEffect(() => {
    if (user) api.get('/scores/me').then(({ data }) => setMyScores(data)).catch(() => {});
  }, [user]);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', padding: '40px 0' }} className="fade-up">
      <div className="container">

        <h1 className="font-game mb-1" style={{ color: 'var(--neon)', fontSize: '1.5rem', letterSpacing: 3 }}>
          RANKING
        </h1>
        <p style={{ color: 'var(--muted)', marginBottom: 32, fontSize: '0.88rem' }}>
          Top jugadores por juego
        </p>

        {/* My scores summary */}
        {myScores && (
          <div className="glass-card p-4 mb-4">
            <p className="font-game mb-3" style={{ fontSize: '0.7rem', color: 'var(--muted)', letterSpacing: 2 }}>
              // TUS MEJORES SCORES
            </p>
            <div className="row g-3">
              {GAMES.map(g => (
                <div key={g} className="col-6 col-md-3">
                  <div style={{
                    background: 'var(--bg2)', borderRadius: 8, padding: 12,
                    border: `1px solid ${COLORS[g]}22`,
                  }}>
                    <div style={{ fontSize: '0.7rem', color: COLORS[g], fontFamily: 'Orbitron, monospace', letterSpacing: 1, marginBottom: 4 }}>
                      {LABELS[g].split(' ').slice(1).join(' ')}
                    </div>
                    <div className="font-game" style={{ fontSize: '1.1rem', color: myScores[g]?.best ? COLORS[g] : 'var(--muted)' }}>
                      {myScores[g]?.best?.score?.toLocaleString() ?? '—'}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: 2 }}>
                      {myScores[g]?.totalGames ?? 0} partidas
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Game tabs */}
        <div className="d-flex gap-2 mb-4 flex-wrap">
          {GAMES.map(g => (
            <button key={g}
              onClick={() => setActive(g)}
              style={{
                padding: '7px 16px', borderRadius: 20,
                border: `1px solid ${active === g ? COLORS[g] : 'var(--border2)'}`,
                background: active === g ? `${COLORS[g]}18` : 'transparent',
                color: active === g ? COLORS[g] : 'var(--muted)',
                fontSize: '0.75rem',
                fontFamily: 'Orbitron, monospace',
                cursor: 'pointer',
                letterSpacing: 1,
                transition: 'all .15s',
                boxShadow: active === g ? `0 0 12px ${COLORS[g]}33` : 'none',
              }}>
              {LABELS[g]}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          {loading ? (
            <div className="text-center py-5" style={{ color: 'var(--muted)' }}>
              <div className="font-game" style={{ fontSize: '0.8rem', letterSpacing: 2 }}>CARGANDO...</div>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-5">
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>👾</div>
              <div style={{ color: 'var(--muted)', fontFamily: 'Orbitron, monospace', fontSize: '0.8rem' }}>
                AÚN NO HAY SCORES — ¡SÉ EL PRIMERO!
              </div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['#', 'JUGADOR', 'SCORE', 'FECHA'].map(h => (
                      <th key={h} style={{
                        padding: '14px 16px', textAlign: 'left',
                        fontSize: '0.68rem', color: 'var(--muted)',
                        fontFamily: 'Orbitron, monospace', letterSpacing: 1,
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((entry, i) => {
                    const isMe    = user && entry.user._id === user.id;
                    const color   = COLORS[entry.game];
                    return (
                      <tr key={i}
                        style={{
                          borderBottom: '1px solid var(--border)',
                          background: isMe ? `${color}08` : 'transparent',
                        }}>
                        {/* Rank */}
                        <td style={{ padding: '13px 16px', width: 48 }}>
                          {i < 3
                            ? <span style={{ fontSize: '1.1rem' }}>{MEDALS[i]}</span>
                            : <span className="font-game" style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{i + 1}</span>
                          }
                        </td>
                        {/* Player */}
                        <td style={{ padding: '13px 16px' }}>
                          <div className="d-flex align-items-center gap-2">
                            <span
                              className={`avatar-${entry.user.avatar} d-inline-flex align-items-center justify-content-center`}
                              style={{ width: 28, height: 28, borderRadius: '50%', fontSize: '0.72rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                              {entry.user.username[0].toUpperCase()}
                            </span>
                            <span style={{ fontSize: '0.9rem', color: isMe ? color : 'var(--text)', fontWeight: isMe ? 600 : 400 }}>
                              {entry.user.username}
                              {isMe && <span style={{ fontSize: '0.68rem', color, marginLeft: 6 }}>(tú)</span>}
                            </span>
                          </div>
                        </td>
                        {/* Score */}
                        <td style={{ padding: '13px 16px' }}>
                          <span className="font-game" style={{ color, fontSize: '1.05rem' }}>
                            {entry.score.toLocaleString()}
                          </span>
                        </td>
                        {/* Date */}
                        <td style={{ padding: '13px 16px', color: 'var(--muted)', fontSize: '0.8rem' }}>
                          {new Date(entry.createdAt).toLocaleDateString('es-CO')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
