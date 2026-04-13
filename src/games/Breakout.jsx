import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const W = 480, H = 360;
const PAD_W = 80, PAD_H = 10, BALL_R = 7;
const BRICK_ROWS = 5, BRICK_COLS = 10;
const BRICK_W = 42, BRICK_H = 15, BRICK_GAP = 4;
const COLORS = ['#ef4444','#f59e0b','#00ff88','#06b6d4','#7c3aed'];

export default function Breakout() {
  const canvasRef = useRef(null);
  const stateRef  = useRef(null);
  const rafRef    = useRef(null);
  const { user }  = useAuth();
  const [status, setStatus] = useState('idle');
  const [score,  setScore]  = useState(0);
  const [lives,  setLives]  = useState(3);
  const [level,  setLevel]  = useState(1);

  const makeBricks = (lvl) => {
    const bricks = [];
    for (let r = 0; r < BRICK_ROWS; r++)
      for (let c = 0; c < BRICK_COLS; c++)
        bricks.push({
          x: 14 + c * (BRICK_W + BRICK_GAP),
          y: 36 + r * (BRICK_H + BRICK_GAP),
          color: COLORS[r % COLORS.length],
          alive: true,
          pts: (BRICK_ROWS - r) * 10 * lvl,
        });
    return bricks;
  };

  const initState = (lvl = 1) => ({
    pad:    { x: W/2 - PAD_W/2, y: H - 28 },
    ball:   { x: W/2, y: H - 60, vx: (2.8 + lvl * 0.4) * (Math.random() > 0.5 ? 1 : -1), vy: -(3.2 + lvl * 0.4) },
    bricks: makeBricks(lvl),
    keys:   {},
    score:  0,
    lives:  3,
    level:  lvl,
  });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !stateRef.current) return;
    const ctx = canvas.getContext('2d');
    const { pad, ball, bricks, lives } = stateRef.current;

    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, W, H);

    // Bricks
    bricks.filter(b => b.alive).forEach(b => {
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 5;
      ctx.fillRect(b.x, b.y, BRICK_W, BRICK_H);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(b.x, b.y, BRICK_W, 3);
    });
    ctx.shadowBlur = 0;

    // Paddle glow
    ctx.fillStyle = '#00ff88';
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect?.(pad.x, pad.y, PAD_W, PAD_H, 5) || ctx.rect(pad.x, pad.y, PAD_W, PAD_H);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Ball glow
    ctx.fillStyle = '#f59e0b';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Lives dots
    for (let i = 0; i < lives; i++) {
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(12 + i * 16, H - 10, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }, []);

  const gameOver = useCallback(async (finalScore, finalLevel) => {
    cancelAnimationFrame(rafRef.current);
    setStatus('over');
    if (user && finalScore > 0) {
      try {
        await api.post('/scores', { game: 'breakout', score: finalScore, level: finalLevel });
        toast.success(`Score: ${finalScore} pts guardado`);
      } catch { toast.error('No se pudo guardar'); }
    }
  }, [user]);

  const loop = useCallback(() => {
    rafRef.current = requestAnimationFrame(loop);
    const s = stateRef.current;
    if (!s) return;

    // Paddle movement
    const spd = 6;
    if ((s.keys['ArrowLeft']  || s.keys['a']) && s.pad.x > 0)           s.pad.x -= spd;
    if ((s.keys['ArrowRight'] || s.keys['d']) && s.pad.x + PAD_W < W)   s.pad.x += spd;

    // Ball move
    s.ball.x += s.ball.vx;
    s.ball.y += s.ball.vy;

    // Wall bounce
    if (s.ball.x - BALL_R < 0)   { s.ball.x = BALL_R;     s.ball.vx *= -1; }
    if (s.ball.x + BALL_R > W)   { s.ball.x = W - BALL_R; s.ball.vx *= -1; }
    if (s.ball.y - BALL_R < 0)   { s.ball.y = BALL_R;     s.ball.vy *= -1; }

    // Paddle hit
    if (
      s.ball.y + BALL_R >= s.pad.y &&
      s.ball.y - BALL_R < s.pad.y + PAD_H &&
      s.ball.x > s.pad.x && s.ball.x < s.pad.x + PAD_W
    ) {
      const rel  = (s.ball.x - (s.pad.x + PAD_W / 2)) / (PAD_W / 2);
      const spd  = Math.sqrt(s.ball.vx ** 2 + s.ball.vy ** 2);
      s.ball.vx  = rel * spd * 1.15;
      s.ball.vy  = -Math.abs(s.ball.vy);
      s.ball.y   = s.pad.y - BALL_R - 1;
    }

    // Ball lost
    if (s.ball.y - BALL_R > H) {
      s.lives--;
      setLives(s.lives);
      if (s.lives <= 0) { gameOver(s.score, s.level); return; }
      s.ball = { x: W/2, y: H - 80, vx: (3 + s.level*0.4) * (Math.random()>0.5?1:-1), vy: -(3.5 + s.level*0.4) };
    }

    // Brick collision
    for (const b of s.bricks) {
      if (!b.alive) continue;
      if (s.ball.x + BALL_R > b.x && s.ball.x - BALL_R < b.x + BRICK_W &&
          s.ball.y + BALL_R > b.y && s.ball.y - BALL_R < b.y + BRICK_H) {
        b.alive = false;
        s.ball.vy *= -1;
        s.score += b.pts;
        setScore(s.score);
        break;
      }
    }

    // Next level
    if (s.bricks.every(b => !b.alive)) {
      const nl = s.level + 1;
      s.level  = nl;
      s.bricks = makeBricks(nl);
      s.ball   = { x: W/2, y: H-80, vx: (2.8+nl*0.4)*(Math.random()>0.5?1:-1), vy: -(3.2+nl*0.4) };
      setLevel(nl);
    }

    draw();
  }, [draw, gameOver]);

  const start = () => {
    stateRef.current = initState(1);
    setScore(0); setLives(3); setLevel(1);
    setStatus('playing');
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    const dn = e => { if (stateRef.current) stateRef.current.keys[e.key] = true; };
    const up = e => { if (stateRef.current) stateRef.current.keys[e.key] = false; };
    window.addEventListener('keydown', dn);
    window.addEventListener('keyup',   up);
    return () => {
      window.removeEventListener('keydown', dn);
      window.removeEventListener('keyup',   up);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onMouseMove = e => {
    if (!stateRef.current || status !== 'playing') return;
    const rect   = canvasRef.current?.getBoundingClientRect();
    const scaleX = W / rect.width;
    stateRef.current.pad.x = Math.max(0, Math.min(W - PAD_W, (e.clientX - rect.left) * scaleX - PAD_W / 2));
  };

  const onTouchMove = e => {
    if (!stateRef.current || status !== 'playing') return;
    const rect   = canvasRef.current?.getBoundingClientRect();
    const scaleX = W / rect.width;
    stateRef.current.pad.x = Math.max(0, Math.min(W - PAD_W, (e.touches[0].clientX - rect.left) * scaleX - PAD_W / 2));
  };

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h2 className="font-game mb-0" style={{ color: '#f59e0b', fontSize: '1.15rem', letterSpacing: 2 }}>
          🧱 BREAKOUT
        </h2>
        <div className="d-flex gap-4">
          {[['SCORE', score, '#f59e0b'], ['NIVEL', level, '#06b6d4'], ['VIDAS', lives, '#ef4444']].map(([l, v, c]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--muted)', fontFamily: 'Orbitron, monospace' }}>{l}</div>
              <div className="font-game" style={{ color: c, fontSize: '1rem' }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="game-container scanlines"
        style={{ width: W, maxWidth: '100%', margin: '0 auto' }}>
        <canvas
          ref={canvasRef} width={W} height={H}
          style={{ display: 'block', maxWidth: '100%', cursor: 'none' }}
          onMouseMove={onMouseMove}
          onTouchMove={onTouchMove}
        />
        {status !== 'playing' && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 5, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}>
            {status === 'over' && (
              <>
                <div className="font-game mb-2" style={{ color: 'var(--danger)', fontSize: '1.6rem', letterSpacing: 2 }}>GAME OVER</div>
                <div style={{ color: 'var(--muted)', marginBottom: 20, fontSize: '0.9rem' }}>
                  Score: <span style={{ color: '#f59e0b', fontFamily: 'Orbitron, monospace' }}>{score}</span>
                </div>
              </>
            )}
            {status === 'idle' && (
              <div style={{ color: 'var(--muted)', marginBottom: 20, textAlign: 'center', fontSize: '0.83rem', lineHeight: 1.9 }}>
                Mueve el <strong style={{ color: '#f59e0b' }}>ratón</strong> o usa <strong style={{ color: '#f59e0b' }}>←→</strong><br />
                para controlar la paleta
              </div>
            )}
            <button className="btn-neon" onClick={start} style={{ background: '#f59e0b', color: '#000' }}>
              {status === 'over' ? '↺ REINTENTAR' : '▶ JUGAR'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
