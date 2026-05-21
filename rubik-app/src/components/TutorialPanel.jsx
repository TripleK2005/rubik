/**
 * TutorialPanel.jsx – Tutorial Mode UI (Phase 2 complete)
 *
 * Tính năng:
 * 1. Step navigator (dots) với state detection hint
 * 2. Step card: title, subtitle, goal, description, tip
 * 3. Algorithm cards: move tokens, Chạy thử, Step-by-step, Copy
 * 4. Custom Notation Input: nhập bất kỳ công thức nào và play
 * 5. Reset button trong tutorial
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { TUTORIAL_STEPS } from '../rubik/algorithms.js';
import { parseAlgorithm, formatAlgorithm } from '../rubik/notationParser.js';
import { detectCompletedStep } from '../rubik/stateDetector.js';
import MiniCubeSVG from './MiniCubeSVG.jsx';

// ─── Step Dots ─────────────────────────────────────────────────────────────

function StepDots({ current, completedStep, onSelect }) {
  return (
    <div className="step-dots">
      {TUTORIAL_STEPS.map((step, i) => {
        const isDone = i < completedStep;
        const isActive = i === current;
        const isNext = i === completedStep && !isDone;
        return (
          <button
            key={step.id}
            className={`step-dot ${isActive ? 'active' : ''} ${isDone ? 'done' : ''} ${isNext ? 'next-hint' : ''}`}
            style={{ '--dot-color': step.color, '--dot-glow': step.glow }}
            onClick={() => onSelect(i)}
            title={`Bước ${step.phase}: ${step.title}${isDone ? ' ✓' : ''}`}
            aria-label={`Bước ${step.phase}${isDone ? ' (hoàn thành)' : ''}`}
          >
            {isDone ? <span className="step-dot-check">✓</span> : <span className="step-dot-num">{step.phase}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ─── Algorithm Card ────────────────────────────────────────────────────────

function AlgoCard({ algo, stepColor, stepGlow, onPlayAll, onStepForward, disabled, isPlaying }) {
  const moves = parseAlgorithm(algo.notation);
  const [currentMoveIdx, setCurrentMoveIdx] = useState(-1); // for step mode highlight

  const handleStepPlay = () => {
    const next = currentMoveIdx + 1;
    if (next >= moves.length) {
      setCurrentMoveIdx(-1);
      return;
    }
    setCurrentMoveIdx(next);
    onStepForward([moves[next]], () => {
      // step done, keep index
    });
  };

  const handlePlayAll = () => {
    setCurrentMoveIdx(-1);
    onPlayAll(moves);
  };

  return (
    <div className="algo-card" style={{ '--algo-color': stepColor, '--algo-glow': stepGlow }}>
      <div className="algo-header">
        <span className="algo-name">{algo.name}</span>
        <span className="algo-length">{moves.length} moves</span>
      </div>

      {algo.svgState && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          alignSelf: 'center',
          width: '72px',
          height: '72px',
          flexShrink: 0,
          background: 'rgba(0,0,0,0.35)',
          borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.08)',
          overflow: 'hidden',
          margin: '4px 0',
        }}>
          <MiniCubeSVG state={algo.svgState} size={64} />
        </div>
      )}

      {/* Notation tokens – highlight current step */}
      <div className="algo-notation">
        {moves.map((m, i) => (
          <span
            key={i}
            className={`algo-move-token ${i === currentMoveIdx ? 'token-active' : ''}`}
          >
            {m}
          </span>
        ))}
      </div>

      {algo.desc && <p className="algo-desc">{algo.desc}</p>}

      <div className="algo-actions">
        {/* Play All */}
        <button
          className={`algo-play-btn ${isPlaying ? 'playing' : ''}`}
          onClick={handlePlayAll}
          disabled={disabled}
          title="Chạy toàn bộ công thức"
        >
          {isPlaying
            ? <><span className="play-icon spin">⟳</span>Đang chạy…</>
            : <><span className="play-icon">▶</span>Chạy thử</>
          }
        </button>

        {/* Step Forward */}
        <button
          className="algo-step-btn"
          onClick={handleStepPlay}
          disabled={disabled}
          title={currentMoveIdx + 1 < moves.length ? `Move tiếp: ${moves[currentMoveIdx + 1]}` : 'Reset step'}
        >
          {currentMoveIdx + 1 < moves.length
            ? `›${moves[currentMoveIdx + 1] ?? ''}`
            : '↺'}
        </button>

        {/* Copy */}
        <button
          className="algo-copy-btn"
          onClick={() => navigator.clipboard?.writeText(formatAlgorithm(moves))}
          title="Copy công thức"
        >
          ⎘
        </button>
      </div>
    </div>
  );
}

