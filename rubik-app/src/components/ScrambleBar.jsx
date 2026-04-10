/**
 * ScrambleBar.jsx – Scramble / Reset / Notation info bar
 */
import { useState } from 'react';

export default function ScrambleBar({ onScramble, onReset, lastScramble, isSolved, disabled }) {
  const [showNotation, setShowNotation] = useState(false);

  return (
    <div className="scramble-bar">
      <div className="action-buttons">
        <button
          className="action-btn scramble-btn"
          onClick={onScramble}
          disabled={disabled}
        >
          <span className="btn-icon">🎲</span>
          Scramble
        </button>
        <button
          className="action-btn reset-btn"
          onClick={onReset}
          disabled={disabled}
        >
          <span className="btn-icon">↺</span>
          Reset
        </button>
        <button
          className="action-btn info-btn"
          onClick={() => setShowNotation(v => !v)}
        >
          <span className="btn-icon">?</span>
          Notation
        </button>
      </div>

      {isSolved && (
        <div className="solved-badge">
          ✨ Solved!
        </div>
      )}

      {lastScramble.length > 0 && (
        <div className="scramble-sequence">
          <span className="seq-label">Sequence:</span>
          <span className="seq-moves">
            {lastScramble.map((m, i) => (
              <span key={i} className="seq-move">{m}</span>
            ))}
          </span>
        </div>
      )}

      {showNotation && (
        <div className="notation-panel">
          <table className="notation-table">
            <thead>
              <tr><th>Ký hiệu</th><th>Ý nghĩa</th></tr>
            </thead>
            <tbody>
              {[
                ['R', 'Right – xoay mặt phải 90° CW'],
                ["R'", 'Right – xoay mặt phải 90° CCW'],
                ['R2', 'Right – xoay mặt phải 180°'],
                ['U', 'Up – xoay mặt trên 90° CW'],
                ['F', 'Front – xoay mặt trước 90° CW'],
                ['L', 'Left – xoay mặt trái 90° CW'],
                ['D', 'Down – xoay mặt dưới 90° CW'],
                ['B', 'Back – xoay mặt sau 90° CW'],
              ].map(([sym, desc]) => (
                <tr key={sym}>
                  <td><code>{sym}</code></td>
                  <td>{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
