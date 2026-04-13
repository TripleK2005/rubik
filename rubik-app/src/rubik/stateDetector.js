/**
 * stateDetector.js – architect.md §2.4
 *
 * "Tương tác với State Manager để hiển thị gợi ý (Hint) tiếp theo
 *  cho người dùng dựa trên trạng thái xáo trộn hiện tại."
 *
 * Phát hiện người dùng đã hoàn thành bước nào trong 6 bước LBL
 * dựa trên mảng state54.
 */

const BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };

/** Lấy màu tại face+slot */
const get = (state, face, i) => state[BASE[face] + i];

// ─── Step 1: White Cross ──────────────────────────────────────────────────
// Điều kiện: 4 viên cạnh tầng dưới (D face) màu trắng
// VÀ màu bên của chúng khớp với trung tâm tương ứng
export function hasWhiteCross(state) {
  // D face edges: top=1, right=5, bottom=7, left=3
  // D face với màu top của mặt U (bottom row) = cạnh D-F, D-R, D-B, D-L
  // Kiểm tra dấu + trắng trên mặt U (đã lật xong)
  const uEdges = [1, 3, 5, 7]; // top, left, right, bottom của U
  const uAllWhite = uEdges.every(i => get(state, 'U', i) === 'U');

  // Và màu bên phải
  const sideMatch =
    get(state, 'F', 1) === 'F' &&
    get(state, 'R', 1) === 'R' &&
    get(state, 'B', 1) === 'B' &&
    get(state, 'L', 1) === 'L';

  return uAllWhite && sideMatch;
}

// ─── Step 2: White corners (First Layer complete) ─────────────────────────
export function hasFirstLayer(state) {
  if (!hasWhiteCross(state)) return false;
  // U face hoàn toàn trắng
  const uDone = state.slice(BASE.U, BASE.U + 9).every(c => c === 'U');
  // Hàng trên của F, R, B, L đều đúng màu
  const sideDone =
    [0, 1, 2].every(i => get(state, 'F', i) === 'F') &&
    [0, 1, 2].every(i => get(state, 'R', i) === 'R') &&
    [0, 1, 2].every(i => get(state, 'B', i) === 'B') &&
    [0, 1, 2].every(i => get(state, 'L', i) === 'L');
  return uDone && sideDone;
}

// ─── Step 3: Second Layer complete ───────────────────────────────────────
// Tầng giữa của 4 mặt bên đều đúng màu
export function hasSecondLayer(state) {
  if (!hasFirstLayer(state)) return false;
  const midRows = [3, 4, 5]; // hàng giữa của mỗi mặt bên
  return (
    midRows.every(i => get(state, 'F', i) === 'F') &&
    midRows.every(i => get(state, 'R', i) === 'R') &&
    midRows.every(i => get(state, 'B', i) === 'B') &&
    midRows.every(i => get(state, 'L', i) === 'L')
  );
}

// ─── Step 4: Yellow Cross ─────────────────────────────────────────────────
export function hasYellowCross(state) {
  if (!hasSecondLayer(state)) return false;
  const dEdges = [1, 3, 5, 7];
  return dEdges.every(i => get(state, 'D', i) === 'D');
}

// ─── Step 5: Yellow Face ──────────────────────────────────────────────────
export function hasYellowFace(state) {
  if (!hasYellowCross(state)) return false;
  return state.slice(BASE.D, BASE.D + 9).every(c => c === 'D');
}

// ─── Step 6: Solved ───────────────────────────────────────────────────────
export function hasSolved(state) {
  const faces = ['U', 'R', 'F', 'D', 'L', 'B'];
  return faces.every(f =>
    state.slice(BASE[f], BASE[f] + 9).every(c => c === f)
  );
}

/**
 * Phát hiện bước hiện tại người dùng đang ở (0-based, -1 = chưa bắt đầu/scrambled)
 * Trả về số bước cao nhất đã hoàn thành (0 = chưa có, 1-6 = đã xong bước đó)
 */
export function detectCompletedStep(state) {
  if (hasSolved(state)) return 6;
  if (hasYellowFace(state)) return 5;
  if (hasYellowCross(state)) return 4;
  if (hasSecondLayer(state)) return 3;
  if (hasFirstLayer(state)) return 2;
  if (hasWhiteCross(state)) return 1;
  return 0;
}
