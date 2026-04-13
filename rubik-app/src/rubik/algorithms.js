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
 */
export const TUTORIAL_STEPS = [
  {
    id: 'step1',
    phase: 1,
    title: 'Dấu cộng trắng',
    subtitle: 'White Cross',
    goal: 'Tạo dấu <strong>+</strong> màu trắng trên mặt trắng, các viên cạnh phải khớp màu với tầng giữa bên cạnh.',
    description:
      'Xoay mặt trên (U) để đưa viên cạnh trắng lên trên, sau đó xoay mặt đó xuống đúng vị trí. ' +
      'Nếu viên cạnh đang ở tầng giữa hoặc tầng dưới, dùng các công thức bên dưới.',
    tip: '💡 Mục tiêu: 4 viên cạnh trắng khớp màu với 4 trung tâm xung quanh.',
    color: '#c8c8c8',
    glow: '#ffffff',
    algorithms: [
      {
        name: 'Đưa cạnh trắng từ tầng dưới lên',
        notation: "F' U L' U'",
        desc: 'Khi viên cạnh trắng ở tầng dưới, mặt F',
        svgState: {
          U: ['X','X','X', 'X','U','X', 'X','X','X'],
          F: ['X','X','X', 'X','F','X', 'X','U','X'],
          R: ['X','X','X', 'X','R','X', 'X','X','X']
        }
      },
      {
        name: 'Đưa cạnh trắng từ tầng giữa lên',
        notation: "U R U'",
        desc: 'Khi viên cạnh nằm ở tầng giữa bên phải',
        svgState: {
          U: ['X','X','X', 'X','U','X', 'X','X','X'],
          F: ['X','X','X', 'X','F','U', 'X','X','X'],
          R: ['X','X','X', 'F','R','X', 'X','X','X']
        }
      },
    ],
  },

  {
    id: 'step2',
    phase: 2,
    title: 'Hoàn thiện tầng 1',
    subtitle: 'First Layer Corners',
    goal: 'Đưa 4 viên <strong>góc trắng</strong> vào đúng vị trí để hoàn thiện tầng đầu tiên.',
    description:
      'Tìm viên góc có màu trắng. Xoay tầng dưới (D) để đưa nó ngay dưới khoảng trống cần điền, ' +
      'rồi dùng một trong các công thức sau.',
    tip: '💡 Không được xoay mặt U khi làm bước này — chỉ xoay tầng dưới D!',
    color: '#e8e8e8',
    glow: '#ffffff',
    algorithms: [
      {
        name: 'Góc trắng ở mặt D, hướng phải',
        notation: "R' D' R D",
        desc: 'Lặp lại cho đến khi viên vào đúng chỗ',
        svgState: {
          U: ['X','X','X', 'X','U','U', 'X','U','X'], // Đã có cross
          F: ['X','X','F', 'X','F','X', 'X','X','X'],
          R: ['X','X','X', 'X','R','X', 'U','X','X']  // White facing right on D layer
        }
      },
      {
        name: 'Góc trắng ở mặt phải',
        notation: "R' D' R",
        desc: 'Khi màu trắng đang nhìn vào mặt phải',
        svgState: {
          U: ['X','X','X', 'X','U','U', 'X','U','X'],
          F: ['X','X','F', 'X','F','X', 'X','X','X'],
          R: ['X','X','X', 'X','R','X', 'U','X','X']
        }
      },
      {
        name: 'Góc trắng ở mặt front',
        notation: "F D F'",
        desc: 'Khi màu trắng đang nhìn vào mặt front',
        svgState: {
          U: ['X','X','X', 'X','U','U', 'X','U','X'],
          F: ['X','X','F', 'X','F','X', 'X','X','U'], // White facing front on D layer
          R: ['F','X','X', 'X','R','X', 'X','X','X']
        }
      },
    ],
  },

  {
    id: 'step3',
    phase: 3,
    title: 'Hoàn thiện tầng 2',
    subtitle: 'Second Layer Edges',
    goal: 'Đưa 4 viên <strong>cạnh tầng giữa</strong> (không có màu vàng) vào đúng vị trí.',
    description:
      'Lật ngược Rubik để mặt trắng xuống dưới. Tìm viên cạnh không có màu vàng trong tầng trên (U), ' +
      'xoay U đến khi nó thẳng hàng với trung tâm. Dùng công thức phải hoặc trái.',
    tip: '💡 Nhìn màu của viên cạnh — nếu nó cần đi sang phải, dùng công thức Right. Ngược lại dùng công thức Left.',
    color: '#ff8844',
    glow: '#ffaa66',
    algorithms: [
      {
        name: 'Công thức Right (đưa cạnh sang phải)',
        notation: "U R U' R' U' F' U F",
        desc: 'Khi viên cần đi vào khe bên phải',
        svgState: {
          U: ['U','U','U', 'U','U','U', 'U','U','U'], 
          F: ['F','F','F', 'X','F','X', 'X','F','X'],
          R: ['R','X','X', 'R','R','X', 'R','X','X']  
        }
      },
      {
        name: 'Công thức Left (đưa cạnh sang trái)',
        notation: "U' L' U L U F U' F'",
        desc: 'Khi viên cần đi vào khe bên trái',
        svgState: {
          U: ['U','U','U', 'U','U','U', 'U','U','U'],
          F: ['L','L','L', 'X','L','X', 'X','X','X'], 
          R: ['F','X','X', 'F','F','F', 'F','X','X']
        }
      },
    ],
  },

  {
    id: 'step4',
    phase: 4,
    title: 'Dấu cộng vàng',
    subtitle: 'Yellow Cross',
    goal: 'Tạo dấu <strong>+</strong> màu vàng trên mặt vàng (tầng trên).',
    description:
      'Nhìn mặt trên (U). Nếu đã có hình dấu cộng → bỏ qua. ' +
      'Nếu chưa, nhận biết hình dạng hiện tại (chám, L-shape, đường thẳng) và áp dụng công thức.',
    tip: '💡 Trường hợp: Chấm (0 cạnh vàng) → 3 lần | L-shape → 2 lần | Đường thẳng → 1 lần',
    color: '#e8c000',
    glow: '#ffd500',
    algorithms: [
      {
        name: 'Công thức chữ thập vàng',
        notation: "F R U R' U' F'",
        desc: 'Lặp đến khi xuất hiện dấu + vàng trên mặt U.',
        svgState: {
          U: ['X','D','X', 'D','D','X', 'X','X','X'], // L shape yellow on top
          F: ['X','X','X', 'X','F','X', 'X','X','X'],
          R: ['X','X','X', 'X','L','X', 'X','X','X']
        }
      },
    ],
  },

  {
    id: 'step5',
    phase: 5,
    title: 'Hoàn thành mặt vàng',
    subtitle: 'Yellow Face',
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
        svgState: {
          U: ['D','D','D', 'D','D','D', 'D','D','D'], // Cross solved
          F: ['X','X','F', 'X','F','X', 'X','X','X'], // Corner yellow facing front right (so Green on front)
          R: ['X','X','X', 'X','L','X', 'X','X','X']
        }
      },
    ],
  },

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
        desc: 'Hoán vị 3 viên góc',
        svgState: {
          U: ['D','D','D', 'D','D','D', 'D','D','D'],
          F: ['F','F','L', 'F','F','F', 'F','F','F'], // Corners not matching: Top-Right is Orange
          R: ['L','L','F', 'L','L','L', 'L','L','L']  // Top-Right is Green
        }
      },
      {
        name: '6b – Hoán vị cạnh (3-cycle CW)',
        notation: "R2 U R U R' U' R' U' R' U R'",
        desc: 'Xoay 3 viên cạnh theo chiều kim đồng hồ',
        svgState: {
          U: ['D','D','D', 'D','D','D', 'D','D','D'],
          F: ['F','L','F', 'F','F','F', 'F','F','F'], // Edge not matching (Orange edge on Front)
          R: ['L','F','L', 'L','L','L', 'L','L','L']  // (Green edge on Orange Fce)
        }
      },
      {
        name: '6b – Hoán vị cạnh (3-cycle CCW)',
        notation: "R U' R U R U R U' R' U' R2",
        desc: 'Xoay 3 viên cạnh ngược chiều',
        svgState: {
          U: ['D','D','D', 'D','D','D', 'D','D','D'],
          F: ['F','L','F', 'F','F','F', 'F','F','F'], 
          R: ['L','F','L', 'L','L','L', 'L','L','L']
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
