import { useState, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const CONFIGS = {
  easy:   { rows: 8,  cols: 8,  mines: 10 },
  medium: { rows: 14, cols: 18, mines: 40 },
  hard:   { rows: 20, cols: 24, mines: 99 },
};

const NUM_COLORS = ['','#3b82f6','#22c55e','#ef4444','#7c3aed','#dc2626','#06b6d4','#fff','#94a3b8'];

const buildBoard = (rows, cols, mines, fr, fc) => {
  const cells = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({ r, c, mine: false, revealed: false, flagged: false, count: 0 }))
  );
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (!cells[r][c].mine && !(Math.abs(r - fr) <= 1 && Math.abs(c - fc) <= 1)) {
      cells[r][c].mine = true;
      placed++;
    }
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (!cells[r][c].mine) {
        let cnt = 0;
        for (let dr = -1; dr <= 1; dr++)
          for (let dc = -1; dc <= 1; dc++)
            if (cells[r + dr]?.[c + dc]?.mine) cnt++;
        cells[r][c].count = cnt;
      }
  return cells;
};

// Iterative BFS flood-fill — no recursion stack overflow on big boards
const floodReveal = (board, startR, startC) => {
  const queue = [[startR, startC]];
  const visited = new Set();
  while (queue.length > 0) {
    const [r, c] = queue.shift();
    const key = r + ',' + c;
    if (visited.has(key)) continue;
    const cell = board[r]?.[c];
    if (!cell || cell.revealed || cell.flagged || cell.mine) continue;
    visited.add(key);
    cell.revealed = true;
    // Only spread when the cell has no adjacent mines
    if (cell.count === 0) {
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          if ((dr !== 0 || dc !== 0) && board[r + dr]?.[c + dc] && !board[r + dr][c + dc].revealed)
            queue.push([r + dr, c + dc]);
    }
  }
};

