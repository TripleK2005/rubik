/**
 * App.jsx – Root component
 * Layout: Header | [3D Viewer] [Right Panel]
 *
 * Modes:
 *   'free'     → ScrambleBar + ControlPanel (Phase 1 behavior)
 *   'tutorial' → TutorialPanel (Phase 2 – 6-step guide)
 *
 * State flow:
 *  state54 (mảng logic) ← moveLogic (pure)
 *  RubikViewer (3D)     ← rotateFace(move, newState54)  [animation]
 */

import { useRef, useState, useCallback } from 'react';
import RubikViewer from './components/RubikViewer.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import ScrambleBar from './components/ScrambleBar.jsx';
import TutorialPanel from './components/TutorialPanel.jsx';
import {
  applyMoveToState,
  generateScramble,
  isSolved,
} from './rubik/moveLogic.js';
import { solvedState } from './rubik/coordinateMapper.js';

export default function App() {
  const viewerRef = useRef(null);
  const state54Ref = useRef(solvedState());
  const [animating, setAnimating] = useState(false);
  const [solved, setSolved] = useState(true);
  const [lastScramble, setLastScramble] = useState([]);
  const [mode, setMode] = useState('tutorial'); // 'free' | 'tutorial'
  const moveQueueRef = useRef([]);
  const processingRef = useRef(false);
  // FIX: lưu callback ở ref — tránh bị mất khi queue đang chạy
  const onQueueDoneRef = useRef(null);

  const [faceMap, setFaceMap] = useState(null);
  const handleCameraChange = useCallback((map) => setFaceMap(map), []);

  // ── Queue animation (FIFO) ────────────────────────────────────────────────
  const processQueue = useCallback(() => {
    if (processingRef.current || moveQueueRef.current.length === 0) {
      if (moveQueueRef.current.length === 0) {
        setAnimating(false);
        processingRef.current = false;
        setSolved(isSolved(state54Ref.current));
        // Gọi và clear callback
        const cb = onQueueDoneRef.current;
        onQueueDoneRef.current = null;
        cb?.();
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

  const enqueueMove = useCallback((move) => {
    const newState = applyMoveToState(state54Ref.current, move);
    state54Ref.current = newState;
    moveQueueRef.current.push({ move, newState });
    processQueue();
  }, [processQueue]);

  // ── Free Play handlers ────────────────────────────────────────────────────
  const handleMove = useCallback((move) => enqueueMove(move), [enqueueMove]);

  const handleScramble = useCallback(() => {
    const moves = generateScramble(20);
    setLastScramble(moves);
    setSolved(false);
    moves.forEach(move => enqueueMove(move));
  }, [enqueueMove]);

  const handleReset = useCallback(() => {
    moveQueueRef.current = [];
    processingRef.current = false;
    onQueueDoneRef.current = null;
    setAnimating(false);
    const fresh = solvedState();
    state54Ref.current = fresh;
    viewerRef.current?.resetColors(fresh);
    setSolved(true);
    setLastScramble([]);
  }, []);

  // ── Tutorial / AlgoPlayer: Play sequence với callback đảm bảo ───────────
  const handlePlayAlgorithm = useCallback((moves, onComplete) => {
    if (animating) return;
    // Set callback vào ref TRƯỚC KHI enqueue để đảm bảo không bị mất
    onQueueDoneRef.current = onComplete ?? null;

    // Use current camera map so that algorithms are relative to current view
    const fallbackMap = { R: 'R', L: 'L', U: 'U', D: 'D', F: 'F', B: 'B' };
    const currentMap = faceMap || fallbackMap;

    moves.forEach(relMove => {
      const base = relMove.replace("'", '').replace('2', '');
      const modifier = relMove.replace(base, '');
      const absBase = currentMap[base] || base;
      enqueueMove(absBase + modifier);
    });
  }, [animating, enqueueMove, faceMap]);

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
        <p className="header-sub">Interactive 3D Rubik&apos;s Cube Tutor</p>
      </header>

      {/* Main */}
      <main className="app-main">
        {/* 3D Canvas */}
        <section className="viewer-section" aria-label="3D Rubik Cube">
          <RubikViewer ref={viewerRef} onCameraChange={handleCameraChange} />
          {/* Flip Cube Button */}
          <button 
            className="flip-cube-btn"
            onClick={() => viewerRef.current?.flipCube()}
            title="Lật ngược khối Rubik 180 độ"
          >
            <span style={{ fontSize: '16px' }}>🔄</span> Lật khối 180°
          </button>
        </section>

        {/* Right panel */}
        <aside className="right-panel">

          {/* Mode Toggle */}
          <div className="mode-toggle" role="tablist" aria-label="Chọn chế độ">
            <button
              id="btn-mode-free"
              className={`mode-btn ${mode === 'free' ? 'active' : ''}`}
              onClick={() => setMode('free')}
              role="tab"
              aria-selected={mode === 'free'}
            >
              🕹 Free Play
            </button>
            <button
              id="btn-mode-tutorial"
              className={`mode-btn ${mode === 'tutorial' ? 'active' : ''}`}
              onClick={() => setMode('tutorial')}
              role="tab"
              aria-selected={mode === 'tutorial'}
            >
              📖 Tutorial
            </button>
          </div>

          {/* Free Play mode */}
          {mode === 'free' && (
            <>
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
                faceMap={faceMap}
              />
            </>
          )}

          {/* Tutorial mode */}
          {mode === 'tutorial' && (
            <TutorialPanel
              onPlayAlgorithm={handlePlayAlgorithm}
              onReset={handleReset}
              disabled={animating}
              state54={state54Ref.current}
            />
          )}
        </aside>
      </main>
    </div>
  );
}
