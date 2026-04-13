import { useParams, Navigate, Link } from 'react-router-dom';
import Minesweeper from '../games/Minesweeper';
import Snake       from '../games/Snake';
import Tetris      from '../games/Tetris';
import Breakout    from '../games/Breakout';
import { GAME_META } from '../components/GameCard';

const GAMES = { minesweeper: Minesweeper, snake: Snake, tetris: Tetris, breakout: Breakout };

export default function GameRoom() {
  const { game } = useParams();
  const Component = GAMES[game];
  if (!Component) return <Navigate to="/games" replace />;

  const meta = GAME_META[game];

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', padding: '24px 0' }}>
      <div className="container">
        <div className="d-flex align-items-center gap-3 mb-4">
          <Link to="/games" style={{ color: 'var(--muted)', fontSize: '0.82rem', textDecoration: 'none' }}>
            ← Volver
          </Link>
          <span style={{ color: 'var(--border2)' }}>|</span>
          <Link to="/leaderboard" style={{ color: meta.color, fontSize: '0.82rem', textDecoration: 'none', fontFamily: 'Orbitron, monospace', letterSpacing: 1 }}>
            🏆 Ranking
          </Link>
        </div>
        <Component />
      </div>
    </div>
  );
}
