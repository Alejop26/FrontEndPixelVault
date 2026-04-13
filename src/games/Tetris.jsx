import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const COLS = 10, ROWS = 20, CELL = 28;
const W = COLS * CELL, H = ROWS * CELL;

const PIECES = [
  { shape: [[1,1,1,1]],           color: '#06b6d4' }, // I
  { shape: [[1,1],[1,1]],         color: '#f59e0b' }, // O
  { shape: [[0,1,0],[1,1,1]],     color: '#7c3aed' }, // T
  { shape: [[1,0],[1,0],[1,1]],   color: '#2563eb' }, // L
  { shape: [[0,1],[0,1],[1,1]],   color: '#f97316' }, // J
  { shape: [[0,1,1],[1,1,0]],     color: '#00ff88' }, // S
  { shape: [[1,1,0],[0,1,1]],     color: '#ef4444' }, // Z
];

const emptyBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));
const rotate     = m  => m[0].map((_, i) => m.map(r => r[i]).reverse());
const randPiece  = () => {
  const p = PIECES[Math.floor(Math.random() * PIECES.length)];
  return { shape: p.shape, color: p.color, x: Math.floor(COLS / 2) - Math.floor(p.shape[0].length / 2), y: 0 };
};

const valid = (board, piece, ox = 0, oy = 0, shape = piece.shape) => {
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++)
      if (shape[r][c]) {
        const nx = piece.x + c + ox, ny = piece.y + r + oy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return false;
        if (ny >= 0 && board[ny][nx]) return false;
      }
  return true;
};