// ─── Custom Notation Input ─────────────────────────────────────────────────

function NotationInput({ onPlay, onStep, disabled }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [parsedMoves, setParsedMoves] = useState([]);
  const [stepIdx, setStepIdx] = useState(-1);

  const handleChange = (e) => {
    const val = e.target.value;
    setInput(val);
    setError('');
    setStepIdx(-1);
    if (val.trim()) {
      const moves = parseAlgorithm(val);
      setParsedMoves(moves);
      if (moves.length === 0 && val.trim()) {
        setError('Không nhận diện được ký hiệu hợp lệ. VD: R U R\' U\'');
      }
    } else {
      setParsedMoves([]);
    }
  };

  const handlePlayAll = () => {
    if (!parsedMoves.length || disabled) return;
    setStepIdx(-1);
    onPlay(parsedMoves, () => { });
  };

  const handleStep = () => {
    if (!parsedMoves.length || disabled) return;
    const next = stepIdx + 1;
    if (next >= parsedMoves.length) {
      setStepIdx(-1);
      return;
    }
    setStepIdx(next);
    onStep([parsedMoves[next]], () => { });
  };

  const handleClear = () => {
    setInput('');
    setParsedMoves([]);
    setError('');
    setStepIdx(-1);
  };

  return (
    <div className="notation-input-panel">
      <p className="algo-list-title">Thử công thức tuỳ chỉnh</p>

      <div className="notation-input-row">
        <input
          id="custom-notation-input"
          type="text"
          className={`notation-input ${error ? 'input-error' : ''}`}
          value={input}
          onChange={handleChange}
          placeholder={`R U R' U' ...`}
          spellCheck={false}
          autoComplete="off"
          disabled={disabled}
        />
        {input && (
          <button className="notation-clear-btn" onClick={handleClear} title="Xoá">✕</button>
        )}
      </div>

      {error && <p className="notation-error">{error}</p>}

      {/* Preview tokens */}
      {parsedMoves.length > 0 && (
        <div className="notation-preview">
          {parsedMoves.map((m, i) => (
            <span
              key={i}
              className={`algo-move-token preview-token ${i === stepIdx ? 'token-active' : ''}`}
            >
              {m}
            </span>
          ))}
          <span className="preview-count">{parsedMoves.length} moves</span>
        </div>
      )}

      {parsedMoves.length > 0 && (
        <div className="algo-actions">
          <button
            className="algo-play-btn"
            style={{ '--algo-color': '#7788ff', '--algo-glow': '#aabbff' }}
            onClick={handlePlayAll}
            disabled={disabled || parsedMoves.length === 0}
          >
            <span className="play-icon">▶</span> Chạy tất cả
          </button>
          <button
            className="algo-step-btn"
            onClick={handleStep}
            disabled={disabled || parsedMoves.length === 0}
            title={stepIdx + 1 < parsedMoves.length ? `Move tiếp: ${parsedMoves[stepIdx + 1]}` : 'Reset'}
          >
            {stepIdx + 1 < parsedMoves.length ? `›${parsedMoves[stepIdx + 1] ?? ''}` : '↺'}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── State Hint Banner ─────────────────────────────────────────────────────

function StateHintBanner({ completedStep, onJumpToStep }) {
  if (completedStep === 0) return null;
  if (completedStep >= TUTORIAL_STEPS.length) {
    return (
      <div className="state-hint solved-hint">
        <span>✨</span>
        <span>Rubik đã được giải! Scramble để luyện tiếp.</span>
      </div>
    );
  }
  const nextStep = TUTORIAL_STEPS[completedStep];
  return (
    <div
      className="state-hint"
      style={{ '--hint-color': nextStep?.color, '--hint-glow': nextStep?.glow }}
      onClick={() => onJumpToStep(completedStep)}
      role="button"
      tabIndex={0}
      title={`Nhảy đến bước tiếp theo`}
    >
      <span>🎯</span>
      <span>
        Tiếp theo: <strong>Bước {completedStep + 1} – {nextStep?.title}</strong>
      </span>
      <span className="hint-arrow">→</span>
    </div>
  );
}

// ─── Main Tutorial Panel ───────────────────────────────────────────────────

export default function TutorialPanel({ onPlayAlgorithm, onReset, disabled, state54, onActiveStepChange, speed, onSpeedChange }) {
  const [activeStep, setActiveStep] = useState(0);
  const [playingAlgo, setPlayingAlgo] = useState(null);

  // State detection
  const completedStep = state54 ? detectCompletedStep(state54) : 0;

  // Auto-advance step
  useEffect(() => {
    if (completedStep > activeStep && completedStep < TUTORIAL_STEPS.length) {
      setActiveStep(completedStep);
    }
  }, [completedStep, activeStep]);

  useEffect(() => {
    onActiveStepChange?.(activeStep);
  }, [activeStep, onActiveStepChange]);

  const step = TUTORIAL_STEPS[activeStep];

  const handlePlayAll = useCallback((algoIndex, moves) => {
    if (disabled) return;
    setPlayingAlgo(algoIndex);
    onPlayAlgorithm?.(moves, () => setPlayingAlgo(null));
  }, [disabled, onPlayAlgorithm]);

  const handleStepForward = useCallback((moves, onDone) => {
    if (disabled) return;
    onPlayAlgorithm?.(moves, onDone);
  }, [disabled, onPlayAlgorithm]);

  const handlePrev = () => setActiveStep(i => Math.max(0, i - 1));
  const handleNext = () => setActiveStep(i => Math.min(TUTORIAL_STEPS.length - 1, i + 1));

  return (
    <div className="tutorial-panel">
      {/* Header */}
      <div className="tutorial-header">
        <span className="tutorial-label">Tutorial</span>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <button
            className="tut-reset-btn"
            onClick={onReset}
            disabled={disabled}
            title="Reset về solved state"
          >
            ↺ Reset
          </button>
          <span
            className="tutorial-step-badge"
            style={{
              background: step.color + '22',
              color: step.color,
              borderColor: step.color + '55',
            }}
          >
            Bước {step.phase}/{TUTORIAL_STEPS.length}
          </span>
        </div>
      </div>

      {/* Speed Slider & Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0, fontSize: '20px' }}>Học Giải Rubik 3x3</h2>
        <div className="speed-control" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: '#aaa' }}>Tốc độ:</span>
          <input
            type="range"
            min="0.5" max="2.0" step="0.5"
            value={speed || 1.0}
            onChange={(e) => onSpeedChange?.(parseFloat(e.target.value))}
            disabled={disabled}
          />
          <span style={{ fontSize: '12px', width: '24px' }}>x{speed || 1.0}</span>
        </div>
      </div>

      <StepDots current={activeStep} completedStep={completedStep} onSelect={setActiveStep} />      {/* State Hint Banner */}
      <StateHintBanner
        completedStep={completedStep}
        onJumpToStep={setActiveStep}
      />

      {/* Step Card */}
      <div
        className="step-card"
        style={{ '--step-color': step.color, '--step-glow': step.glow }}
      >
        <div className="step-title-row">
          <div>
            <h3 className="step-title" style={{ color: step.color }}>
              {step.title}
            </h3>
            <p className="step-subtitle">{step.subtitle}</p>
          </div>
          <span className="step-phase-num" style={{ color: step.color + 'aa' }}>
            {step.phase}
          </span>
        </div>

        <div className="step-goal">
          <span className="step-goal-icon">🎯</span>
          <p dangerouslySetInnerHTML={{ __html: step.goal }} />
        </div>

        <p className="step-description">{step.description}</p>

        <div className="step-tip">
          <p>{step.tip}</p>
        </div>

        {/* Algorithms */}
        <div className="algo-list">
          <p className="algo-list-title">Công thức</p>
          {step.algorithms.map((algo, i) => (
            <AlgoCard
              key={i}
              algo={algo}
              stepColor={step.color}
              stepGlow={step.glow}
              disabled={disabled || (playingAlgo !== null && playingAlgo !== i)}
              isPlaying={playingAlgo === i}
              onPlayAll={(moves) => handlePlayAll(i, moves)}
              onStepForward={handleStepForward}
            />
          ))}
        </div>

        {/* Custom Notation Input */}
        <NotationInput
          onPlay={onPlayAlgorithm}
          onStep={onPlayAlgorithm}
          disabled={disabled}
        />
      </div>

      {/* Navigation */}
      <div className="step-nav">
        <button
          className="step-nav-btn"
          onClick={handlePrev}
          disabled={activeStep === 0}
          id="btn-step-prev"
        >
          ← Trước
        </button>
        <span className="step-nav-info">{activeStep + 1} / {TUTORIAL_STEPS.length}</span>
        <button
          className="step-nav-btn"
          onClick={handleNext}
          disabled={activeStep === TUTORIAL_STEPS.length - 1}
          id="btn-step-next"
        >
          Tiếp →
        </button>
      </div>
    </div>
  );
}
