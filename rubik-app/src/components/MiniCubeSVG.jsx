import React from 'react';

/**
 * MiniCubeSVG – isometric 3-face Rubik's cube (U top, F front-left, R right)
 *
 * ── Geometry math ────────────────────────────────────────────────────────────
 * Coord system (isometric 2:1 pixel-art ratio):
 *   +X right → screen (+cW, +cH)
 *   +Y front → screen (-cW, +cH)
 *   +Z up    → screen (0, -2·cH)
 *
 * With 2:1 ratio (cH = cW/2):
 *   Total cube width  = 6·cW  (3 cells X + 3 cells Y projected)
 *   Total cube height = 12·cH = 6·cW  ← SAME as width → perfect square!
 *
 *   Extreme screen points:
 *     topmost    = pt(0,0,3) → y = REF_Y - 3·cH
 *     bottommost = pt(3,3,0) → y = REF_Y + 9·cH
 *     leftmost   = pt(0,3,z) → x = REF_X - 6·cW
 *     rightmost  = pt(3,0,z) → x = REF_X
 *
 * Canvas = 120. cW = 18, cH = 9:
 *   cube occupies 108×108 with 6px margin all sides.
 */

// ── Colors ───────────────────────────────────────────────────────────────────
const BASE = {
  U: [255, 255, 255],
  R: [183,  18,  52],
  F: [  0, 155,  72],
  D: [255, 213,   0],
  L: [255,  88,   0],
  B: [  0,  70, 173],
  X: [ 20,  20,  35],
};

// Isometric face lighting (light from top-left)
const SHADE = { U: 1.00, F: 0.76, R: 0.55 };

function cellColor(key, face) {
  const [r, g, b] = BASE[key] ?? BASE.X;
  const s = SHADE[face] ?? 1;
  if (key === 'X') {
    const v = face === 'U' ? 28 : face === 'F' ? 20 : 14;
    return `rgb(${v},${v},${v + 10})`;
  }
  const c = v => Math.min(255, Math.round(v * s));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}

// ── Geometry ─────────────────────────────────────────────────────────────────
const CANVAS = 120;
const cW = 18;           // cell width   (18px per cell)
const cH = cW / 2;       // cell height  (9px)  → 2:1 isometric

// Reference point = top-right-back corner of cube: cube (x=3, y=0, z=3)
// Center horizontally: REF_X - 3·cW = CANVAS/2  →  REF_X = CANVAS/2 + 3·cW = 114
// Center vertically:   (REF_Y - 3·cH + REF_Y + 9·cH)/2 = CANVAS/2
//                      REF_Y + 3·cH = CANVAS/2  →  REF_Y = CANVAS/2 - 3·cH = 33
const REF_X = CANVAS / 2 + 3 * cW;   // = 114
const REF_Y = CANVAS / 2 - 3 * cH;   // = 33

function pt(x, y, z) {
  return {
    x: REF_X + (x - 3) * cW  + y * (-cW),
    y: REF_Y + (x - 3) * cH  + y *  cH  + (z - 3) * (-2 * cH),
  };
}

const pStr = (...cs) => cs.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

// ── Face renderers ────────────────────────────────────────────────────────────

// U face (z=3): row r = 0(back)→2(front), col c = 0(left)→2(right), idx=r*3+c
function renderU(arr) {
  const out = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const p1 = pt(c,     r,     3);
      const p2 = pt(c + 1, r,     3);
      const p3 = pt(c + 1, r + 1, 3);
      const p4 = pt(c,     r + 1, 3);
      out.push(<polygon key={`U${r}${c}`}
        points={pStr(p1, p2, p3, p4)}
        fill={cellColor(arr[r * 3 + c], 'U')}
        stroke="#07070f" strokeWidth="1" strokeLinejoin="round"
      />);
    }
  }
  return out;
}

// F face (y=3): row r = 0(top)→2(bot), col c = 0(left)→2(right), idx=r*3+c
function renderF(arr) {
  const out = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const z0 = 3 - r;
      const p1 = pt(c,     3, z0);
      const p2 = pt(c + 1, 3, z0);
      const p3 = pt(c + 1, 3, z0 - 1);
      const p4 = pt(c,     3, z0 - 1);
      out.push(<polygon key={`F${r}${c}`}
        points={pStr(p1, p2, p3, p4)}
        fill={cellColor(arr[r * 3 + c], 'F')}
        stroke="#07070f" strokeWidth="1" strokeLinejoin="round"
      />);
    }
  }
  return out;
}

// R face (x=3): row r = 0(top)→2(bot), col c = 0(back)→2(front), idx=r*3+c
function renderR(arr) {
  const out = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const z0 = 3 - r;
      const y0 = c;
      const p1 = pt(3, y0,     z0);
      const p2 = pt(3, y0,     z0 - 1);
      const p3 = pt(3, y0 + 1, z0 - 1);
      const p4 = pt(3, y0 + 1, z0);
      out.push(<polygon key={`R${r}${c}`}
        points={pStr(p1, p2, p3, p4)}
        fill={cellColor(arr[r * 3 + c], 'R')}
        stroke="#07070f" strokeWidth="1" strokeLinejoin="round"
      />);
    }
  }
  return out;
}

// ── Edge highlights ───────────────────────────────────────────────────────────
function renderEdges() {
  const BRIGHT  = 'rgba(255,255,255,0.32)';
  const MED     = 'rgba(255,255,255,0.16)';
  const DARK    = 'rgba(0,0,0,0.60)';

  const lines = [
    // Silhouette (dark outer edges for depth)
    { a: pt(0, 0, 3), b: pt(0, 3, 3), s: DARK,   w: 1.5 }, // left edge of U
    { a: pt(0, 3, 3), b: pt(0, 3, 0), s: DARK,   w: 1.5 }, // left front pillar
    { a: pt(0, 3, 0), b: pt(3, 3, 0), s: DARK,   w: 1.5 }, // bottom front
    { a: pt(3, 3, 0), b: pt(3, 0, 0), s: DARK,   w: 1.5 }, // bottom right
    { a: pt(3, 0, 0), b: pt(3, 0, 3), s: DARK,   w: 1.5 }, // right back edge

    // Lit highlights (light from top-back-left)
    { a: pt(0, 0, 3), b: pt(3, 0, 3), s: BRIGHT, w: 1.2 }, // back-top ridge (brightest)
    { a: pt(3, 0, 3), b: pt(3, 3, 3), s: MED,    w: 1.0 }, // front-right top
    { a: pt(0, 3, 3), b: pt(3, 3, 3), s: MED,    w: 1.0 }, // front-top edge
    { a: pt(3, 3, 3), b: pt(3, 3, 0), s: MED,    w: 0.9 }, // front-right pillar
  ];

  return lines.map(({ a, b, s, w }, i) => (
    <line key={`e${i}`}
      x1={a.x.toFixed(1)} y1={a.y.toFixed(1)}
      x2={b.x.toFixed(1)} y2={b.y.toFixed(1)}
      stroke={s} strokeWidth={w} strokeLinecap="round"
    />
  ));
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function MiniCubeSVG({ state, size = 60 }) {
  const U = state?.U || Array(9).fill('X');
  const F = state?.F || Array(9).fill('X');
  const R = state?.R || Array(9).fill('X');

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${CANVAS} ${CANVAS}`}
      preserveAspectRatio="xMidYMid meet"
      overflow="hidden"
      style={{ display: 'block' }}
    >
      {renderU(U)}
      {renderF(F)}
      {renderR(R)}
      {renderEdges()}
    </svg>
  );
}
