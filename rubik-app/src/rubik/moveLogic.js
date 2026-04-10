/**
 * moveLogic.js – CHỈ xử lý mảng 54 phần tử (Array Manipulation)
 * Hoàn toàn tách khỏi Three.js / Mesh 3D
 *
 * State format (54 phần tử):
 * [0-8]   U face  [9-17]  R face  [18-26] F face
 * [27-35] D face  [36-44] L face  [45-53] B face
 *
 * Layout từng face (nhìn từ ngoài vào):
 *  [0][1][2]
 *  [3][4][5]
 *  [6][7][8]
 */

/**
 * Xoay một mảng con 9 phần tử theo chiều kim đồng hồ 90°
 */
function rotateFaceArr(s, base) {
  const f = s.slice(base, base + 9);
  // CW: [6,3,0,7,4,1,8,5,2]
  return [f[6], f[3], f[0], f[7], f[4], f[1], f[8], f[5], f[2]];
}

function rotateFaceCCW(s, base) {
  const f = s.slice(base, base + 9);
  // CCW: [2,5,8,1,4,7,0,3,6]
  return [f[2], f[5], f[8], f[1], f[4], f[7], f[0], f[3], f[6]];
}

/**
 * Áp dụng một move vào state54
 * @param {string[]} state - mảng 54 phần tử
 * @param {string} move - 'R'|'R\''|'R2'|'U'|... (18 moves chuẩn)
 * @returns {string[]} state mới (immutable)
 */
