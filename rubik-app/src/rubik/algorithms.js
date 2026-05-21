/**
 * algorithms.js – Kho công thức 6 bước giải Rubik 3x3x3
 *
 * Mỗi step gồm:
 *   id          – định danh duy nhất
 *   title       – tên bước ngắn gọn
 *   phase       – số bước (1-6)
 *   goal        – mục tiêu cần đạt được (HTML string)
 *   description – mô tả chi tiết từng bước
 *   tip         – mẹo nhận biết / remember trick
 *   algorithms  – mảng các công thức với tên gọi
 *   color       – màu accent của bước này
 *
 * svgState keys: U=white, R=red, F=green, D=yellow, L=orange, B=blue, X=trống
 * Mỗi mặt là array 9 phần tử, row-major: [0]=top-left ... [8]=bot-right
 * (nhìn thẳng vào mặt đó)
 *
 * MiniCubeSVG hiển thị 3 mặt: U (trên), F (trước-trái), R (phải)
 * Bố cục isometric: U face nhìn từ trên, F face phía trước-trái, R face phía phải
 */
export const TUTORIAL_STEPS = [
  // ─────────────────────────────────────────────────────────────────────────
  // Bước 1: Dấu cộng trắng (White Cross)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'step1',
    phase: 1,
    title: 'Dấu cộng trắng',
    subtitle: 'White Cross',
    goal: 'Tạo dấu <strong>+</strong> màu trắng trên mặt trắng, khớp màu với các tâm mặt bên.',
    description:
      'Tìm viên cạnh trắng. Đưa nó về đúng tâm màu mặt bên ở tầng đáy, rồi xoay mặt đó 180° để đưa lên đỉnh. ' +
      'Nếu cạnh bị ngược màu (trắng nhìn sang bên thay vì nhìn lên), dùng công thức bên dưới.',
    tip: '💡 Mẹo nhanh: Đưa viên trắng qua trái/phải, xoay U\', đẩy cạnh lên và trả U về.',
    color: '#e0e0e0',
    glow: '#ffffff',
    algorithms: [
      {
        name: 'Sửa cạnh trắng-xanh (mặt F)',
        notation: "F' U L' U'",
        desc: 'Cạnh trắng đang ở cạnh dưới-giữa mặt F, đưa lên đúng hướng',
        // Mô phỏng: cạnh trắng ở giữa-dưới của mặt F (chờ đưa lên U)
        svgState: {
          U: ['X','U','X',  'X','U','X',  'X','X','X'],  // cạnh trên đã có 1 trắng
          F: ['X','X','X',  'X','F','X',  'X','U','X'],  // tâm xanh, cạnh dưới-giữa = trắng
          R: ['X','X','X',  'X','R','X',  'X','X','X'],  // tâm đỏ bình thường
        }
      },
      {
        name: 'Sửa cạnh trắng-đỏ (mặt R)',
        notation: "R' U F' U'",
        desc: 'Cạnh trắng đang ở cạnh giữa-phải của mặt F, đưa sang R rồi lên U',
        // Mô phỏng: cạnh giữa-phải của F là trắng
        svgState: {
          U: ['X','U','X',  'U','U','X',  'X','X','X'],  // 2 cạnh U đã xong
          F: ['X','X','X',  'X','F','U',  'X','X','X'],  // cạnh giữa-phải = trắng
          R: ['U','X','X',  'X','R','X',  'X','X','X'],  // cạnh giữa-trái R = trắng (cùng viên)
        }
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // Bước 2: Tầng 1 – Góc trắng (White Corners)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'step2',
    phase: 2,
    title: 'Tầng 1 (Góc trắng)',
    subtitle: 'White Corners (4-Moves)',
    goal: 'Đưa 4 viên <strong>góc trắng</strong> vào đúng vị trí bằng tổ hợp 4 bước tay phải.',
    description:
      'Tìm các viên góc bị highlight. Chú ý: mặt trắng có thể đang nhìn xuống dưới (không thấy từ trên). ' +
      'Hoàn động: đưa góc lên tầng trên rồi lặp "Lên, Qua, Xuống, Trả" cho đến khi vào đúng chỗ.',
    tip: '💡 Mẹo: Viên góc có màu TRẮNG, nhưng mặt trắng có thể ẩn. Nhìn vào 3 màu của viên đó để xác định vị trí!',
    color: '#ffffff',
    glow: '#ffffff',
    algorithms: [
      {
        name: '4 bước tay phải (Right 4-moves)',
        notation: "R U R' U'",
        desc: 'Lên, Qua, Xuống, Trả (Lặp 1-5 lần đến khi vào đúng)',
        // Mô phỏng: góc trắng-đỏ-xanh đang ở góc trên-phải của F (tầng U)
        // U: cạnh trên đã xong, góc trên-phải F (= góc trên-trái R) cần đặt vào
        svgState: {
          U: ['U','U','U',  'U','U','X',  'U','U','X'],  // U gần đầy, trừ góc front-right
          F: ['F','F','X',  'F','F','X',  'X','X','X'],  // F: góc trên-phải đang có viên lạ
          R: ['X','F','X',  'X','R','X',  'X','X','X'],  // R: góc trên-trái = trắng (mặt R = xanh lá)
        }
      },
      {
        name: '4 bước tay trái (Left 4-moves)',
        notation: "L' U' L U",
        desc: 'Dùng khi góc trắng đang ở phía trái',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // Bước 3: Hoàn thiện tầng 2 (Second Layer Edges)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'step3',
    phase: 3,
    title: 'Hoàn thiện tầng 2',
    subtitle: 'Second Layer Edges',
    goal: 'Dùng 4-moves để đưa viên <strong>cạnh tầng giữa</strong> vào đúng vị trí.',
    description:
      'Khớp màu viên cạnh với tâm mặt trước. Nếu cần đi sang Phải: Đẩy cạnh sang Trái, ' +
      'lấy góc ra bằng "4 bước phải", rồi nhét cụm lại bằng "4 bước trái".',
    tip: '💡 Quy tắc: Đẩy xa viên cạnh ra → Lấy góc ra → Nhét lại.',
    color: '#ff8844',
    glow: '#ffaa66',
    algorithms: [
      {
        name: 'Đưa cạnh sang Phải',
        notation: "U R U' R' U' F' U F",
        desc: 'Viên cạnh U-F khớp tâm F, cần đưa vào khe F-R',
        // Mô phỏng: tầng 1 đã xong (dưới đều trắng+đúng), tầng 2 chờ cạnh F-R
        // Viên cạnh đang ở vị trí U-F (giữa-dưới của U face) với màu F ở U và R ở F
        svgState: {
          U: ['X','X','X',  'X','U','F',  'X','X','X'],  // cạnh U-F (giữa-phải) = màu xanh (F)
          F: ['F','F','F',  'F','F','X',  'F','F','F'],  // F gần hoàn chỉnh, thiếu cạnh giữa-phải
          R: ['X','R','R',  'X','R','R',  'X','R','R'],  // R thiếu cạnh giữa-trái
        }
      },
      {
        name: 'Đưa cạnh sang Trái',
        notation: "U' L' U L U F U' F'",
        desc: 'Viên cạnh U-F khớp tâm F, cần đưa vào khe F-L',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // Bước 4: Dấu cộng vàng (Yellow Cross)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'step4',
    phase: 4,
    title: 'Dấu cộng vàng',
    subtitle: 'Yellow Cross',
    goal: 'Tạo dấu <strong>+</strong> màu vàng trên mặt vàng (tầng trên).',
    description:
      'Nhìn mặt trên (U). Nếu đã có hình dấu cộng → bỏ qua. ' +
      'Nếu chưa, nhận biết hình dạng hiện tại (chấm, L-shape, đường thẳng) và áp dụng công thức.',
    tip: '💡 Trường hợp: Chấm (0 cạnh vàng) → 3 lần | L-shape → 2 lần | Đường thẳng → 1 lần',
    color: '#e8c000',
    glow: '#ffd500',
    algorithms: [
      {
        name: 'Công thức chữ thập vàng',
        notation: "F R U R' U' F'",
        desc: 'Lặp đến khi xuất hiện dấu + vàng trên mặt U.',
        // Mô phỏng: U đang có L-shape vàng (góc trên-trái + cạnh trái + cạnh dưới)
        // D = yellow
        svgState: {
          U: ['X','D','X',  'D','D','X',  'X','X','X'],  // L-shape vàng (giữa + cạnh trái + cạnh trên)
          F: ['X','X','X',  'X','F','X',  'X','X','X'],  // tâm F xanh
          R: ['X','X','X',  'X','R','X',  'X','X','X'],  // tâm R đỏ
        }
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // Bước 5: Hoàn thành mặt vàng (Yellow Face / OLL)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'step5',
    phase: 5,
    title: 'Hoàn thành mặt vàng',
    subtitle: 'Yellow Face (Sune)',
    goal: 'Làm cho toàn bộ mặt trên có màu <strong>vàng hoàn toàn</strong>.',
    description:
      'Nhìn từ trên xuống, tìm viên góc đã có màu vàng đúng mặt. ' +
      'Đặt viên đó ở góc trên-phải-front, rồi áp dụng công thức cho đến khi mặt hoàn toàn vàng.',
    tip: '💡 Thực hiện công thức liên tục (2, 4, hoặc 6 lần) tại GÓC ĐÓ, không xoay cả cube giữa chừng!',
    color: '#e8c000',
    glow: '#ffd500',
    algorithms: [
      {
        name: 'Hoàn thành mặt vàng (Sune)',
        notation: "R U R' U R U2 R'",
        desc: 'Lặp công thức cho đến khi mặt U toàn vàng',
        // Mô phỏng: U đã có dấu + vàng nhưng 4 góc chưa vàng hết
        // Chỉ góc back-right (U[2]) đã vàng, các góc khác chưa
        svgState: {
          U: ['X','D','X',  'D','D','D',  'X','D','D'],  // + vàng + góc back-right vàng
          F: ['X','X','F',  'X','F','X',  'X','X','X'],  // tâm F, góc trên-phải F = xanh
          R: ['X','X','X',  'X','R','X',  'X','X','X'],  // tâm R đỏ
        }
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // Bước 6: Hoàn thành Rubik (PLL – Permute Last Layer)
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'step6',
    phase: 6,
    title: 'Hoàn thành Rubik',
    subtitle: 'Permute Last Layer',
    goal: 'Hoán vị các viên cạnh và góc về <strong>đúng vị trí</strong> để hoàn thành Rubik.',
    description:
      'Bước 6a: Hoán vị các viên góc – xoay mặt U cho đến khi 2 viên góc khớp vị trí màu. ' +
      'Bước 6b: Hoán vị các viên cạnh – dùng công thức để xoay 3 viên cạnh còn lại.',
    tip: '💡 Nếu không có góc nào cùng màu: chạy công thức 6a một lần rồi kiểm tra lại.',
    color: '#5588ff',
    glow: '#88aaff',
    algorithms: [
      {
        name: '6a – Hoán vị góc (CW)',
        notation: "R' F R' B2 R F' R' B2 R2",
        desc: 'Hoán vị 3 viên góc theo chiều kim đồng hồ',
        // Mô phỏng: U vàng hoàn toàn, góc F bên phải sai màu (2 góc phải đang đúng)
        svgState: {
          U: ['D','D','D',  'D','D','D',  'D','D','D'],  // U hoàn toàn vàng
          F: ['F','F','R',  'F','F','F',  'F','F','F'],  // góc trên-phải F sai màu (đang = R/đỏ)
          R: ['F','R','R',  'R','R','R',  'R','R','R'],  // góc trên-trái R sai màu (đang = F/xanh)
        }
      },
      {
        name: '6b – Hoán vị cạnh (3-cycle CW)',
        notation: "R2 U R U R' U' R' U' R' U R'",
        desc: 'Xoay 3 viên cạnh theo chiều kim đồng hồ (F→R→B)',
        // Mô phỏng: U vàng, góc đúng, nhưng cạnh giữa-trên F = đỏ (phải là xanh)
        svgState: {
          U: ['D','D','D',  'D','D','D',  'D','D','D'],  // U hoàn toàn vàng
          F: ['F','R','F',  'F','F','F',  'F','F','F'],  // cạnh trên-giữa F = đỏ (sai)
          R: ['R','F','R',  'R','R','R',  'R','R','R'],  // cạnh trên-giữa R = xanh (sai)
        }
      },
      {
        name: '6b – Hoán vị cạnh (3-cycle CCW)',
        notation: "R U' R U R U R U' R' U' R2",
        desc: 'Xoay 3 viên cạnh ngược chiều kim đồng hồ (F→B→R)',
        svgState: {
          U: ['D','D','D',  'D','D','D',  'D','D','D'],  // U hoàn toàn vàng
          F: ['F','R','F',  'F','F','F',  'F','F','F'],  // cạnh trên-giữa F sai
          R: ['R','F','R',  'R','R','R',  'R','R','R'],  // cạnh trên-giữa R sai
        }
      },
    ],
  },
];

/**
 * Lấy step theo id
 */
export function getStepById(id) {
  return TUTORIAL_STEPS.find(s => s.id === id) ?? null;
}