export default function Tetris() {
  const canvasRef = useRef(null);
  const stateRef  = useRef(null);
  const rafRef    = useRef(null);
  const { user }  = useAuth();
  const [status, setStatus] = useState('idle');
  const [score,  setScore]  = useState(0);
  const [lines,  setLines]  = useState(0);
  const [level,  setLevel]  = useState(1);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !stateRef.current) return;
    const ctx = canvas.getContext('2d');
    const { board, current } = stateRef.current;

    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x*CELL,0); ctx.lineTo(x*CELL,H); ctx.stroke(); }
    for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0,y*CELL); ctx.lineTo(W,y*CELL); ctx.stroke(); }

    const drawCell = (x, y, color, alpha = 1) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(x*CELL+1, y*CELL+1, CELL-2, CELL-2);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(x*CELL+1, y*CELL+1, CELL-2, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(x*CELL+1, y*CELL+CELL-5, CELL-2, 4);
      ctx.globalAlpha = 1;
    };

    // Ghost
    let gy = 0;
    while (valid(board, current, 0, gy + 1)) gy++;
    current.shape.forEach((row, r) =>
      row.forEach((v, c) => { if (v) drawCell(current.x+c, current.y+r+gy, current.color, 0.18); })
    );

    // Board
    board.forEach((row, r) => row.forEach((cell, c) => { if (cell) drawCell(c, r, cell); }));

    // Current piece
    current.shape.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v) {
          drawCell(current.x+c, current.y+r, current.color);
          ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(current.x*CELL+c*CELL+1.5, current.y*CELL+r*CELL+1.5, CELL-3, CELL-3);
        }
      })
    );
  }, []);

  const gameOver = useCallback(async () => {
    cancelAnimationFrame(rafRef.current);
    setStatus('over');
    const s = stateRef.current;
    if (user && s?.score > 0) {
      try {
        await api.post('/scores', { game: 'tetris', score: s.score, level: s.level, metadata: { lines: s.lines } });
        toast.success(`Score: ${s.score} pts guardado`);
      } catch { toast.error('No se pudo guardar'); }
    }
  }, [user]);

  const lockPiece = useCallback(() => {
    const s = stateRef.current;
    const { board, current } = s;
    current.shape.forEach((row, r) =>
      row.forEach((v, c) => { if (v && current.y+r >= 0) board[current.y+r][current.x+c] = current.color; })
    );

    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every(c => c)) {
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(null));
        cleared++; r++;
      }
    }

    const pts = [0,100,300,500,800][cleared] * s.level;
    s.score += pts;
    s.lines += cleared;
    s.level  = Math.floor(s.lines / 10) + 1;
    s.speed  = Math.max(80, 800 - (s.level - 1) * 70);

    setScore(s.score);
    setLines(s.lines);
    setLevel(s.level);

    s.current = s.next;
    s.next    = randPiece();
    if (!valid(board, s.current)) gameOver();
  }, [gameOver]);

  const loop = useCallback((ts) => {
    rafRef.current = requestAnimationFrame(loop);
    const s = stateRef.current;
    if (!s) return;
    draw();
    if (ts - s.lastTime < s.speed) return;
    s.lastTime = ts;
    if (valid(s.board, s.current, 0, 1)) s.current.y++;
    else lockPiece();
  }, [draw, lockPiece]);

  const start = () => {
    stateRef.current = { board: emptyBoard(), current: randPiece(), next: randPiece(), score: 0, lines: 0, level: 1, speed: 800, lastTime: 0 };
    setScore(0); setLines(0); setLevel(1);
    setStatus('playing');
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    const onKey = e => {
      const s = stateRef.current;
      if (!s) return;
      const { board, current } = s;
      if (e.key === 'ArrowLeft'  && valid(board, current, -1))    { current.x--; e.preventDefault(); }
      if (e.key === 'ArrowRight' && valid(board, current,  1))    { current.x++; e.preventDefault(); }
      if (e.key === 'ArrowDown') { if (valid(board, current, 0,1)) current.y++; e.preventDefault(); }
      if (e.key === 'ArrowUp' || e.key === 'z' || e.key === 'Z') {
        const rot = rotate(current.shape);
        if (valid(board, { ...current, shape: rot })) current.shape = rot;
        e.preventDefault();
      }
      if (e.key === ' ') {
        while (valid(board, current, 0, 1)) current.y++;
        lockPiece();
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); cancelAnimationFrame(rafRef.current); };
  }, [lockPiece]);

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h2 className="font-game mb-0" style={{ color: '#06b6d4', fontSize: '1.15rem', letterSpacing: 2 }}>
          🟦 TETRIS
        </h2>
        <div className="d-flex gap-4">
          {[['SCORE', score, '#06b6d4'], ['LÍNEAS', lines, '#7c3aed'], ['NIVEL', level, '#f59e0b']].map(([l, v, c]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--muted)', fontFamily: 'Orbitron, monospace' }}>{l}</div>
              <div className="font-game" style={{ color: c, fontSize: '1rem' }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="game-container scanlines" style={{ width: W }}>
          <canvas ref={canvasRef} width={W} height={H} style={{ display: 'block', maxWidth: '100%' }} />
          {status !== 'playing' && (
            <div style={{ position: 'absolute', inset: 0, zIndex: 5, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(4px)' }}>
              {status === 'over' && (
                <>
                  <div className="font-game mb-2" style={{ color: 'var(--danger)', fontSize: '1.6rem', letterSpacing: 2 }}>GAME OVER</div>
                  <div style={{ color: 'var(--muted)', marginBottom: 20, fontSize: '0.9rem' }}>
                    Score: <span style={{ color: '#06b6d4', fontFamily: 'Orbitron, monospace' }}>{score}</span>
                  </div>
                </>
              )}
              {status === 'idle' && (
                <div style={{ color: 'var(--muted)', marginBottom: 20, textAlign: 'center', fontSize: '0.83rem', lineHeight: 1.9 }}>
                  <strong style={{ color: '#06b6d4' }}>←→</strong> Mover &nbsp;
                  <strong style={{ color: '#06b6d4' }}>↑/Z</strong> Rotar<br />
                  <strong style={{ color: '#06b6d4' }}>↓</strong> Bajar &nbsp;
                  <strong style={{ color: '#06b6d4' }}>Espacio</strong> Drop
                </div>
              )}
              <button className="btn-neon" onClick={start} style={{ background: '#06b6d4', color: '#000' }}>
                {status === 'over' ? '↺ REINTENTAR' : '▶ JUGAR'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
