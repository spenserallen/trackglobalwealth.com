'use client';

// ─────────────────────────────────────────────────────────────
// GlobalWealthGlobe — interactive 3D globe of global wealth
// pools and capital flows. Built for Next.js App Router.
//
// Import with SSR disabled (three.js needs window):
//   const GlobalWealthGlobe = dynamic(
//     () => import('@/components/GlobalWealthGlobe/GlobalWealthGlobe'),
//     { ssr: false }
//   );
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { feature, mesh } from 'topojson-client';
import {
  WEALTH_POOLS,
  HUBS,
  FLOWS,
  GLOBAL_TOTAL_T,
  type WealthPool,
} from './wealthData';

const GLOBE_RADIUS = 2;
const WORLD_ATLAS_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

const COLORS = {
  ocean: 0x122036,
  borders: 0x44679c,
  bar: 0x1d9e75,
  barTop3: 0x5dcaa5,
  barEmissive: 0x085041,
  barHover: 0xffffff,
  cap: 0x9fe1cb,
  arc: 0xef9f27,
  particle: 0xfac775,
};

interface Particle {
  mesh: THREE.Mesh;
  curve: THREE.QuadraticBezierCurve3;
  t: number;
  speed: number;
}

export interface GlobalWealthGlobeProps {
  /** Canvas height in px (width is responsive). Default 520. */
  height?: number;
  /** Start with auto-rotation on. Default true. */
  autoRotate?: boolean;
  /** Called when a visitor clicks a country bar. */
  onCountrySelect?: (pool: WealthPool) => void;
  className?: string;
}

function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

