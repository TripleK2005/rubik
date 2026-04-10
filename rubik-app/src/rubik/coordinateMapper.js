/**
 * Coordinate Mapper – "Nguồn sự thật" duy nhất
 *
 * Ánh xạ từ tọa độ cubie (x,y,z ∈ {-1,0,1}) + hướng normal mặt
 * sang index trong mảng 54 phần tử theo chuẩn Kociemba: U R F D L B
 *
 * Layout từng mặt (nhìn từ ngoài vào):
 *
 * U face (top, y=+1) – nhìn từ trên xuống
 *   B ← x → F
 *  [0][1][2]   z=-1
 *  [3][4][5]   z= 0
 *  [6][7][8]   z=+1
 *
 * R face (right, x=+1) – nhìn từ phải sang
 *   F ← z → B (ngược lại)
 *  [0][1][2]   z=+1
 *  [3][4][5]   z= 0
 *  [6][7][8]   z=-1   ... thực ra row = 1-y (y: +1→0, 0→1, -1→2)
 *
 * Quy tắc chung: row = 1 - y (y+1→0, y0→1, y-1→2)
 */

/**
 * Lấy index trong mảng 54 cho một sticker cụ thể.
 * @param {THREE.Vector3} pos - vị trí cubie (x,y,z ∈ {-1,0,1})
 * @param {'U'|'R'|'F'|'D'|'L'|'B'} face - mặt của sticker
 * @returns {number} index 0–53
 */
export function getFaceIndex(pos, face) {
  const x = Math.round(pos.x);
  const y = Math.round(pos.y);
  const z = Math.round(pos.z);

  let row, col;

  switch (face) {
    case 'U': // top, y=+1, nhìn từ trên: row theo z, col theo x
      row = z + 1; // z=-1→0, z=0→1, z=+1→2
      col = x + 1; // x=-1→0, x=0→1, x=+1→2
      return 0 + row * 3 + col;

    case 'D': // bottom, y=-1, nhìn từ dưới: row theo z (đảo), col theo x
      row = 1 - z; // z=+1→0, z=0→1, z=-1→2
      col = x + 1;
      return 27 + row * 3 + col;

    case 'R': // right, x=+1, nhìn từ phải: row theo y (đảo), col theo z (đảo)
      row = 1 - y; // y=+1→0, y=0→1, y=-1→2
      col = 1 - z; // z=+1→0, z=0→1, z=-1→2
      return 9 + row * 3 + col;

    case 'L': // left, x=-1, nhìn từ trái: row theo y (đảo), col theo z
      row = 1 - y;
      col = z + 1; // z=-1→0, z=0→1, z=+1→2
      return 36 + row * 3 + col;

    case 'F': // front, z=+1, nhìn từ trước: row theo y (đảo), col theo x
      row = 1 - y;
      col = x + 1;
      return 18 + row * 3 + col;

    case 'B': // back, z=-1, nhìn từ sau: row theo y (đảo), col theo x (đảo)
      row = 1 - y;
      col = 1 - x; // x=+1→0, x=0→1, x=-1→2
      return 45 + row * 3 + col;

    default:
      return -1;
  }
}

/**
 * Trả về tên mặt từ normal vector (±1 trên một trục)
 */
export function normalToFace(nx, ny, nz) {
  if (ny > 0.5) return 'U';
  if (ny < -0.5) return 'D';
  if (nx > 0.5) return 'R';
  if (nx < -0.5) return 'L';
  if (nz > 0.5) return 'F';
  if (nz < -0.5) return 'B';
  return null;
}

/**
 * Toàn bộ 54 stickers của trạng thái solved
 * Thứ tự: U×9, R×9, F×9, D×9, L×9, B×9
 */
export function solvedState() {
  const faces = ['U', 'R', 'F', 'D', 'L', 'B'];
  return faces.flatMap(f => Array(9).fill(f));
}
