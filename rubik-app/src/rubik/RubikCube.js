/**
 * RubikCube.js - Three.js 3D Mesh Manager
 *
 * Key fix (applyColors):
 *   Sau khi cubie bị xoay, quaternion của group thay đổi.
 *   Sticker ban đầu có local normal (0,1,0) giờ có thể đang nhìn về (1,0,0).
 *   => Phải transform local normal qua group.quaternion để biết sticker
 *      đang THỰC SỰ nằm ở mặt nào trong world space, rồi mới gọi getFaceIndex.
 */

import * as THREE from 'three';
import { gsap } from 'gsap';
import { FACE_COLORS } from './colors.js';
import { getFaceIndex, normalToFace, solvedState } from './coordinateMapper.js';

const GAP = 1.05;

// Local normals (trong không gian cubie) cho từng mặt
const FACE_NORMALS = [
  { nx: 1,  ny: 0,  nz: 0,  face: 'R' },
  { nx: -1, ny: 0,  nz: 0,  face: 'L' },
  { nx: 0,  ny: 1,  nz: 0,  face: 'U' },
  { nx: 0,  ny: -1, nz: 0,  face: 'D' },
  { nx: 0,  ny: 0,  nz: 1,  face: 'F' },
  { nx: 0,  ny: 0,  nz: -1, face: 'B' },
];

const MOVE_DEF = {
  R:  { axis: 'x', val:  1, dir: -1 },  // CW từ phải: front→up   (θ = -π/2)
  L:  { axis: 'x', val: -1, dir:  1 },  // CW từ trái: front→down (θ = +π/2)
  U:  { axis: 'y', val:  1, dir: -1 },  // CW từ trên: front→left (θ = -π/2)
  D:  { axis: 'y', val: -1, dir:  1 },  // CW từ dưới: front→right (θ = +π/2)
  F:  { axis: 'z', val:  1, dir: -1 },  // CW từ trước: top→right  (θ = -π/2)
  B:  { axis: 'z', val: -1, dir:  1 },  // CW từ sau: top→left(world) (θ = +π/2)
};


export class RubikCube {
  constructor(scene) {
    this.scene = scene;
    this.cubies = [];
    this.isAnimating = false;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this._buildCubies();
  }

  // ─── Build ─────────────────────────────────────────────────────────────────