export default function GlobalWealthGlobe({
  height = 520,
  autoRotate = true,
  onCountrySelect,
  className = '',
}: GlobalWealthGlobeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const rotateRef = useRef(autoRotate);
  const speedRef = useRef(1);

  const [rotating, setRotating] = useState(autoRotate);
  const [flowSpeed, setFlowSpeed] = useState(1);
  const [selected, setSelected] = useState<WealthPool | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [loading, setLoading] = useState(true);

  rotateRef.current = rotating;
  speedRef.current = flowSpeed;

  const handleSelect = useCallback(
    (pool: WealthPool) => {
      setSelected(pool);
      onCountrySelect?.(pool);
    },
    [onCountrySelect]
  );

  useEffect(() => {
    const wrap = wrapRef.current;
    const tooltip = tooltipRef.current;
    if (!wrap || !tooltip) return;

    // WebGL feature check — show a graceful fallback if unavailable
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl') ||
      testCanvas.getContext('experimental-webgl');
    if (!gl) {
      setWebglOk(false);
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) rotateRef.current = false;

    let width = wrap.clientWidth;
    const disposables: { dispose: () => void }[] = [];
    let frameId = 0;
    let cancelled = false;

    // ── Renderer / scene / camera ───────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.4);

    scene.add(new THREE.AmbientLight(0x8899bb, 0.85));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.7);
    dirLight.position.set(5, 3, 5);
    scene.add(dirLight);

    const group = new THREE.Group();
    group.rotation.set(0.32, -0.85, 0);
    scene.add(group);

    // ── Ocean sphere ────────────────────────────────────────
    const oceanGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 48, 48);
    const oceanMat = new THREE.MeshPhongMaterial({
      color: COLORS.ocean,
      shininess: 8,
    });
    group.add(new THREE.Mesh(oceanGeo, oceanMat));
    disposables.push(oceanGeo, oceanMat);

    // ── Country borders (real TopoJSON data) ────────────────
    fetch(WORLD_ATLAS_URL)
      .then((r) => r.json())
      .then((world) => {
        if (cancelled) return;
        const borders = mesh(world, world.objects.countries);
        const positions: number[] = [];
        const lines =
          borders.type === 'MultiLineString'
            ? (borders.coordinates as unknown as number[][][])
            : ([borders.coordinates] as unknown as number[][][]);
        for (const line of lines) {
          for (let i = 0; i < line.length - 1; i++) {
            const a = latLonToVec3(line[i][1], line[i][0], GLOBE_RADIUS + 0.004);
            const b = latLonToVec3(
              line[i + 1][1],
              line[i + 1][0],
              GLOBE_RADIUS + 0.004
            );
            positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(positions, 3)
        );
        const mat = new THREE.LineBasicMaterial({
          color: COLORS.borders,
          transparent: true,
          opacity: 0.85,
        });
        group.add(new THREE.LineSegments(geo, mat));
        disposables.push(geo, mat);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // ── Wealth bars ─────────────────────────────────────────
    const pickables: THREE.Mesh[] = [];
    for (const pool of WEALTH_POOLS) {
      const h = Math.sqrt(pool.wealth) * 0.115;
      const isTop = pool.wealth >= 23;
      const geo = new THREE.CylinderGeometry(0.032, 0.032, h, 10);
      const mat = new THREE.MeshPhongMaterial({
        color: isTop ? COLORS.barTop3 : COLORS.bar,
        emissive: COLORS.barEmissive,
      });
      const bar = new THREE.Mesh(geo, mat);
      const dir = latLonToVec3(pool.lat, pool.lon, 1);
      bar.position.copy(dir.clone().multiplyScalar(GLOBE_RADIUS + h / 2));
      bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      bar.userData = { pool, baseColor: isTop ? COLORS.barTop3 : COLORS.bar };
      group.add(bar);
      pickables.push(bar);
      disposables.push(geo, mat);

      const capGeo = new THREE.SphereGeometry(0.04, 8, 8);
      const capMat = new THREE.MeshBasicMaterial({ color: COLORS.cap });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.copy(dir.clone().multiplyScalar(GLOBE_RADIUS + h));
      cap.userData = bar.userData;
      group.add(cap);
      pickables.push(cap);
      disposables.push(capGeo, capMat);
    }

    // ── Flow arcs + particles ───────────────────────────────
    const hubById = Object.fromEntries(HUBS.map((h) => [h.id, h]));
    const particles: Particle[] = [];
    const particleGeo = new THREE.SphereGeometry(0.022, 6, 6);
    const particleMat = new THREE.MeshBasicMaterial({ color: COLORS.particle });
    disposables.push(particleGeo, particleMat);

    for (const flow of FLOWS) {
      const from = hubById[flow.from];
      const to = hubById[flow.to];
      if (!from || !to) continue;
      const a = latLonToVec3(from.lat, from.lon, GLOBE_RADIUS + 0.01);
      const b = latLonToVec3(to.lat, to.lon, GLOBE_RADIUS + 0.01);
      const mid = a
        .clone()
        .add(b)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(GLOBE_RADIUS + a.distanceTo(b) * 0.32);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);

      const arcGeo = new THREE.BufferGeometry().setFromPoints(
        curve.getPoints(64)
      );
      const arcMat = new THREE.LineBasicMaterial({
        color: COLORS.arc,
        transparent: true,
        opacity: 0.32,
      });
      group.add(new THREE.Line(arcGeo, arcMat));
      disposables.push(arcGeo, arcMat);

      const count = Math.max(1, Math.min(5, Math.round(flow.magnitude / 250)));
      for (let i = 0; i < count; i++) {
        const dot = new THREE.Mesh(particleGeo, particleMat);
        group.add(dot);
        particles.push({
          mesh: dot,
          curve,
          t: i / count,
          speed: 0.0016 * (0.6 + flow.magnitude / 1200),
        });
      }
    }

    // ── Drag rotation (mouse + touch via pointer events) ────
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      wrap.style.cursor = 'grabbing';
    };
    const onPointerUp = () => {
      dragging = false;
      wrap.style.cursor = 'grab';
    };
    const onPointerMoveDrag = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      group.rotation.y += dx * 0.005;
      group.rotation.x = Math.max(
        -1,
        Math.min(1, group.rotation.x + dy * 0.004)
      );
      lastX = e.clientX;
      lastY = e.clientY;
    };

    // ── Hover tooltip + click select ────────────────────────
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hovered: THREE.Mesh | null = null;

    const pick = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects(pickables)[0]?.object as
        | THREE.Mesh
        | undefined;
    };

    const onPointerMoveHover = (e: PointerEvent) => {
      if (dragging) {
        tooltip.style.display = 'none';
        return;
      }
      const hit = pick(e);
      if (hovered && hovered !== hit) {
        const m = hovered.material as THREE.MeshPhongMaterial;
        if (m.color) m.color.setHex(hovered.userData.baseColor ?? COLORS.cap);
        hovered = null;
      }
      if (hit) {
        hovered = hit;
        const m = hit.material as THREE.MeshPhongMaterial;
        if (m.color && hit.userData.baseColor)
          m.color.setHex(COLORS.barHover);
        const pool: WealthPool = hit.userData.pool;
        const rect = canvas.getBoundingClientRect();
        const share = ((pool.wealth / GLOBAL_TOTAL_T) * 100).toFixed(1);
        tooltip.style.display = 'block';
        tooltip.style.left =
          Math.min(e.clientX - rect.left + 14, width - 230) + 'px';
        tooltip.style.top = e.clientY - rect.top + 10 + 'px';
        tooltip.innerHTML = `<strong>${pool.name}</strong><br>Household wealth ≈ $${pool.wealth
          .toFixed(1)
          .replace(/\.0$/, '')}T<br><span style="opacity:.7">${share}% of global total</span>`;
        wrap.style.cursor = 'pointer';
      } else {
        tooltip.style.display = 'none';
        wrap.style.cursor = 'grab';
      }
    };

    const onClick = (e: PointerEvent) => {
      if (moved) return;
      const hit = pick(e);
      if (hit?.userData.pool) handleSelect(hit.userData.pool);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMoveDrag);
    canvas.addEventListener('pointermove', onPointerMoveHover);
    canvas.addEventListener('pointerup', onClick);

    // ── Animation loop (pauses when off-screen) ─────────────
    let visible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    observer.observe(wrap);

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!visible) return;
      if (rotateRef.current && !dragging) group.rotation.y += 0.0014;
      const mul = speedRef.current;
      for (const p of particles) {
        p.t = (p.t + p.speed * mul) % 1;
        p.mesh.position.copy(p.curve.getPoint(p.t));
      }
      renderer.render(scene, camera);
    };
    animate();

    // ── Responsive resize ───────────────────────────────────
    const resizeObserver = new ResizeObserver(() => {
      width = wrap.clientWidth;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(wrap);

    // ── Cleanup ─────────────────────────────────────────────
    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMoveDrag);
      canvas.removeEventListener('pointermove', onPointerMoveHover);
      canvas.removeEventListener('pointerup', onClick);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      wrap.removeChild(canvas);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height, handleSelect]);

  if (!webglOk) {
    return (
      <div
        className={`rounded-2xl bg-slate-900 p-8 text-center text-slate-300 ${className}`}
      >
        <p className="text-lg font-medium">Global wealth map</p>
        <p className="mt-2 text-sm opacity-80">
          Your browser doesn&apos;t support 3D graphics. The world holds ≈ $
          {GLOBAL_TOTAL_T}T in household wealth — the US (≈$150T), China
          (≈$84T) and Japan (≈$23T) hold over half of it.
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        ref={wrapRef}
        className="relative w-full cursor-grab overflow-hidden rounded-2xl bg-[#0b1018]"
        style={{ height }}
        role="img"
        aria-label="Interactive 3D globe showing the world's largest household wealth pools as bars by country, with animated arcs representing major cross-border capital flows."
      >
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center text-sm text-slate-400">
            Loading the planet…
          </div>
        )}
        <div
          ref={tooltipRef}
          className="pointer-events-none absolute z-20 hidden max-w-[220px] rounded-lg border border-white/15 bg-[#0d1117]/95 px-3 py-2 text-[13px] leading-relaxed text-slate-100"
        />
        <div className="absolute bottom-3 left-3 z-10 rounded-lg bg-[#0d1117]/70 px-3 py-2 text-xs leading-relaxed text-slate-300">
          <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-[#5DCAA5]" />
          Wealth pool — bar height = household wealth
          <br />
          <span className="mr-1.5 inline-block h-[3px] w-2.5 translate-y-[-3px] rounded-sm bg-[#EF9F27]" />
          Capital flow corridor — dots show direction
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-slate-500">
          <input
            type="checkbox"
            checked={rotating}
            onChange={(e) => setRotating(e.target.checked)}
          />
          Auto-rotate
        </label>
        <div className="flex min-w-[220px] flex-1 items-center gap-3">
          <span className="whitespace-nowrap text-sm text-slate-500">
            Flow speed
          </span>
          <input
            type="range"
            min={0}
            max={3}
            step={0.1}
            value={flowSpeed}
            onChange={(e) => setFlowSpeed(Number(e.target.value))}
            className="flex-1"
          />
          <span className="min-w-[36px] text-sm font-medium">
            {flowSpeed.toFixed(1)}x
          </span>
        </div>
      </div>

      {selected && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-base font-medium">{selected.name}</p>
            <button
              onClick={() => setSelected(null)}
              className="text-sm text-slate-400 hover:text-slate-600"
              aria-label="Close detail panel"
            >
              ✕
            </button>
          </div>
          <p className="mt-1 text-2xl font-medium">
            ≈ ${selected.wealth.toFixed(1).replace(/\.0$/, '')}T
          </p>
          <p className="text-sm text-slate-500">
            {((selected.wealth / GLOBAL_TOTAL_T) * 100).toFixed(1)}% of global
            household wealth
          </p>
          {selected.note && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {selected.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
