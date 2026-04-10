/**
 * App.jsx – Root component
 * Layout: Header | [3D Viewer] [Right Panel: ControlPanel + ScrambleBar]
 *
 * State flow:
 *  state54 (mảng logic) ← moveLogic (pure)
 *  RubikViewer (3D)     ← rotateFace(move, newState54)  [animation]
 *
 * Scramble: cập nhật state54 ngay lập tức → queue animation từng move
 */

import { useRef, useState, useCallback } from 'react';
import RubikViewer from './components/RubikViewer.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import ScrambleBar from './components/ScrambleBar.jsx';
import {
  applyMoveToState,
  generateScramble,
  isSolved,
} from './rubik/moveLogic.js';
import { solvedState } from './rubik/coordinateMapper.js';

export default function App() {
  const viewerRef = useRef(null);
  const state54Ref = useRef(solvedState()); // nguồn sự thật mảng 54
  const [animating, setAnimating] = useState(false);
  const [solved, setSolved] = useState(true);
  const [lastScramble, setLastScramble] = useState([]);
  const moveQueueRef = useRef([]); // queue animation
  const processingRef = useRef(false);

  // ── Xử lý queue animation (FIFO) ─────────────────────────────────────────
  const processQueue = useCallback(() => {
    if (processingRef.current || moveQueueRef.current.length === 0) {
      if (moveQueueRef.current.length === 0) {
        setAnimating(false);
        processingRef.current = false;
        setSolved(isSolved(state54Ref.current));
      }
      return;
    }

    processingRef.current = true;
    setAnimating(true);

    const { move, newState } = moveQueueRef.current.shift();

    viewerRef.current?.rotateFace(move, newState, () => {
      processingRef.current = false;
      processQueue();
    });
  }, []);

  // ── Thêm move vào queue ───────────────────────────────────────────────────
  const enqueueMove = useCallback((move) => {
    const currentState = state54Ref.current;
    const newState = applyMoveToState(currentState, move);
    state54Ref.current = newState;          // cập nhật state ngay lập tức
    moveQueueRef.current.push({ move, newState });
    processQueue();
  }, [processQueue]);

  // ── Handler: nút move đơn lẻ ─────────────────────────────────────────────
  const handleMove = useCallback((move) => {
    enqueueMove(move);
  }, [enqueueMove]);

  // ── Handler: Scramble ─────────────────────────────────────────────────────
  const handleScramble = useCallback(() => {
    const moves = generateScramble(20);
    setLastScramble(moves);
    setSolved(false);
    moves.forEach(move => enqueueMove(move));
  }, [enqueueMove]);

  // ── Handler: Reset ────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    moveQueueRef.current = [];
    processingRef.current = false;
    setAnimating(false);

    const fresh = solvedState();
    state54Ref.current = fresh;
    viewerRef.current?.resetColors(fresh);
    setSolved(true);
    setLastScramble([]);
  }, []);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="logo">
          <span className="logo-cube">⬛</span>
          <span className="logo-text">
            Rubik<span className="logo-accent">3D</span>
          </span>
        </div>
        <p className="header-sub">Interactive 3D Rubik&apos;s Cube Visualizer</p>
      </header>

      {/* Main */}
      <main className="app-main">
        {/* 3D Canvas */}
        <section className="viewer-section" aria-label="3D Rubik Cube">
          <RubikViewer ref={viewerRef} />
        </section>

        {/* Right panel */}
        <aside className="right-panel">
          <ScrambleBar
            onScramble={handleScramble}
            onReset={handleReset}
            lastScramble={lastScramble}
            isSolved={solved}
            disabled={animating}
          />
          <ControlPanel
            onMove={handleMove}
            disabled={animating}
          />
        </aside>
      </main>
    </div>
  );
}