  _buildCubies() {
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          const cubie = this._createCubie(x, y, z);
          this.cubies.push(cubie);
          this.group.add(cubie.group);
        }
      }
    }
    this.applyColors(solvedState());
  }

  _createCubie(x, y, z) {
    const group = new THREE.Group();
    group.position.set(x * GAP, y * GAP, z * GAP);

    // Thân cubie đen
    const bodyGeo = new THREE.BoxGeometry(1.0, 1.0, 1.0);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d0d,
      roughness: 0.9,
      metalness: 0.1,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, Array(6).fill(bodyMat));
    group.add(bodyMesh);

    // Stickers – BoxGeometry mỏng, sắc nét hơn PlaneGeometry
    const stickerMeshes = {};
    const stickerT = 0.025;
    const stickerW = 0.80;

    FACE_NORMALS.forEach(({ nx, ny, nz, face }) => {
      const isOuter =
        (face === 'R' && x === 1)  || (face === 'L' && x === -1) ||
        (face === 'U' && y === 1)  || (face === 'D' && y === -1) ||
        (face === 'F' && z === 1)  || (face === 'B' && z === -1);
      if (!isOuter) return;

      let geo;
      if (nx !== 0) geo = new THREE.BoxGeometry(stickerT, stickerW, stickerW);
      else if (ny !== 0) geo = new THREE.BoxGeometry(stickerW, stickerT, stickerW);
      else geo = new THREE.BoxGeometry(stickerW, stickerW, stickerT);

      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.25,
        metalness: 0.05,
      });

      const mesh = new THREE.Mesh(geo, mat);
      const offset = 0.5 + stickerT / 2;
      mesh.position.set(nx * offset, ny * offset, nz * offset);

      // 🔑 Lưu local normal gốc để dùng trong applyColors
      mesh.userData = { localNormal: new THREE.Vector3(nx, ny, nz) };

      group.add(mesh);
      stickerMeshes[face] = mesh;
    });

    group.userData = { gx: x, gy: y, gz: z };
    return { group, stickerMeshes };
  }

  // ─── Áp màu từ state54 ─────────────────────────────────────────────────────
  //
  // FIX: Không dùng face key gốc. Thay vào đó:
  //   1. Lấy world quaternion của cubie group
  //   2. Xoay local normal của sticker qua quaternion đó
  //   3. Làm tròn về trục closest → biết sticker đang "nhìn" về mặt nào
  //   4. Gọi getFaceIndex(pos, worldFace) để lấy màu đúng
  //
  applyColors(state54) {
    this._state54 = [...state54];

    // Vector tái sử dụng để tránh GC
    const groupNormal = new THREE.Vector3();
    const groupQuat   = new THREE.Quaternion();

    this.cubies.forEach(({ group, stickerMeshes }) => {
      // Vị trí grid (tọa độ integer space) của cubie này
      const pos = new THREE.Vector3(
        Math.round(group.userData.gx),
        Math.round(group.userData.gy),
        Math.round(group.userData.gz),
      );

      // Lấy quaternion của cubie (local space của CUBE GROUP)
      // KHÔNG dùng getWorldQuaternion, nếu không việc Lật toàn bộ khối 180 độ 
      // sẽ làm hỏng ánh xạ và khiến màu tự "nhảy" trở lại mặt định!
      groupQuat.copy(group.quaternion);

      Object.values(stickerMeshes).forEach((mesh) => {
        // 1. Lấy local normal gốc của sticker này
        const { localNormal } = mesh.userData;

        // 2. Transform sang không gian của CUBE GROUP
        groupNormal.copy(localNormal).applyQuaternion(groupQuat);

        // 3. Làm tròn về trục gần nhất
        const wx = Math.round(groupNormal.x);
        const wy = Math.round(groupNormal.y);
        const wz = Math.round(groupNormal.z);

        // 4. Map sang tên mặt
        const currentFace = normalToFace(wx, wy, wz);
        if (!currentFace) return;

        // 5. Tra index trong mảng 54 theo VỊ TRÍ + MẶT THỰC TẾ
        const idx = getFaceIndex(pos, currentFace);
        if (idx >= 0 && idx < state54.length) {
          const colorKey = state54[idx];
          mesh.material.color.setHex(FACE_COLORS[colorKey] ?? FACE_COLORS.X);
        }
      });
    });
  }

  // ─── Xoay mặt – Pivot Group + GSAP ────────────────────────────────────────

  rotateFace(move, newState54, onComplete) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    const base = move.replace("'", '').replace('2', '');
    const def = MOVE_DEF[base];
    if (!def) { this.isAnimating = false; return; }

    const isPrime  = move.includes("'");
    const isDouble = move.includes('2');
    const angle    = (Math.PI / 2) * def.dir * (isPrime ? -1 : 1) * (isDouble ? 2 : 1);
    const duration = isDouble ? 0.4 : 0.28;

    // 1. Tạo pivot trong group
    const pivot = new THREE.Group();
    this.group.add(pivot);

    // 2. Filter 9 cubies thuộc mặt
    const selected = this.cubies.filter(({ group }) =>
      Math.round(group.userData['g' + def.axis]) === def.val
    );

    // 3. Gom vào pivot
    selected.forEach(({ group }) => pivot.attach(group));

    // 4. GSAP tween – power2.inOut
    const tweenTarget = { angle: 0 };
    gsap.to(tweenTarget, {
      angle,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        pivot.rotation[def.axis] = tweenTarget.angle;
      },
      onComplete: () => {
        // 5. Detach + snap
        selected.forEach(({ group }) => {
          this.group.attach(group);

          // Snap vị trí về grid
          group.position.x = Math.round(group.position.x / GAP) * GAP;
          group.position.y = Math.round(group.position.y / GAP) * GAP;
          group.position.z = Math.round(group.position.z / GAP) * GAP;

          group.userData.gx = Math.round(group.position.x / GAP);
          group.userData.gy = Math.round(group.position.y / GAP);
          group.userData.gz = Math.round(group.position.z / GAP);

          // Snap quaternion về 90° boundaries
          const q = group.quaternion;
          q.x = Math.round(q.x * 2) / 2;
          q.y = Math.round(q.y * 2) / 2;
          q.z = Math.round(q.z * 2) / 2;
          q.w = Math.round(q.w * 2) / 2;
          q.normalize();
        });

        // 6. Xóa pivot
        this.group.remove(pivot);

        // 7. Áp màu – lúc này quaternion đã snap, worldNormal sẽ chính xác
        this.applyColors(newState54);

        this.isAnimating = false;
        onComplete?.();
      },
    });
  }

  // ─── Dispose ───────────────────────────────────────────────────────────────

  dispose() {
    this.scene.remove(this.group);
    this.cubies.forEach(({ group }) => {
      group.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material.dispose();
        }
      });
    });
    this.cubies = [];
  }
}
