import { Link } from 'react-router-dom';

export const GAME_META = {
  minesweeper: { icon: '💣', color: '#ef4444', label: 'BUSCAMINAS', desc: 'Encuentra todas las minas sin explotar ninguna.' },
  snake:       { icon: '🐍', color: '#00ff88', label: 'SNAKE',      desc: 'Come manzanas y crece sin chocar con tu cola.' },
  tetris:      { icon: '🟦', color: '#06b6d4', label: 'TETRIS',     desc: 'Encaja las piezas y limpia filas antes de que lleguen arriba.' },
  breakout:    { icon: '🧱', color: '#f59e0b', label: 'BREAKOUT',   desc: 'Destruye todos los bloques con la paleta y la pelota.' },
};

export default function GameCard({ game, bestScore }) {
  const meta = GAME_META[game];
  return (
    <div className="glass-card p-4 h-100" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Fondo decorativo */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        fontSize: '5rem', opacity: 0.06, pointerEvents: 'none',
        transform: 'rotate(-15deg)', userSelect: 'none',
      }}>
        {meta.icon}
      </div>

      <div style={{ fontSize: '2.4rem', marginBottom: 10 }}>{meta.icon}</div>

      <h5 className="font-game mb-2"
        style={{ color: meta.color, fontSize: '0.9rem', letterSpacing: 2 }}>
        {meta.label}
      </h5>

      <p style={{ color: 'var(--muted)', fontSize: '0.82rem', marginBottom: 16, lineHeight: 1.6 }}>
        {meta.desc}
      </p>

      {bestScore != null && (
        <div className="mb-3" style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
          <i className="bi bi-star-fill me-1" style={{ color: meta.color }}></i>
          Mejor: <span style={{ color: meta.color, fontWeight: 700, fontFamily: 'Orbitron, monospace' }}>
            {bestScore.toLocaleString()}
          </span>
        </div>
      )}

      <Link to={`/games/${game}`}>
        <button
          className="btn-neon w-100"
          style={{ background: meta.color, color: meta.color === '#00ff88' || meta.color === '#f59e0b' ? '#000' : 'white', fontSize: '0.78rem', boxShadow: `0 0 16px ${meta.color}44` }}>
          ▶ JUGAR
        </button>
      </Link>
    </div>
  );
}
