import { useEffect, useState } from 'react';
import GameCard from '../components/GameCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const GAMES = ['minesweeper', 'snake', 'tetris', 'breakout'];

export default function GamesHub() {
  const { user }  = useAuth();
  const [myScores, setMyScores] = useState(null);

  useEffect(() => {
    if (user) api.get('/scores/me').then(({ data }) => setMyScores(data)).catch(() => {});
  }, [user]);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', padding: '40px 0' }} className="fade-up">
      <div className="container">
        <h1 className="font-game mb-1" style={{ color: 'var(--neon)', fontSize: '1.5rem', letterSpacing: 3 }}>
          ARCADE
        </h1>
        <p style={{ color: 'var(--muted)', marginBottom: 36, fontSize: '0.88rem' }}>
          Elige tu juego, supera tu récord y sube al ranking
        </p>
        <div className="row g-4">
          {GAMES.map(g => (
            <div key={g} className="col-12 col-sm-6 col-lg-3">
              <GameCard game={g} bestScore={myScores?.[g]?.best?.score} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
