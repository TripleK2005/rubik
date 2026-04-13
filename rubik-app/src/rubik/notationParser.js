/**
 * notationParser.js – Parse chuỗi công thức Rubik → mảng move
 *
 * Chuẩn hóa các ký hiệu:
 *   - Prime: R' | R' | R′ (unicode prime) → "R'"
 *   - Double: R2
 *   - Moves: R L U D F B (6 mặt)
 *
 * @param {string} input - VD: "R U R' U' R U2 R'"
 * @returns {string[]} - VD: ['R', 'U', "R'", "U'", 'R', 'U2', "R'"]
 */
export function parseAlgorithm(input) {
  if (!input || typeof input !== 'string') return [];

  // Chuẩn hóa unicode prime variants → '
  const normalized = input
    .replace(/[′'`]/g, "'")   // unicode prime, backtick → apostrophe
    .trim();

  // Regex: tìm tất cả move tokens
  // Mỗi token: [RLUDFB] theo sau là tùy chọn 2 hoặc '
  const tokens = normalized.match(/[RLUDFB][2']?/g);
  if (!tokens) return [];

  return tokens;
}

/**
 * Định dạng mảng moves → chuỗi hiển thị đẹp
 * @param {string[]} moves
 * @returns {string}
 */
export function formatAlgorithm(moves) {
  return moves.join(' ');
}

/**
 * Đảo ngược một thuật toán (inverse):
 *   R U R' → R U' R'  (ngược thứ tự + đảo prime)
 * @param {string[]} moves
 * @returns {string[]}
 */
export function invertAlgorithm(moves) {
  return [...moves].reverse().map(m => {
    if (m.endsWith("'")) return m.slice(0, -1);
    if (m.endsWith('2')) return m;             // R2 inverse = R2
    return m + "'";
  });
}
