import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const CELL = 20, COLS = 20, ROWS = 20;
const W = CELL * COLS, H = CELL * ROWS;

const KEY_DIR = {
  ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0],
  w: [0,-1], s: [0,1], a: [-1,0], d: [1,0],
};

const randFood = (snake) => {
  let p;
  do { p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; }
  while (snake.some(s => s.x === p.x && s.y === p.y));
  return p;
};

export default function Snake() {
  const canvasRef = useRef(null);
  const stateRef  = useRef(null);
  const rafRef    = useRef(null);
  const { user }  = useAuth();
  const [status, setStatus] = useState('idle');
  const [score,  setScore]  = useState(0);
  const [best,   setBest]   = useState(0);

  const initState = () => ({
    snake:   [{ x: 10, y: 10 }],
    dir:     [1, 0],
    nextDir: [1, 0],
    food:    { x: 5, y: 5 },
    score:   0,
    speed:   140,
    lastTime: 0,
  });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const s   = stateRef.current;

    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, W, H);

    // Grid dots
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x < COLS; x++)
      for (let y = 0; y < ROWS; y++)
        ctx.fillRect(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2);

    // Food
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(s.food.x * CELL + CELL / 2, s.food.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake body
    s.snake.forEach((seg, i) => {
      const ratio = 1 - i / s.snake.length;
      if (i === 0) {
        ctx.fillStyle = '#00ff88';
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 12;
      } else {
        ctx.fillStyle = `rgba(0, ${Math.floor(160 + 95 * ratio)}, ${Math.floor(100 * ratio)}, ${0.7 + 0.3 * ratio})`;
        ctx.shadowBlur = 0;
      }
      ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
    });
    ctx.shadowBlur = 0;
  }, []);

  const gameOver = useCallback(async () => {
    cancelAnimationFrame(rafRef.current);
    const finalScore = stateRef.current?.score || 0;
    setStatus('over');
    if (user && finalScore > 0) {
      try {
        await api.post('/scores', {
          game: 'snake',
          score: finalScore,
          level: Math.floor(finalScore / 50) + 1,
        });
        toast.success(`Score guardado: ${finalScore} pts`);
        if (finalScore > best) setBest(finalScore);
      } catch { toast.error('No se pudo guardar el score'); }
    }
  }, [user, best]);

  const loop = useCallback((ts) => {
    rafRef.current = requestAnimationFrame(loop);
    const s = stateRef.current;
    if (!s) return;
    if (ts - s.lastTime < s.speed) { draw(); return; }
    s.lastTime = ts;
    s.dir = s.nextDir;

    const head = { x: s.snake[0].x + s.dir[0], y: s.snake[0].y + s.dir[1] };

    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) { gameOver(); return; }
    if (s.snake.some(seg => seg.x === head.x && seg.y === head.y)) { gameOver(); return; }

    s.snake.unshift(head);
    if (head.x === s.food.x && head.y === s.food.y) {
      s.score += 10;
      s.speed  = Math.max(55, s.speed - 2);
      s.food   = randFood(s.snake);
      setScore(s.score);
    } else {
      s.snake.pop();
    }
    draw();
  }, [draw, gameOver]);

  const start = useCallback(() => {
    stateRef.current = initState();
    setScore(0);
    setStatus('playing');
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(loop);
  }, [loop]);

  useEffect(() => {
    const onKey = e => {
      const d = KEY_DIR[e.key];
      if (!d) return;
      e.preventDefault();
      const s = stateRef.current;
      if (!s) return;
      if (d[0] !== 0 && s.dir[0] !== 0) return;
      if (d[1] !== 0 && s.dir[1] !== 0) return;
      s.nextDir = d;
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); cancelAnimationFrame(rafRef.current); };
  }, []);

  // Touch swipe
  const touchStart = useRef(null);
  const onTouchStart = e => { touchStart.current = e.touches[0]; };
  const onTouchEnd   = e => {
    if (!touchStart.current || !stateRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.clientX;
    const dy = e.changedTouches[0].clientY - touchStart.current.clientY;
    const s  = stateRef.current;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx >  20 && s.dir[0] === 0) s.nextDir = [1,  0];
      if (dx < -20 && s.dir[0] === 0) s.nextDir = [-1, 0];
    } else {
      if (dy >  20 && s.dir[1] === 0) s.nextDir = [0,  1];
      if (dy < -20 && s.dir[1] === 0) s.nextDir = [0, -1];
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h2 className="font-game mb-0" style={{ color: '#00ff88', fontSize: '1.15rem', letterSpacing: 2 }}>
          🐍 SNAKE
        </h2>
        <div className="d-flex gap-4">
          {[['SCORE', score, '#00ff88'], ['BEST', best, '#f59e0b']].map(([l, v, c]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--muted)', fontFamily: 'Orbitron, monospace' }}>{l}</div>
              <div className="font-game" style={{ color: c, fontSize: '1.1rem' }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div className="game-container scanlines"
        style={{ width: W, maxWidth: '100%', margin: '0 auto' }}>
        <canvas
          ref={canvasRef} width={W} height={H}
          style={{ display: 'block', maxWidth: '100%' }}
          onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
        />
        {status !== 'playing' && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 5,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(4px)',
          }}>
            {status === 'over' && (
              <>
                <div className="font-game mb-2" style={{ color: 'var(--danger)', fontSize: '1.6rem', letterSpacing: 2 }}>
                  GAME OVER
                </div>
                <div style={{ color: 'var(--muted)', marginBottom: 20, fontSize: '0.9rem' }}>
                  Score: <span style={{ color: '#00ff88', fontFamily: 'Orbitron, monospace' }}>{score}</span>
                </div>
              </>
            )}
            {status === 'idle' && (
              <div style={{ color: 'var(--muted)', marginBottom: 20, textAlign: 'center', fontSize: '0.85rem', lineHeight: 1.8 }}>
                Usa <strong style={{ color: '#00ff88' }}>↑↓←→</strong> o <strong style={{ color: '#00ff88' }}>WASD</strong><br />
                Swipe en móvil
              </div>
            )}
            <button className="btn-neon" onClick={start} style={{ background: '#00ff88', color: '#000' }}>
              {status === 'over' ? '↺ REINTENTAR' : '▶ JUGAR'}
            </button>
          </div>
        )}
      </div>

      {/* Mobile d-pad */}
      <div className="d-md-none mt-3">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 44px)', gap: 4, margin: '0 auto', width: 'fit-content' }}>
          {[
            [null, ['↑', [0,-1]], null],
            [['←', [-1,0]], null, ['→', [1,0]]],
            [null, ['↓', [0,1]], null],
          ].map((row, ri) =>
            row.map((cell, ci) =>
              cell ? (
                <button key={`${ri}-${ci}`}
                  onTouchStart={e => { e.preventDefault(); if (stateRef.current) stateRef.current.nextDir = cell[1]; }}
                  style={{
                    width: 44, height: 44, borderRadius: 8,
                    background: 'var(--bg2)', border: '1px solid var(--border2)',
                    color: '#00ff88', fontSize: '1.1rem', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'Orbitron, monospace',
                  }}>
                  {cell[0]}
                </button>
              ) : <div key={`${ri}-${ci}`} />
            )
          )}
        </div>
      </div>
    </div>
  );
}
