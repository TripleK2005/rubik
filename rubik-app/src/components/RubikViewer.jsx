/**
 * RubikViewer.jsx – Three.js canvas + camera-relative face map
 *
 * Mỗi khi camera thay đổi (OrbitControls), tính toán faceMap:
 *   faceMap['F'] = absolute face hiện đang "đối diện" với camera
 *   faceMap['R'] = absolute face hiện đang "bên phải" camera
 *   ... etc.
 * → Cho phép ControlPanel dispatch đúng move tuyệt đối dù cube đang nhìn từ góc nào.
 */

import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RubikCube } from '../rubik/RubikCube.js';
import gsap from 'gsap';

// ─── Face Map Computation ──────────────────────────────────────────────────

const FACE_NORMALS_VEC = {
  U: new THREE.Vector3(0, 1, 0),
  D: new THREE.Vector3(0, -1, 0),
  R: new THREE.Vector3(1, 0, 0),
  L: new THREE.Vector3(-1, 0, 0),
  F: new THREE.Vector3(0, 0, 1),
  B: new THREE.Vector3(0, 0, -1),
};
const OPPOSITE_FACE = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };

function findBestFace(dir, exclude) {
  let best = null, bestDot = -Infinity;
  for (const [face, normal] of Object.entries(FACE_NORMALS_VEC)) {
    if (exclude.has(face)) continue;
    const dot = normal.dot(dir);
    if (dot > bestDot) { bestDot = dot; best = face; }
  }
  return best;
}

function computeFaceMap(camera, cubeGroup) {
  const toCamera = camera.position.clone().normalize();
  const camRight = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
  const camUp = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();

  // Bước đột phá: Tính toán mặt tuỳ thuộc vào góc xoay của toàn bộ khối Cube (ví dụ khi bị lật)
  if (cubeGroup) {
    const invQuat = cubeGroup.quaternion.clone().invert();
    toCamera.applyQuaternion(invQuat);
    camRight.applyQuaternion(invQuat);
    camUp.applyQuaternion(invQuat);
  }

  // 1. Front = mặt aligned nhất với hướng từ cube → camera
  const vF = findBestFace(toCamera, new Set());
  const exFB = new Set([vF, OPPOSITE_FACE[vF]]);

  // 2. Up = mặt aligned nhất với camera up (loại trừ F/B)
  const vU = findBestFace(camUp, exFB);
  const exAll = new Set([...exFB, vU, OPPOSITE_FACE[vU]]);

  // 3. Right = mặt aligned nhất với camera right (loại trừ F/B/U/D)
  const vR = findBestFace(camRight, exAll);

  return {
    F: vF, B: OPPOSITE_FACE[vF],
    U: vU, D: OPPOSITE_FACE[vU],
    R: vR, L: OPPOSITE_FACE[vR],
  };
}

// ─── Component ─────────────────────────────────────────────────────────────

const RubikViewer = forwardRef(function RubikViewer({ onCameraChange }, ref) {
  const mountRef = useRef(null);
  const stateRef = useRef({});

  useImperativeHandle(ref, () => ({
    rotateFace: (move, newState54, speed, onComplete) => {
      stateRef.current.cube?.rotateFace(move, newState54, speed, onComplete);
    },
    isAnimating: () => stateRef.current.cube?.isAnimating ?? false,
    resetColors: (state54) => {
      stateRef.current.cube?.applyColors(state54);
    },
    resetGeometry: (state54) => {
      stateRef.current.cube?.resetGeometry(state54);
    },
    get cube() {
      return stateRef.current.cube;
    },
    flipCube() {
      const displayGroup = stateRef.current.cube?.displayGroup;
      if (!displayGroup) return;
      gsap.to(displayGroup.rotation, {
        x: displayGroup.rotation.x + Math.PI,
        duration: 0.5,
        ease: 'power2.inOut',
        onUpdate: () => onCameraChange?.(computeFaceMap(stateRef.current.camera, displayGroup)),
        onComplete: () => onCameraChange?.(computeFaceMap(stateRef.current.camera, displayGroup))
      });
    },
    highlightCubies(positions) {
      stateRef.current.cube?.highlightCubies(positions);
    },
    clearHighlight() {
      stateRef.current.cube?.clearHighlight();
    }
  }));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // ── Scene ──────────────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d0d1a);
    scene.fog = new THREE.Fog(0x0d0d1a, 12, 25);

    // ── Camera ─────────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );
    camera.position.set(5.5, 4.5, 5.5);
    camera.lookAt(0, 0, 0);
    stateRef.current.camera = camera;

    // ── Renderer ───────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // ── Lighting ───────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    const dir1 = new THREE.DirectionalLight(0xffffff, 1.8);
    dir1.position.set(6, 10, 6);
    scene.add(dir1);

    const dir2 = new THREE.DirectionalLight(0x8899ff, 0.5);
    dir2.position.set(-5, -3, -4);
    scene.add(dir2);

    const pt = new THREE.PointLight(0xffffff, 0.8, 20);
    pt.position.set(3, 2, 5);
    scene.add(pt);

    // ── OrbitControls (Chuẩn, dễ điều khiển nhất) ─────────
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 5;
    controls.maxDistance = 14;
    controls.enablePan = false;
    // Cho phép nhìn full từ trên xuống dưới (đè min/max polar angle mặt định)
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;

    controls.addEventListener('change', () => {
      onCameraChange?.(computeFaceMap(camera, stateRef.current.cube?.displayGroup));
    });

    // ── Rubik Cube ─────────────────────────────────────────────────────────
    const cube = new RubikCube(scene);
    stateRef.current.cube = cube;

    // Gửi faceMap ban đầu
    onCameraChange?.(computeFaceMap(camera, cube.displayGroup));

    // ── Resize ─────────────────────────────────────────────────────────────
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // ── Render Loop ────────────────────────────────────────────────────────
    let animId;
    function animate() {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    // ── Cleanup ────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      cube.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
      stateRef.current = {};
    };
  }, []);

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />;
});

export default RubikViewer;