export default function Minesweeper() {
  const { user }    = useAuth();
  const [diff, setDiff]     = useState('easy');
  const [board, setBoard]   = useState(null);
  const [status, setStatus] = useState('idle');
  const [flags, setFlags]   = useState(0);
  const [time,  setTime]    = useState(0);
  const startTime = useRef(null);
  const timerRef  = useRef(null);

  const cfg = CONFIGS[diff];

  const startTimer = () => {
    clearInterval(timerRef.current);
    setTime(0);
    startTime.current = Date.now();
    timerRef.current = setInterval(
      () => setTime(Math.floor((Date.now() - startTime.current) / 1000)),
      1000
    );
  };

  const stopTimer = () => clearInterval(timerRef.current);

  const reset = (newDiff = diff) => {
    stopTimer();
    setBoard(null);
    setStatus('idle');
    setFlags(0);
    setTime(0);
    if (newDiff !== diff) setDiff(newDiff);
  };

  const handleClick = useCallback((r, c, rightClick = false) => {
    if (status === 'won' || status === 'lost') return;

    // ── First click: build board then flood-reveal immediately ──
    if (!board) {
      if (rightClick) return;
      const newBoard = buildBoard(cfg.rows, cfg.cols, cfg.mines, r, c);
      floodReveal(newBoard, r, c);
      setBoard(newBoard);
      setStatus('playing');
      startTimer();
      return;
    }

    // ── Right click: toggle flag ──
    if (rightClick) {
      const cell = board[r]?.[c];
      if (!cell || cell.revealed) return;
      const copy = board.map(row => row.map(c => ({ ...c })));
      copy[r][c].flagged = !copy[r][c].flagged;
      setFlags(f => f + (copy[r][c].flagged ? 1 : -1));
      setBoard(copy);
      return;
    }

    // ── Left click on existing board ──
    const cell = board[r]?.[c];
    if (!cell || cell.flagged || cell.revealed) return;

    // Deep copy so React detects the change
    const copy = board.map(row => row.map(c => ({ ...c })));

    if (copy[r][c].mine) {
      copy.forEach(row => row.forEach(c => { if (c.mine) c.revealed = true; }));
      setBoard(copy);
      setStatus('lost');
      stopTimer();
      if (user)
        api.post('/scores', { game: 'minesweeper', score: 0, metadata: { difficulty: diff } }).catch(() => {});
      return;
    }

    // Flood-fill from the clicked cell
    floodReveal(copy, r, c);
    setBoard(copy);

    // Check win
    const unrevealed = copy.flat().filter(c => !c.revealed && !c.mine).length;
    if (unrevealed === 0) {
      setStatus('won');
      stopTimer();
      const elapsed = Math.floor((Date.now() - startTime.current) / 1000);
      const pts = Math.max(0, 1000 * cfg.mines - elapsed * 8);
      if (user) {
        api
          .post('/scores', { game: 'minesweeper', score: pts, duration: elapsed, metadata: { difficulty: diff } })
          .then(() => toast.success(`¡Ganaste! Score: ${pts} pts`))
          .catch(() => {});
      }
    }
  }, [status, board, cfg, diff, user]);

  const CELL_PX = diff === 'hard' ? 20 : diff === 'medium' ? 24 : 30;

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h2 className="font-game mb-0" style={{ color: '#ef4444', fontSize: '1.15rem', letterSpacing: 2 }}>
          💣 BUSCAMINAS
        </h2>
        <div className="d-flex gap-3 align-items-center flex-wrap">
          <div className="d-flex gap-1">
            {Object.keys(CONFIGS).map(d => (
              <button key={d}
                onClick={() => reset(d)}
                style={{
                  padding: '4px 10px', borderRadius: 6,
                  border: `1px solid ${diff === d ? '#ef4444' : 'var(--border2)'}`,
                  background: diff === d ? 'rgba(239,68,68,0.15)' : 'transparent',
                  color: diff === d ? '#ef4444' : 'var(--muted)',
                  fontSize: '0.7rem', fontFamily: 'Orbitron, monospace', cursor: 'pointer',
                }}>
                {d.toUpperCase()}
              </button>
            ))}
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--muted)', fontFamily: 'Orbitron, monospace' }}>🚩</div>
            <div className="font-game" style={{ color: '#ef4444', fontSize: '0.95rem' }}>{cfg.mines - flags}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--muted)', fontFamily: 'Orbitron, monospace' }}>⏱</div>
            <div className="font-game" style={{ color: 'var(--neon3)', fontSize: '0.95rem' }}>{time}s</div>
          </div>
        </div>
      </div>

      {(status === 'won' || status === 'lost') && (
        <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
          <span className="font-game"
            style={{ color: status === 'won' ? 'var(--neon)' : 'var(--danger)', fontSize: '1.1rem', letterSpacing: 2 }}>
            {status === 'won' ? '🎉 ¡GANASTE!' : '💥 ¡BOOM!'}
          </span>
          <button className="btn-neon" onClick={() => reset()} style={{ fontSize: '0.75rem', padding: '6px 16px' }}>
            ↺ REINTENTAR
          </button>
        </div>
      )}

      {status === 'idle' && !board && (
        <div className="mb-3" style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
          Haz clic en cualquier casilla para empezar · Clic derecho = 🚩 bandera
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <div style={{
          display: 'inline-block',
          border: '1px solid var(--border)',
          borderRadius: 8,
          overflow: 'hidden',
          background: 'var(--bg2)',
        }}>
          {(board || Array.from({ length: cfg.rows }, () => Array(cfg.cols).fill(null))).map((row, r) => (
            <div key={r} style={{ display: 'flex' }}>
              {row.map((cell, c) => {
                const isRevealed = cell?.revealed;
                const isMine     = cell?.mine;
                const count      = cell?.count || 0;
                const isFlagged  = cell?.flagged;
                const isEmpty    = isRevealed && !isMine && count === 0;

                return (
                  <div
                    key={c}
                    onClick={() => handleClick(r, c)}
                    onContextMenu={e => { e.preventDefault(); handleClick(r, c, true); }}
                    style={{
                      width:   CELL_PX,
                      height:  CELL_PX,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: CELL_PX * 0.48,
                      fontFamily: 'Orbitron, monospace',
                      fontWeight: 700,
                      cursor: isRevealed && !isMine ? 'default' : 'pointer',
                      userSelect: 'none',
                      border: '1px solid rgba(255,255,255,0.05)',
                      background: isRevealed
                        ? (isMine ? 'rgba(239,68,68,0.3)' : isEmpty ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.04)')
                        : 'var(--bg3)',
                      color: isRevealed ? NUM_COLORS[count] : 'var(--text)',
                      transition: 'background .06s',
                      boxShadow: isFlagged && !isRevealed ? 'inset 0 0 0 1px rgba(239,68,68,0.5)' : 'none',
                    }}>
                    {isFlagged && !isRevealed ? '🚩'
                      : isRevealed && isMine   ? '💣'
                      : isRevealed && count > 0 ? count
                      : ''}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
