/**
 * RubikViewer.jsx – Three.js canvas component
 * Wraps RubikCube engine + OrbitControls + lighting
 * Exposes rotateFace(move, newState54) qua forwardRef + useImperativeHandle
 */

import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RubikCube } from '../rubik/RubikCube.js';

const RubikViewer = forwardRef(function RubikViewer({ onReady }, ref) {
  const mountRef = useRef(null);
  const stateRef = useRef({});

  useImperativeHandle(ref, () => ({
    rotateFace: (move, newState54, onComplete) => {
      stateRef.current.cube?.rotateFace(move, newState54, onComplete);
    },
    isAnimating: () => stateRef.current.cube?.isAnimating ?? false,
    resetColors: (state54) => {
      stateRef.current.cube?.applyColors(state54);
    },
  }));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // ── Scene setup ────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d0d1a);

    // Subtle fog
    scene.fog = new THREE.Fog(0x0d0d1a, 12, 25);

    // ── Camera ────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );
    camera.position.set(5.5, 4.5, 5.5);
    camera.lookAt(0, 0, 0);

    // ── Renderer ──────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // ── Lighting ──────────────────────────────────────────────────────
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight1.position.set(6, 10, 6);
    dirLight1.castShadow = true;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x8899ff, 0.5);
    dirLight2.position.set(-5, -3, -4);
    scene.add(dirLight2);

    // Subtle point light từ trước để sticker bắt sáng
    const pointLight = new THREE.PointLight(0xffffff, 0.8, 20);
    pointLight.position.set(3, 2, 5);
    scene.add(pointLight);

    // ── OrbitControls ────────────────────────────────────────────────
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 5;
    controls.maxDistance = 14;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;

    // Dừng auto-rotate khi user tương tác
    controls.addEventListener('start', () => { controls.autoRotate = false; });

    // ── Rubik Cube ────────────────────────────────────────────────────
    const cube = new RubikCube(scene);
    stateRef.current.cube = cube;

    onReady?.();

    // ── Resize Observer ───────────────────────────────────────────────
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // ── Animation Loop ────────────────────────────────────────────────
    let animId;
    function animate() {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    // ── Cleanup ───────────────────────────────────────────────────────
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

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '100%' }}
    />
  );
});

export default RubikViewer;
