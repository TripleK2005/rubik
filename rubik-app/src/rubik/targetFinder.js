import { getFaceIndex } from './coordinateMapper.js';

// Kociemba standard mapping: U R F D L B
const BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };

/**
 * Phân tích tất cả 26 cubies từ mặt vật lý của chúng
 * để tìm màu tương ứng trên state54.
 */
function scanCubies(state) {
  const cubies = [];

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;

        const pos = { x, y, z };
        const colors = {};

        if (y === 1) colors.U = state[getFaceIndex(pos, 'U')];
        if (y === -1) colors.D = state[getFaceIndex(pos, 'D')];
        if (x === 1) colors.R = state[getFaceIndex(pos, 'R')];
        if (x === -1) colors.L = state[getFaceIndex(pos, 'L')];
        if (z === 1) colors.F = state[getFaceIndex(pos, 'F')];
        if (z === -1) colors.B = state[getFaceIndex(pos, 'B')];

        const colorVals = Object.values(colors);
        const isCenter = colorVals.length === 1;
        const isEdge = colorVals.length === 2;
        const isCorner = colorVals.length === 3;

        cubies.push({ pos, colors, colorVals, isCenter, isEdge, isCorner });
      }
    }
  }
  return cubies;
}

export function findStepTargets(stepIndex, state) {
  const allCubies = scanCubies(state);

  switch (stepIndex) {
    case 0: // Bước 1: Dấu cộng trắng
      // Chỉ highlight cạnh trắng CHƯA đúng vị trí (loại cạnh y=1 đã có U trên mặt U)
      return allCubies
        .filter(c => {
          if (!c.isEdge || !c.colorVals.includes('U')) return false;
          const alreadyPlaced = c.pos.y === 1 && c.colors.U === 'U';
          return !alreadyPlaced;
        })
        .map(c => c.pos);

    case 1: // Bước 2: Tầng 1 (Góc trắng)
      // Chỉ highlight góc trắng CHƯA vào đúng vị trí.
      // Một góc được coi là đúng chỗ khi:
      //   1. Ở tầng trên (y = 1)
      //   2. Mặt U của nó là trắng (colors.U === 'U')
      //   3. HAI mặt bên còn lại đúng màu với mặt tương ứng
      //      (ví dụ: góc ULF phải có colors.L === 'L' VÀ colors.F === 'F')
      return allCubies
        .filter(c => {
          if (!c.isCorner) return false;
          if (!c.colorVals.includes('U')) return false; // bỏ góc không có sticker trắng
          if (c.pos.y !== 1) return true; // tầng dưới → cần highlight
          if (c.colors.U !== 'U') return true; // trắng không nhìn lên → cần highlight
          // Kiểm tra 2 mặt bên phải đúng màu slot
          const sides = Object.entries(c.colors).filter(([face]) => face !== 'U');
          const sidesCorrect = sides.every(([face, color]) => color === face);
          return !sidesCorrect; // nếu bên sai vẫn highlight
        })
        .map(c => c.pos);

    case 2: // Bước 3: Tầng 2 (cạnh tầng giữa)
      return allCubies
        .filter(c => c.isEdge && !c.colorVals.includes('D') && !c.colorVals.includes('U'))
        .map(c => c.pos);

    case 3: // Bước 4: Dấu cộng vàng (cạnh mặt D chưa đúng)
      return allCubies
        .filter(c => c.isEdge && c.colorVals.includes('D'))
        .map(c => c.pos);

    case 4: // Bước 5: Hoàn thành mặt vàng (góc có sticker vàng)
      return allCubies
        .filter(c => c.isCorner && c.colorVals.includes('D'))
        .map(c => c.pos);

    case 5: // Bước 6: Hoàn thành Rubik (tất cả cubie tầng dưới)
      return allCubies
        .filter(c => c.colorVals.includes('D'))
        .map(c => c.pos);

    default:
      return [];
  }
}
