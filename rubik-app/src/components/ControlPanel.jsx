/**
 * ControlPanel.jsx – Camera-relative move controls
 *
 * Nhận faceMap từ App (được tính từ vị trí camera):
 *   faceMap = { F: 'R', B: 'L', R: 'B', L: 'F', U: 'U', D: 'D' }
 *
 * Mỗi group hiển thị:
 *   - Label tương đối (F / Front) với màu của mặt tuyệt đối đang ở vị trí đó
 *   - 3 buttons: F / F′ / F2 → dispatch faceMap[F] / faceMap[F]' / faceMap[F]2
 *
 * Khi user xoay cube qua OrbitControls, colors tự cập nhật theo mặt đang nhìn thấy.
 */

// Màu hiển thị theo mặt tuyệt đối (WCA standard colors)
const FACE_DISPLAY = {
  U: { color: '#c0c0c0', glow: '#ffffff', name: 'White'  },
  D: { color: '#ccaa00', glow: '#ffd500', name: 'Yellow' },
  R: { color: '#b71234', glow: '#ff2244', name: 'Red'    },
  L: { color: '#e05000', glow: '#ff7733', name: 'Orange' },
  F: { color: '#009b48', glow: '#00dd66', name: 'Green'  },
  B: { color: '#0046ad', glow: '#3399ff', name: 'Blue'   },
};

// 6 vị trí tương đối theo góc nhìn camera
const REL_GROUPS = [
  { rel: 'R', label: 'R', desc: 'Right'  },
  { rel: 'L', label: 'L', desc: 'Left'   },
  { rel: 'U', label: 'U', desc: 'Top'    },
  { rel: 'D', label: 'D', desc: 'Bottom' },
  { rel: 'F', label: 'F', desc: 'Front'  },
  { rel: 'B', label: 'B', desc: 'Back'   },
];

export default function ControlPanel({ onMove, disabled, faceMap }) {
  // Default: identity mapping nếu chưa có faceMap
  const map = faceMap ?? { R: 'R', L: 'L', U: 'U', D: 'D', F: 'F', B: 'B' };

  return (
    <div className="control-panel">
      <h2 className="panel-title">
        Moves
        <span className="panel-title-hint">· camera-relative</span>
      </h2>

      <div className="move-grid">
        {REL_GROUPS.map(({ rel, label, desc }) => {
          const absFace = map[rel];      // mặt tuyệt đối ở vị trí tương đối này
          const display = FACE_DISPLAY[absFace];

          return (
            <div
              key={rel}
              className="move-group"
              style={{ '--group-glow': display.glow + '22' }}
            >
              {/* Label: chữ tương đối lớn + tên mặt nhỏ */}
              <div className="group-header">
                <span
                  className="group-label"
                  style={{
                    color: display.color,
                    textShadow: `0 0 12px ${display.glow}`,
                  }}
                >
                  {label}
                </span>
                <span
                  className="group-face-badge"
                  style={{ background: display.color + '33', color: display.color }}
                >
                  {display.name}
                </span>
              </div>

              {/* Buttons: label tương đối, dispatch move tuyệt đối */}
              <div className="move-buttons">
                {[
                  { btnLabel: label,          move: absFace          },
                  { btnLabel: label + '′',    move: absFace + "'"    },
                  { btnLabel: label + '2',    move: absFace + '2'    },
                ].map(({ btnLabel, move }) => (
                  <button
                    key={move}
                    id={`btn-${move.replace("'", 'p')}`}
                    className="move-btn"
                    style={{
                      '--btn-color': display.color,
                      '--btn-glow':  display.glow,
                    }}
                    onClick={() => onMove(move)}
                    disabled={disabled}
                    title={moveDescription(rel, move)}
                  >
                    {btnLabel}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function moveDescription(rel, move) {
  const names = {
    R: 'Right', L: 'Left', U: 'Top', D: 'Bottom', F: 'Front', B: 'Back',
  };
  const pos = names[rel] || rel;
  if (move.includes('2')) return `${pos} face – 180°`;
  if (move.includes("'")) return `${pos} face – 90° counter-clockwise`;
  return `${pos} face – 90° clockwise`;
}
