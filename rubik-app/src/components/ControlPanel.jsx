/**
 * ControlPanel.jsx – Panel điều khiển 18 moves
 * Layout: 6 nhóm (R L U D F B), mỗi nhóm 3 nút (CW / CCW / 2x)
 * Nút bị disable khi animation đang chạy
 */

const MOVE_GROUPS = [
  {
    label: 'R',
    color: '#b71234',
    glow: '#ff2244',
    moves: ['R', "R'", 'R2'],
  },
  {
    label: 'L',
    color: '#ff5800',
    glow: '#ff7733',
    moves: ['L', "L'", 'L2'],
  },
  {
    label: 'U',
    color: '#aaaaaa',
    glow: '#ffffff',
    moves: ['U', "U'", 'U2'],
  },
  {
    label: 'D',
    color: '#ccaa00',
    glow: '#ffd500',
    moves: ['D', "D'", 'D2'],
  },
  {
    label: 'F',
    color: '#009b48',
    glow: '#00dd66',
    moves: ['F', "F'", 'F2'],
  },
  {
    label: 'B',
    color: '#0046ad',
    glow: '#3399ff',
    moves: ['B', "B'", 'B2'],
  },
];

export default function ControlPanel({ onMove, disabled }) {
  return (
    <div className="control-panel">
      <h2 className="panel-title">Moves</h2>
      <div className="move-grid">
        {MOVE_GROUPS.map(({ label, color, glow, moves }) => (
          <div key={label} className="move-group">
            <div
              className="group-label"
              style={{ color, textShadow: `0 0 10px ${glow}` }}
            >
              {label}
            </div>
            <div className="move-buttons">
              {moves.map((move) => (
                <button
                  key={move}
                  className="move-btn"
                  style={{
                    '--btn-color': color,
                    '--btn-glow': glow,
                  }}
                  onClick={() => onMove(move)}
                  disabled={disabled}
                  title={moveDescription(move)}
                >
                  {formatMove(move)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatMove(move) {
  if (move.includes('2')) return move; // R2
  if (move.includes("'")) return move.replace("'", '′'); // R′ (unicode prime)
  return move; // R
}

function moveDescription(move) {
  const base = move.replace("'", '').replace('2', '');
  const faceNames = { R: 'Right', L: 'Left', U: 'Up', D: 'Down', F: 'Front', B: 'Back' };
  const faceName = faceNames[base] || base;
  if (move.includes('2')) return `${faceName} face – 180°`;
  if (move.includes("'")) return `${faceName} face – 90° counter-clockwise`;
  return `${faceName} face – 90° clockwise`;
}
