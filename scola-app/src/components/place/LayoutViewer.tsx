'use client';

import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ZONE_META, type LayoutZone, type PlaceLayout } from '@/lib/layout';

const Wrap = styled.div<{ $height: number }>`
  position: relative;
  width: 100%;
  height: ${({ $height }) => $height}px;
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  background: #FBF6EC;
  canvas { display: block; width: 100%; height: 100%; touch-action: none; }
`;

const Tabs = styled.div`
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  display: flex;
  gap: 6px;
  overflow-x: auto;
  z-index: 1;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  button {
    flex-shrink: 0;
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    background: rgba(255, 255, 255, 0.92);
    color: #424242;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
  }
  button[aria-pressed='true'] { background: #0D0D0D; color: white; }
`;

const Tools = styled.div`
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  z-index: 1;
  button {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.95);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
    color: #424242;
    font-size: 18px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const WheelHint = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(13, 13, 13, 0.78);
  color: white;
  font-size: 13px;
  font-weight: 600;
  pointer-events: none;
  z-index: 2;
`;

const Info = styled.div`
  position: absolute;
  left: 10px;
  bottom: 10px;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(13, 13, 13, 0.85);
  color: white;
  font-size: 13px;
  font-weight: 700;
  pointer-events: none;
  span { font-weight: 400; color: rgba(255, 255, 255, 0.7); margin-left: 6px; }
`;

function waterColor(z: LayoutZone) {
  if (z.color) return new THREE.Color(z.color);
  if (z.type === 'pool' && (z.temp == null || z.temp < 30)) return new THREE.Color(z.temp == null ? '#6FB7D6' : '#4A90D9');
  if (z.type === 'cold') return new THREE.Color('#4A90D9');
  if (z.type === 'outdoor') return new THREE.Color('#5FB3A1');
  const t = Math.min(1, Math.max(0, ((z.temp ?? 40) - 36) / 9));
  return new THREE.Color('#F2A65A').lerp(new THREE.Color('#D9432F'), t);
}

function labelSprite(text: string) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const font = 'bold 44px "IBM Plex Sans KR", sans-serif';
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 48;
  canvas.width = w;
  canvas.height = 76;
  ctx.font = font;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.roundRect(0, 0, w, 76, 38);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 24, 40);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }));
  sprite.scale.set((w / 76) * 0.55, 0.55, 1);
  sprite.renderOrder = 10;
  return sprite;
}

function box(w: number, h: number, d: number, color: THREE.ColorRepresentation, opacity = 1) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85, transparent: opacity < 1, opacity });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}

function buildZone(z: LayoutZone) {
  const meta = ZONE_META[z.type];
  const group = new THREE.Group();
  if (!meta) return group;
  const color = z.color ?? meta.color;
  if (meta.kind === 'pool') {
    const rim = box(z.w, 0.5, z.h, '#E6DFD1');
    rim.position.y = 0.25;
    const water = box(Math.max(0.2, z.w - 0.3), 0.06, Math.max(0.2, z.h - 0.3), waterColor(z), 0.88);
    water.position.y = 0.48;
    group.add(rim, water);
  } else if (meta.kind === 'room') {
    const floor = box(z.w, 0.08, z.h, new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35));
    floor.position.y = 0.04;
    group.add(floor);
    const wallH = meta.wall ?? 1;
    const t = 0.12;
    const wallColor = new THREE.Color(color).multiplyScalar(0.85);
    const door = z.door ?? 's';
    const sides: { side: string; along: 'x' | 'z'; len: number; x: number; z: number }[] = [
      { side: 'n', along: 'x', len: z.w, x: 0, z: -z.h / 2 + t / 2 },
      { side: 's', along: 'x', len: z.w, x: 0, z: z.h / 2 - t / 2 },
      { side: 'w', along: 'z', len: z.h, x: -z.w / 2 + t / 2, z: 0 },
      { side: 'e', along: 'z', len: z.h, x: z.w / 2 - t / 2, z: 0 },
    ];
    sides.forEach((s) => {
      const pieces = door === s.side && s.len > 1.2
        ? [{ len: (s.len - 1) / 2, off: -((s.len - 1) / 4 + 0.5) }, { len: (s.len - 1) / 2, off: (s.len - 1) / 4 + 0.5 }]
        : [{ len: s.len, off: 0 }];
      pieces.forEach((p) => {
        const wall = s.along === 'x' ? box(p.len, wallH, t, wallColor) : box(t, wallH, p.len, wallColor);
        wall.position.set(s.x + (s.along === 'x' ? p.off : 0), wallH / 2, s.z + (s.along === 'z' ? p.off : 0));
        group.add(wall);
      });
    });
  } else if (meta.kind === 'area') {
    const pad = box(z.w, 0.14, z.h, new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.2));
    pad.position.y = 0.07;
    group.add(pad);
  } else if (z.type === 'stairs') {
    const steps = 5;
    for (let i = 0; i < steps; i++) {
      const step = box(z.w, 0.2 * (i + 1), z.h / steps, color);
      step.position.set(0, 0.1 * (i + 1), -z.h / 2 + (z.h / steps) * (i + 0.5));
      group.add(step);
    }
  } else {
    const mat = box(z.w, 0.06, z.h, color);
    mat.position.y = 0.03;
    group.add(mat);
  }
  group.traverse((o) => { o.userData.zone = z; });
  const text = (z.label || meta.label) + (z.temp != null ? ` ${z.temp}°` : '');
  const label = labelSprite(text);
  label.position.y = meta.kind === 'room' ? (meta.wall ?? 1) + 0.7 : 1.2;
  group.add(label);
  group.position.set(z.x + z.w / 2, 0, z.y + z.h / 2);
  return group;
}

