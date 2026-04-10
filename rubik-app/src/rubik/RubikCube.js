/**
 * RubikCube.js - Three.js 3D Mesh Manager
 *
 * 1. Tao 26 cubie mesh (MeshStandardMaterial)
 * 2. Ap mau tu state54 thong qua coordinateMapper
 * 3. Xoay mat bang Pivot Group pattern + GSAP animation
 *    -> Sau xoay: detach cubies, snap position, xoa pivot
 *    -> Tranh hoan toan loi "loan toa do" / gimbal lock
 */

import * as THREE from 'three';
import { gsap } from 'gsap';
import { FACE_COLORS } from './colors.js';
import { getFaceIndex, solvedState } from './coordinateMapper.js';

const GAP = 1.05;

const FACE_NORMALS = [
  { nx: 1,  ny: 0,  nz: 0,  face: 'R' },
  { nx: -1, ny: 0,  nz: 0,  face: 'L' },
  { nx: 0,  ny: 1,  nz: 0,  face: 'U' },
  { nx: 0,  ny: -1, nz: 0,  face: 'D' },
  { nx: 0,  ny: 0,  nz: 1,  face: 'F' },
  { nx: 0,  ny: 0,  nz: -1, face: 'B' },
];

const MOVE_DEF = {
  R:  { axis: 'x', val:  1, dir:  1 },
  L:  { axis: 'x', val: -1, dir: -1 },
  U:  { axis: 'y', val:  1, dir:  1 },
  D:  { axis: 'y', val: -1, dir: -1 },
  F:  { axis: 'z', val:  1, dir:  1 },
  B:  { axis: 'z', val: -1, dir: -1 },
};

export class RubikCube {
  constructor(scene) {
    this.scene = scene;
    this.cubies = [];
    this.isAnimating = false;
    this._buildCubies();
  }

  _buildCubies() {
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          const cubie = this._createCubie(x, y, z);
          this.cubies.push(cubie);
          this.scene.add(cubie.group);
        }
      }
    }
    this.applyColors(solvedState());
  }

  _createCubie(x, y, z) {
    const group = new THREE.Group();
    group.position.set(x * GAP, y * GAP, z * GAP);

    // Than cubie den
    const bodyGeo = new THREE.BoxGeometry(1.0, 1.0, 1.0);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d0d,
      roughness: 0.9,
      metalness: 0.1,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, Array(6).fill(bodyMat));
    group.add(bodyMesh);

    // Stickers - BoxGeometry mong (day = 0.025) thay PlaneGeometry
    // De tranh z-fighting va render sac net hon
    const stickerMeshes = {};
    const stickerT = 0.025; // do day sticker
    const stickerW = 0.80;  // chieu rong/cao sticker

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
      mesh.userData = { face };
      group.add(mesh);
      stickerMeshes[face] = mesh;
    });

    group.userData = { gx: x, gy: y, gz: z };
    return { group, stickerMeshes };
  }

  // Ap mau tu state54
  applyColors(state54) {
    this._state54 = [...state54];
    this.cubies.forEach(({ group, stickerMeshes }) => {
      const pos = new THREE.Vector3(
        Math.round(group.userData.gx),
        Math.round(group.userData.gy),
        Math.round(group.userData.gz),
      );
      Object.entries(stickerMeshes).forEach(([face, mesh]) => {
        const idx = getFaceIndex(pos, face);
        if (idx >= 0) {
          const colorKey = state54[idx];
          mesh.material.color.setHex(FACE_COLORS[colorKey] ?? FACE_COLORS.X);
        }
      });
    });
  }

  // Xoay mat voi Pivot Group pattern + GSAP
  rotateFace(move, newState54, onComplete) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    const base = move.replace("'", '').replace('2', '');
    const def = MOVE_DEF[base];
    if (!def) { this.isAnimating = false; return; }

    const isPrime = move.includes("'");
    const isDouble = move.includes('2');
    const angle = (Math.PI / 2) * def.dir * (isPrime ? -1 : 1) * (isDouble ? 2 : 1);
    const duration = isDouble ? 0.4 : 0.28;

    // 1. Tao pivot tam thoi
    const pivot = new THREE.Group();
    this.scene.add(pivot);

    // 2. Tim 9 cubies thuoc mat nay
    const selected = this.cubies.filter(({ group }) => {
      const val = Math.round(group.userData['g' + def.axis]);
      return val === def.val;
    });

    // 3. Gom vao pivot
    selected.forEach(({ group }) => pivot.attach(group));

    // 4. GSAP tween voi power2.inOut (easeInOutCubic)
    const tweenTarget = { angle: 0 };
    gsap.to(tweenTarget, {
      angle,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        pivot.rotation[def.axis] = tweenTarget.angle;
      },
      onComplete: () => {
        // 5. Detach cubies + snap positions
        selected.forEach(({ group }) => {
          this.scene.attach(group);

          group.position.x = Math.round(group.position.x / GAP) * GAP;
          group.position.y = Math.round(group.position.y / GAP) * GAP;
          group.position.z = Math.round(group.position.z / GAP) * GAP;

          group.userData.gx = Math.round(group.position.x / GAP);
          group.userData.gy = Math.round(group.position.y / GAP);
          group.userData.gz = Math.round(group.position.z / GAP);

          // Snap quaternion ve 90 do
          const q = group.quaternion;
          q.x = Math.round(q.x * 2) / 2;
          q.y = Math.round(q.y * 2) / 2;
          q.z = Math.round(q.z * 2) / 2;
          q.w = Math.round(q.w * 2) / 2;
          q.normalize();
        });

        // 6. Xoa pivot
        this.scene.remove(pivot);

        // 7. Ap lai mau tu newState54
        this.applyColors(newState54);

        this.isAnimating = false;
        onComplete?.();
      },
    });
  }

  dispose() {
    this.cubies.forEach(({ group }) => {
      this.scene.remove(group);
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
