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

import { useRef, useState, useCallback, useEffect } from 'react';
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
import { findStepTargets } from './rubik/targetFinder.js';

export default function App() {
  const viewerRef = useRef(null);
  const state54Ref = useRef(solvedState());
  const [animating, setAnimating] = useState(false);
  const [solved, setSolved] = useState(true);
  const [lastScramble, setLastScramble] = useState([]);
  const [mode, setMode] = useState('tutorial'); // 'free' | 'tutorial'
  const [speed, setSpeed] = useState(1.0); // Animation speed factor
  const moveQueueRef = useRef([]);
  const processingRef = useRef(false);
  const queueIdRef = useRef(0); // Dùng để xác thực (invalidate) callback rác sau khi reset
  // FIX: lưu callback ở ref — tránh bị mất khi queue đang chạy
  const onQueueDoneRef = useRef(null);
  // Track tutorial step để refresh highlight sau mỗi move
  const activeStepRef = useRef(0);
  // Mirror mode vào ref để dùng trong processQueue callback (tránh stale closure)
  const modeRef = useRef('tutorial');
  modeRef.current = mode;

  const [faceMap, setFaceMap] = useState(null);
  const handleCameraChange = useCallback((map) => setFaceMap(map), []);

  // ── Queue animation (FIFO) ────────────────────────────────────────────────
  const processQueue = useCallback((expectedQueueId) => {
    if (expectedQueueId !== queueIdRef.current) return; // Bỏ qua nếu đây là callback của queue cũ (đã bị Reset)

    // Quan trọng: nếu đang chạy 1 move thì không được đụng cờ processing,
    // tránh trường hợp scramble enqueue liên tục làm mở khóa sai và chạy chồng animation.
    if (processingRef.current) {
      return;
    }

    if (moveQueueRef.current.length === 0) {
      setSolved(isSolved(state54Ref.current));
      if (onQueueDoneRef.current) {
        setAnimating(false);
        const cb = onQueueDoneRef.current;
        onQueueDoneRef.current = null;
        setTimeout(() => cb(), 0);
      } else {
        setAnimating(false);
      }
      // Refresh highlight sau khi queue hết — state54 đã cập nhật đầy đủ
      if (modeRef.current === 'tutorial' && viewerRef.current) {
        if (isSolved(state54Ref.current)) {
          viewerRef.current.clearHighlight();
        } else {
          const targets = findStepTargets(activeStepRef.current, state54Ref.current);
          viewerRef.current.highlightCubies(targets);
        }
      }
      return;
    }

    setAnimating(true);
    processingRef.current = true;

    const { move, newState } = moveQueueRef.current.shift();
    const currentQueueId = queueIdRef.current;
    viewerRef.current?.rotateFace(move, newState, speed, () => {
      if (currentQueueId === queueIdRef.current) {
        processingRef.current = false;
        processQueue(currentQueueId);
      }
    });
  }, [speed]);

  const enqueueMove = useCallback((move) => {
    const newState = applyMoveToState(state54Ref.current, move);
    state54Ref.current = newState;
    moveQueueRef.current.push({ move, newState });
    processQueue(queueIdRef.current);
  }, [processQueue]);

  // ── Free Play handlers ────────────────────────────────────────────────────
  const handleMove = useCallback((move) => enqueueMove(move), [enqueueMove]);

  const handleScramble = useCallback(() => {
    setSpeed(1.0); // Reset tốc độ về chuẩn như Phase 2 (chậm rãi, không lỗi visual)
    viewerRef.current?.clearHighlight();
    const moves = generateScramble(20);
    setLastScramble(moves);
    setSolved(false);
    moves.forEach(move => enqueueMove(move));
  }, [enqueueMove, setSpeed]);

  const handleReset = useCallback(() => {
    queueIdRef.current += 1; // Invalidate mọi animation đang chạy (nếu có)
    moveQueueRef.current = [];
    processingRef.current = false;
    onQueueDoneRef.current = null;
    setAnimating(false);
    const fresh = solvedState();
    state54Ref.current = fresh;
    viewerRef.current?.resetGeometry(fresh); // FIX: Cần rebuild lại hoàn toàn 3D Grid nếu đang kẹt animation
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

  // Hook up Highlighting
  const handleActiveStepChange = useCallback((stepIdx) => {
    activeStepRef.current = stepIdx; // Track bước hiện tại để refresh sau move
    if (!viewerRef.current || !state54Ref.current) return;

    if (isSolved(state54Ref.current)) {
      viewerRef.current.clearHighlight();
      return;
    }

    if (mode === 'tutorial') {
      const targets = findStepTargets(stepIdx, state54Ref.current);
      viewerRef.current.highlightCubies(targets);
    } else {
      viewerRef.current.clearHighlight();
    }
  }, [mode]);

  // Call handleActiveStepChange whenever state54 updates to keep highlight synced
  useEffect(() => {
    // We can't know the stepIdx easily here without storing it in state, 
    // so we let the TutorialPanel trigger it via onActiveStepChange.
  }, []);

  useEffect(() => {
    if (mode === 'free') {
      viewerRef.current?.clearHighlight();
    }
  }, [mode]);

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
              onActiveStepChange={handleActiveStepChange}
              speed={speed}
              onSpeedChange={setSpeed}
            />
          )}
        </aside>
      </main>
    </div>
  );
}