export default function LayoutViewer({ layout, floor: initialFloor = 0, height = 360, wheelZoom = false }: { layout: PlaceLayout; floor?: number; height?: number; wheelZoom?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [floor, setFloor] = useState(initialFloor);
  const [picked, setPicked] = useState<LayoutZone | null>(null);
  const viewRef = useRef<{ key: string; pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const camRef = useRef<{ zoom: (factor: number) => void; reset: () => void } | null>(null);
  const [wheelHint, setWheelHint] = useState(false);
  const current = layout.floors[Math.min(floor, layout.floors.length - 1)];

  useEffect(() => { setFloor(initialFloor); }, [initialFloor]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !current) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor('#FBF6EC');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#ffffff', '#d8cfbf', 1.6));
    const sun = new THREE.DirectionalLight('#ffffff', 1.4);
    sun.position.set(-10, 20, 12);
    scene.add(sun);

    const zones = current.zones ?? [];
    const minX = 0, minY = 0;
    const maxX = current.w ?? Math.max(4, ...zones.map((z) => z.x + z.w));
    const maxY = current.h ?? Math.max(4, ...zones.map((z) => z.y + z.h));
    const cx = (minX + maxX) / 2, cz = (minY + maxY) / 2, span = Math.max(maxX - minX, maxY - minY, 6);

    const pad = current.w ? 0 : 2;
    const ground = box(maxX - minX + pad, 0.1, maxY - minY + pad, '#F1E7D6');
    ground.position.set(cx, -0.05, cz);
    scene.add(ground);
    const pickables: THREE.Object3D[] = [];
    zones.forEach((z) => {
      const g = buildZone(z);
      scene.add(g);
      g.traverse((o) => { if ((o as THREE.Mesh).isMesh) pickables.push(o); });
    });

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
    camera.position.set(cx - span * 0.35, span * 0.95, cz + span * 1.05);
    const home = { pos: camera.position.clone(), target: new THREE.Vector3(cx, 0, cz) };
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(home.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.rotateSpeed = 0.5;
    controls.zoomSpeed = 0.7;
    controls.panSpeed = 0.7;
    controls.screenSpacePanning = false;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = 1.15;
    controls.minDistance = 4;
    controls.maxDistance = span * 2.5;
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    const halfX = (maxX - minX) / 2 + 2, halfZ = (maxY - minY) / 2 + 2;
    controls.addEventListener('change', () => {
      const t = controls.target;
      const nx = Math.min(cx + halfX, Math.max(cx - halfX, t.x)), nz = Math.min(cz + halfZ, Math.max(cz - halfZ, t.z));
      if (nx !== t.x || nz !== t.z || t.y !== 0) {
        camera.position.x += nx - t.x; camera.position.z += nz - t.z; camera.position.y -= t.y;
        t.set(nx, 0, nz);
      }
    });
    camRef.current = {
      zoom: (factor) => {
        const offset = camera.position.clone().sub(controls.target);
        const len = Math.min(controls.maxDistance, Math.max(controls.minDistance, offset.length() * factor));
        camera.position.copy(controls.target).add(offset.setLength(len));
      },
      reset: () => {
        camera.position.copy(home.pos);
        controls.target.copy(home.target);
      },
    };
    let hintTimer = 0;
    const onWheel = (e: WheelEvent) => {
      if (wheelZoom || e.ctrlKey || e.metaKey) return;
      e.stopPropagation();
      setWheelHint(true);
      window.clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => setWheelHint(false), 1200);
    };
    host.addEventListener('wheel', onWheel, { capture: true });
    const viewKey = `${floor}:${current.w ?? ''}x${current.h ?? ''}`;
    if (viewRef.current?.key === viewKey) {
      camera.position.copy(viewRef.current.pos);
      controls.target.copy(viewRef.current.target);
    }

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const ray = new THREE.Raycaster();
    let down = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(pickables)[0];
      setPicked((hit?.object.userData.zone as LayoutZone) ?? null);
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      viewRef.current = { key: viewKey, pos: camera.position.clone(), target: controls.target.clone() };
      host.removeEventListener('wheel', onWheel, { capture: true });
      window.clearTimeout(hintTimer);
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material & { map?: THREE.Texture };
        mat?.map?.dispose();
        mat?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
      setPicked(null);
    };
  }, [current, floor, wheelZoom]);

  if (!current) return null;
  const meta = picked ? ZONE_META[picked.type] : null;

  return (
    <Wrap ref={hostRef} $height={height}>
      {layout.floors.length > 1 && (
        <Tabs>
          {layout.floors.map((f, i) => (
            <button key={`${f.name}-${i}`} aria-pressed={i === floor} onClick={() => setFloor(i)}>{f.name}</button>
          ))}
        </Tabs>
      )}
      {picked && meta && (
        <Info>{picked.label || meta.label}{picked.temp != null && <span>{picked.temp}°C</span>}<span>{meta.label}</span></Info>
      )}
      <Tools>
        <button type="button" aria-label="확대" onClick={() => camRef.current?.zoom(0.8)}>+</button>
        <button type="button" aria-label="축소" onClick={() => camRef.current?.zoom(1.25)}>-</button>
        <button type="button" aria-label="처음 시점" title="처음 시점" onClick={() => { viewRef.current = null; camRef.current?.reset(); }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
        </button>
      </Tools>
      {wheelHint && <WheelHint>Ctrl 또는 ⌘ 키를 누른 채 스크롤하면 확대돼요</WheelHint>}
    </Wrap>
  );
}