export function applyMoveToState(state, move) {
  const s = [...state];
  const base = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };

  // Helpers
  const get = (face, i) => s[base[face] + i];
  const setSlice = (face, arr) => {
    for (let i = 0; i < 9; i++) s[base[face] + i] = arr[i];
  };

  // Cycle 4 giá trị theo CW
  function cycle4(a, b, c, d) {
    // a ← d, b ← a, c ← b, d ← c  (CW rotation pushes d into a's slot)
    const tmp = s[a];
    s[a] = s[d]; s[d] = s[c]; s[c] = s[b]; s[b] = tmp;
  }

  switch (move) {
    // ── U ──────────────────────────────────────────────────────────────
    case 'U': {
      setSlice('U', rotateFaceArr(s, base.U));
      // F-top → L-top → B-top → R-top (columns 0,1,2 of each)
      // Actually: R-top → F-top → L-top → B-top stays with CW U
      // U CW: F[0,1,2] ← R[0,1,2] ← B[0,1,2] ← L[0,1,2] ← F[0,1,2]
      const [r0, r1, r2] = [get('R', 0), get('R', 1), get('R', 2)];
      const [f0, f1, f2] = [get('F', 0), get('F', 1), get('F', 2)];
      const [l0, l1, l2] = [get('L', 0), get('L', 1), get('L', 2)];
      const [b0, b1, b2] = [get('B', 0), get('B', 1), get('B', 2)];
      s[base.R + 0] = f0; s[base.R + 1] = f1; s[base.R + 2] = f2;
      s[base.B + 0] = r0; s[base.B + 1] = r1; s[base.B + 2] = r2;
      s[base.L + 0] = b0; s[base.L + 1] = b1; s[base.L + 2] = b2;
      s[base.F + 0] = l0; s[base.F + 1] = l1; s[base.F + 2] = l2;
      break;
    }
    case "U'": return applyMoveToState(applyMoveToState(applyMoveToState(state, 'U'), 'U'), 'U');
    case 'U2': return applyMoveToState(applyMoveToState(state, 'U'), 'U');

    // ── D ──────────────────────────────────────────────────────────────
    case 'D': {
      setSlice('D', rotateFaceArr(s, base.D));
      // D CW: F[6,7,8] ← L[6,7,8] ← B[6,7,8] ← R[6,7,8]
      const [r6, r7, r8] = [get('R', 6), get('R', 7), get('R', 8)];
      const [f6, f7, f8] = [get('F', 6), get('F', 7), get('F', 8)];
      const [l6, l7, l8] = [get('L', 6), get('L', 7), get('L', 8)];
      const [b6, b7, b8] = [get('B', 6), get('B', 7), get('B', 8)];
      s[base.F + 6] = r6; s[base.F + 7] = r7; s[base.F + 8] = r8;
      s[base.L + 6] = f6; s[base.L + 7] = f7; s[base.L + 8] = f8;
      s[base.B + 6] = l6; s[base.B + 7] = l7; s[base.B + 8] = l8;
      s[base.R + 6] = b6; s[base.R + 7] = b7; s[base.R + 8] = b8;
      break;
    }
    case "D'": return applyMoveToState(applyMoveToState(applyMoveToState(state, 'D'), 'D'), 'D');
    case 'D2': return applyMoveToState(applyMoveToState(state, 'D'), 'D');

    // ── R ──────────────────────────────────────────────────────────────
    case 'R': {
      setSlice('R', rotateFaceArr(s, base.R));
      // R CW: U[2,5,8] → B[6,3,0] → D[2,5,8] → F[2,5,8] (column order)
      const [u2, u5, u8] = [get('U', 2), get('U', 5), get('U', 8)];
      const [f2, f5, f8] = [get('F', 2), get('F', 5), get('F', 8)];
      const [d2, d5, d8] = [get('D', 2), get('D', 5), get('D', 8)];
      const [b0, b3, b6] = [get('B', 0), get('B', 3), get('B', 6)];
      // U ← F, F ← D, D ← B(reversed), B ← U(reversed)
      s[base.U + 2] = f2; s[base.U + 5] = f5; s[base.U + 8] = f8;
      s[base.F + 2] = d2; s[base.F + 5] = d5; s[base.F + 8] = d8;
      s[base.D + 2] = b6; s[base.D + 5] = b3; s[base.D + 8] = b0;
      s[base.B + 0] = u8; s[base.B + 3] = u5; s[base.B + 6] = u2;
      break;
    }
    case "R'": return applyMoveToState(applyMoveToState(applyMoveToState(state, 'R'), 'R'), 'R');
    case 'R2': return applyMoveToState(applyMoveToState(state, 'R'), 'R');

    // ── L ──────────────────────────────────────────────────────────────
    case 'L': {
      setSlice('L', rotateFaceArr(s, base.L));
      // L CW: U[0,3,6] ← B[8,5,2] ← D[0,3,6] ← F[0,3,6]
      const [u0, u3, u6] = [get('U', 0), get('U', 3), get('U', 6)];
      const [f0, f3, f6] = [get('F', 0), get('F', 3), get('F', 6)];
      const [d0, d3, d6] = [get('D', 0), get('D', 3), get('D', 6)];
      const [b2, b5, b8] = [get('B', 2), get('B', 5), get('B', 8)];
      s[base.U + 0] = b8; s[base.U + 3] = b5; s[base.U + 6] = b2;
      s[base.B + 2] = d6; s[base.B + 5] = d3; s[base.B + 8] = d0;
      s[base.D + 0] = f0; s[base.D + 3] = f3; s[base.D + 6] = f6;
      s[base.F + 0] = u0; s[base.F + 3] = u3; s[base.F + 6] = u6;
      break;
    }
    case "L'": return applyMoveToState(applyMoveToState(applyMoveToState(state, 'L'), 'L'), 'L');
    case 'L2': return applyMoveToState(applyMoveToState(state, 'L'), 'L');

    // ── F ──────────────────────────────────────────────────────────────
    case 'F': {
      setSlice('F', rotateFaceArr(s, base.F));
      // F CW: U[6,7,8] → R[0,3,6] → D[2,1,0] → L[8,5,2]
      const [u6, u7, u8] = [get('U', 6), get('U', 7), get('U', 8)];
      const [r0, r3, r6] = [get('R', 0), get('R', 3), get('R', 6)];
      const [d0, d1, d2] = [get('D', 0), get('D', 1), get('D', 2)];
      const [l2, l5, l8] = [get('L', 2), get('L', 5), get('L', 8)];
      s[base.R + 0] = u6; s[base.R + 3] = u7; s[base.R + 6] = u8;
      s[base.D + 0] = r6; s[base.D + 1] = r3; s[base.D + 2] = r0;
      s[base.L + 2] = d0; s[base.L + 5] = d1; s[base.L + 8] = d2;
      s[base.U + 6] = l8; s[base.U + 7] = l5; s[base.U + 8] = l2;
      break;
    }
    case "F'": return applyMoveToState(applyMoveToState(applyMoveToState(state, 'F'), 'F'), 'F');
    case 'F2': return applyMoveToState(applyMoveToState(state, 'F'), 'F');

    // ── B ──────────────────────────────────────────────────────────────
    case 'B': {
      setSlice('B', rotateFaceArr(s, base.B));
      // B CW: U[0,1,2] → L[0,3,6] → D[8,7,6] → R[2,5,8]
      const [u0, u1, u2] = [get('U', 0), get('U', 1), get('U', 2)];
      const [l0, l3, l6] = [get('L', 0), get('L', 3), get('L', 6)];
      const [d6, d7, d8] = [get('D', 6), get('D', 7), get('D', 8)];
      const [r2, r5, r8] = [get('R', 2), get('R', 5), get('R', 8)];
      s[base.L + 0] = u2; s[base.L + 3] = u1; s[base.L + 6] = u0;
      s[base.D + 6] = l0; s[base.D + 7] = l3; s[base.D + 8] = l6;
      s[base.R + 2] = d8; s[base.R + 5] = d7; s[base.R + 8] = d6;
      s[base.U + 0] = r2; s[base.U + 1] = r5; s[base.U + 2] = r8;
      break;
    }
    case "B'": return applyMoveToState(applyMoveToState(applyMoveToState(state, 'B'), 'B'), 'B');
    case 'B2': return applyMoveToState(applyMoveToState(state, 'B'), 'B');

    default:
      console.warn(`Unknown move: ${move}`);
  }

  return s;
}

/**
 * Áp dụng một chuỗi moves vào state54 (batch, không animation)
 */
export function applyMoveSequence(state, moves) {
  return moves.reduce((s, m) => applyMoveToState(s, m), state);
}

/**
 * Tạo chuỗi scramble ngẫu nhiên n bước
 */
export function generateScramble(n = 20) {
  const moves = ['R', "R'", 'R2', 'L', "L'", 'L2', 'U', "U'", 'U2',
                 'D', "D'", 'D2', 'F', "F'", 'F2', 'B', "B'", 'B2'];
  const result = [];
  let last = '';
  for (let i = 0; i < n; i++) {
    let m;
    do { m = moves[Math.floor(Math.random() * moves.length)]; }
    while (m[0] === last[0]); // tránh R R' liên tiếp
    result.push(m);
    last = m;
  }
  return result;
}

/**
 * Kiểm tra trạng thái có solved không
 */
export function isSolved(state) {
  const faces = ['U', 'R', 'F', 'D', 'L', 'B'];
  const base = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };
  return faces.every(f =>
    state.slice(base[f], base[f] + 9).every(c => c === f)
  );
}
