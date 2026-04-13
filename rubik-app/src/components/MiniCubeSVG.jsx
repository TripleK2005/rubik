import React from 'react';

// Default colors matching WCA & our 3D cube
const COLORS = {
  U: '#ffffff', // White
  R: '#b71234', // Red
  F: '#009b48', // Green
  D: '#ffd500', // Yellow
  L: '#e05000', // Orange
  B: '#0046ad', // Blue
  X: '#333333', // Empty/Ignore
};

export default function MiniCubeSVG({ state, size = 80 }) {
  // state là object: { U: ['U','U','U','U'...], F: [...], R: [...] }
  
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.40;
  const dx = R * 0.866; // cos(30)
  const dy = R * 0.5;   // sin(30)

  const getPoint = (origin, dv1, dv2, row, col) => {
    return {
      x: origin.x + row * dv1.x + col * dv2.x,
      y: origin.y + row * dv1.y + col * dv2.y
    };
  };

  const renderFace = (faceArr, origin, dv1, dv2) => {
    const polygons = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const p1 = getPoint(origin, dv1, dv2, r, c);
        const p2 = getPoint(origin, dv1, dv2, r + 1, c);
        const p3 = getPoint(origin, dv1, dv2, r + 1, c + 1);
        const p4 = getPoint(origin, dv1, dv2, r, c + 1);
        
        const ptStr = `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`;
        const colorKey = faceArr ? faceArr[r * 3 + c] : 'X';
        const fill = COLORS[colorKey] || COLORS.X;

        polygons.push(
          <polygon
            key={`${r}-${c}`}
            points={ptStr}
            fill={fill}
            stroke="#1a1a2e"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        );
      }
    }
    return polygons;
  };

  // U: Top face
  const originU = { x: cx, y: cy - R };
  const dv1_U = { x: -dx / 3, y: dy / 3 };
  const dv2_U = { x: dx / 3, y: dy / 3 };

  // F: Left visible face (Front)
  const originF = { x: cx - dx, y: cy - R + dy };
  const dv1_F = { x: 0, y: R / 3 };           // Down
  const dv2_F = { x: dx / 3, y: dy / 3 };     // Down-Right

  // R: Right visible face (Right)
  const originR = { x: cx, y: cy };           // Center
  const dv1_R = { x: dx / 3, y: -dy / 3 };    // Up-Right
  const dv2_R = { x: 0, y: R / 3 };           // Down

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }}>
      <g>
        {renderFace(state?.F || Array(9).fill('X'), originF, dv1_F, dv2_F)}
        {renderFace(state?.R || Array(9).fill('X'), originR, dv1_R, dv2_R)}
        {renderFace(state?.U || Array(9).fill('X'), originU, dv1_U, dv2_U)}
      </g>
    </svg>
  );
}
