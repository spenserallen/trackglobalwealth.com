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
  type CapitalFlow,
} from './wealthData';

const GLOBE_RADIUS = 2;
// Served from /public — no third-party CDN dependency in production.
const WORLD_ATLAS_URL = '/countries-110m.json';

const MIN_CAM_DIST = 3.4;
const MAX_CAM_DIST = 14;

const COLORS = {
  borders: 0x44679c,
  bar: 0x1d9e75,
  barTop3: 0x5dcaa5,
  barEmissive: 0x085041,
  barHover: 0xffffff,
  cap: 0x9fe1cb,
  flowInvestment: 0xef9f27,
  flowRemittance: 0x2fc98f,
};

interface MoneyParticle {
  sprite: THREE.Sprite;
  curve: THREE.QuadraticBezierCurve3;
  t: number;
  speed: number;
}

interface FlowSelection {
  flow: CapitalFlow;
  title: string;
  desc: string;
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

type Ring = [number, number][];

/** Equirectangular projection matching SphereGeometry UVs + latLonToVec3. */
function makeProjector(tw: number, th: number) {
  return (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * tw,
    ((90 - lat) / 180) * th,
  ];
}

function traceGeometry(
  ctx: CanvasRenderingContext2D,
  geomType: string,
  coords: unknown,
  project: (lon: number, lat: number) => [number, number]
) {
  const polys =
    geomType === 'Polygon' ? [coords as Ring[]] : (coords as Ring[][]);
  for (const poly of polys) {
    for (const ring of poly) {
      ring.forEach(([lon, lat], i) => {
        const [x, y] = project(lon, lat);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
  }
}

/** Paints a stylised-but-lifelike earth: gradient oceans, shaded landmasses,
 *  coast glow, crisp borders and a faint graticule. Returns color + specular
 *  maps (bright ocean = sun glints as the globe turns). */
function buildEarthTextures(world: {
  objects: { countries: object };
}): { map: THREE.CanvasTexture; specularMap: THREE.CanvasTexture } {
  const TW = 2048;
  const TH = 1024;
  const project = makeProjector(TW, TH);

  const topo = world as unknown as Parameters<typeof feature>[0];
  const countriesObj = world.objects
    .countries as unknown as Parameters<typeof feature>[1];
  const fc = feature(topo, countriesObj) as unknown as {
    features: { geometry: { type: string; coordinates: unknown } }[];
  };

  const main = document.createElement('canvas');
  main.width = TW;
  main.height = TH;
  const mc = main.getContext('2d')!;

  // Ocean — deep gradient + plankton-like speckle
  const ocean = mc.createLinearGradient(0, 0, 0, TH);
  ocean.addColorStop(0, '#091523');
  ocean.addColorStop(0.5, '#10233d');
  ocean.addColorStop(1, '#091523');
  mc.fillStyle = ocean;
  mc.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 2400; i++) {
    mc.fillStyle = `rgba(140,185,235,${Math.random() * 0.05})`;
    mc.fillRect(Math.random() * TW, Math.random() * TH, 1.6, 1.6);
  }

  // Coast glow — soft halo around shorelines
  mc.save();
  mc.beginPath();
  for (const f of fc.features) {
    traceGeometry(mc, f.geometry.type, f.geometry.coordinates, project);
  }
  mc.shadowColor = 'rgba(93,202,165,0.5)';
  mc.shadowBlur = 12;
  mc.strokeStyle = 'rgba(93,202,165,0.10)';
  mc.lineWidth = 5;
  mc.stroke();
  mc.restore();

  // Land — painted on its own layer so relief shading stays inside coastlines
  const landCanvas = document.createElement('canvas');
  landCanvas.width = TW;
  landCanvas.height = TH;
  const lc = landCanvas.getContext('2d')!;
  lc.beginPath();
  for (const f of fc.features) {
    traceGeometry(lc, f.geometry.type, f.geometry.coordinates, project);
  }
  lc.fillStyle = '#1d3c59';
  lc.fill('evenodd');

  lc.globalCompositeOperation = 'source-atop';
  const relief = lc.createLinearGradient(0, 0, 0, TH);
  relief.addColorStop(0, 'rgba(200,230,255,0.20)');
  relief.addColorStop(0.42, 'rgba(120,205,170,0.13)');
  relief.addColorStop(0.75, 'rgba(150,190,140,0.08)');
  relief.addColorStop(1, 'rgba(8,16,30,0.30)');
  lc.fillStyle = relief;
  lc.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 5200; i++) {
    lc.fillStyle = `rgba(255,255,255,${Math.random() * 0.045})`;
    lc.fillRect(Math.random() * TW, Math.random() * TH, 1.4, 1.4);
  }
  lc.globalCompositeOperation = 'source-over';
  mc.drawImage(landCanvas, 0, 0);

  // Crisp country borders
  const borders = mesh(
    topo as unknown as Parameters<typeof mesh>[0],
    countriesObj as unknown as Parameters<typeof mesh>[1]
  );
  const lines =
    borders.type === 'MultiLineString'
      ? (borders.coordinates as unknown as Ring[])
      : ([borders.coordinates] as unknown as Ring[]);
  mc.beginPath();
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i++) {
      const [x1, y1] = project(line[i][0], line[i][1]);
      const [x2, y2] = project(line[i + 1][0], line[i + 1][1]);
      if (Math.abs(x2 - x1) > TW / 2) continue; // antimeridian guard
      mc.moveTo(x1, y1);
      mc.lineTo(x2, y2);
    }
  }
  mc.strokeStyle = 'rgba(115,155,205,0.5)';
  mc.lineWidth = 1.1;
  mc.stroke();

  // Faint graticule
  mc.strokeStyle = 'rgba(255,255,255,0.035)';
  mc.lineWidth = 1;
  mc.beginPath();
  for (let lon = -180; lon <= 180; lon += 30) {
    const [x] = project(lon, 0);
    mc.moveTo(x, 0);
    mc.lineTo(x, TH);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const [, y] = project(0, lat);
    mc.moveTo(0, y);
    mc.lineTo(TW, y);
  }
  mc.stroke();

  // Specular map — reflective ocean, matte land
  const specCanvas = document.createElement('canvas');
  specCanvas.width = 1024;
  specCanvas.height = 512;
  const sc = specCanvas.getContext('2d')!;
  sc.fillStyle = '#7e93a8';
  sc.fillRect(0, 0, 1024, 512);
  sc.beginPath();
  const projectSpec = makeProjector(1024, 512);
  for (const f of fc.features) {
    traceGeometry(sc, f.geometry.type, f.geometry.coordinates, projectSpec);
  }
  sc.fillStyle = '#000000';
  sc.fill('evenodd');

  const map = new THREE.CanvasTexture(main);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const specularMap = new THREE.CanvasTexture(specCanvas);
  return { map, specularMap };
}

/** Glowing "$" sprite texture — the money in motion. */
function buildDollarTexture(fill: string, glow: string): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 86px system-ui, Arial, sans-serif';
  ctx.shadowColor = glow;
  ctx.shadowBlur = 22;
  ctx.fillStyle = fill;
  ctx.fillText('$', size / 2, size / 2 + 4);
  ctx.shadowBlur = 10;
  ctx.fillText('$', size / 2, size / 2 + 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function splitFlowLabel(label: string): { title: string; desc: string } {
  const [title, ...rest] = label.split(' — ');
  return { title, desc: rest.join(' — ') };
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
  const zoomApiRef = useRef<((factor: number) => void) | null>(null);

  const [rotating, setRotating] = useState(autoRotate);
  const [selected, setSelected] = useState<WealthPool | null>(null);
  const [selectedFlow, setSelectedFlow] = useState<FlowSelection | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  rotateRef.current = rotating;

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const apply = () => setIsCoarsePointer(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  const handleSelect = useCallback(
    (pool: WealthPool) => {
      setSelected(pool);
      setSelectedFlow(null);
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
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200);

    // Camera distance — fits the whole globe + tallest bars in view, so on
    // narrow (mobile) screens the globe renders smaller and every pin shows.
    const fitDistance = () => {
      const aspect = width / height;
      const tanY = Math.tan(THREE.MathUtils.degToRad(22.5));
      const tanX = tanY * aspect;
      const dY = 2.6 / tanY; // globe + margin vertically
      const dX = 3.2 / tanX; // globe + sideways bars horizontally
      return THREE.MathUtils.clamp(Math.max(dY, dX), 5.8, 12.5);
    };
    let camDist = fitDistance();
    let userZoomed = false;
    camera.position.set(0, 0, camDist);

    const applyZoom = (factor: number) => {
      camDist = THREE.MathUtils.clamp(
        camDist * factor,
        MIN_CAM_DIST,
        MAX_CAM_DIST
      );
      userZoomed = true;
    };
    zoomApiRef.current = applyZoom;

    // ── Lighting — key sun + cool fill + rim for depth ──────
    scene.add(new THREE.AmbientLight(0x8899bb, 0.55));
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.25);
    sun.position.set(5, 2.5, 4);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x3a5a8c, 0.5);
    fill.position.set(-6, -2, -3);
    scene.add(fill);

    const group = new THREE.Group();
    group.rotation.set(0.32, -0.85, 0);
    scene.add(group);

    // ── Star field backdrop ─────────────────────────────────
    {
      const starCount = 900;
      const positions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const r = 40 + Math.random() * 50;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
      );
      const starMat = new THREE.PointsMaterial({
        color: 0xaec6e8,
        size: 0.12,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      });
      scene.add(new THREE.Points(starGeo, starMat));
      disposables.push(starGeo, starMat);
    }

    // ── Earth sphere (texture applied when atlas loads) ─────
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
    const earthMat = new THREE.MeshPhongMaterial({
      color: 0x10233d,
      specular: 0x46708f,
      shininess: 22,
    });
    group.add(new THREE.Mesh(earthGeo, earthMat));
    disposables.push(earthGeo, earthMat);

    // ── Atmosphere — additive fresnel halo ──────────────────
    {
      const atmGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.12, 48, 48);
      const atmMat = new THREE.ShaderMaterial({
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 4.0);
            gl_FragColor = vec4(0.28, 0.55, 0.95, 1.0) * intensity * 1.6;
          }
        `,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      });
      group.add(new THREE.Mesh(atmGeo, atmMat));
      disposables.push(atmGeo, atmMat);
    }

    // ── Country geometry: painted texture + crisp 3D borders ─
    fetch(WORLD_ATLAS_URL)
      .then((r) => r.json())
      .then((world) => {
        if (cancelled) return;

        const { map, specularMap } = buildEarthTextures(world);
        earthMat.map = map;
        earthMat.specularMap = specularMap;
        earthMat.color = new THREE.Color(0xffffff);
        earthMat.needsUpdate = true;
        disposables.push(map, specularMap);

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
          opacity: 0.35,
        });
        group.add(new THREE.LineSegments(geo, mat));
        disposables.push(geo, mat);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // ── Wealth bars ─────────────────────────────────────────
    const pickables: THREE.Mesh[] = [];
    // Highlight the three largest pools (derived from data, not hardcoded)
    const top3Cut = [...WEALTH_POOLS]
      .map((p) => p.wealth)
      .sort((a, b) => b - a)[2];
    for (const pool of WEALTH_POOLS) {
      const h = Math.sqrt(pool.wealth) * 0.115;
      const isTop = pool.wealth >= top3Cut;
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

    // ── Flow arcs (pickable tubes) + $ money particles ──────
    const hubById = Object.fromEntries(HUBS.map((h) => [h.id, h]));
    const particles: MoneyParticle[] = [];
    const flowTubes: THREE.Mesh[] = [];

    const dollarInvestTex = buildDollarTexture('#ffe2a8', '#ef9f27');
    const dollarRemitTex = buildDollarTexture('#b9f5d9', '#2db88a');
    const dollarInvestMat = new THREE.SpriteMaterial({
      map: dollarInvestTex,
      transparent: true,
      depthWrite: false,
    });
    const dollarRemitMat = new THREE.SpriteMaterial({
      map: dollarRemitTex,
      transparent: true,
      depthWrite: false,
    });
    disposables.push(
      dollarInvestTex,
      dollarRemitTex,
      dollarInvestMat,
      dollarRemitMat
    );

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

      const isInvest = flow.kind === 'investment';
      const tubeRadius = 0.007 + 0.013 * Math.sqrt(flow.magnitude / 1250);
      const tubeGeo = new THREE.TubeGeometry(curve, 48, tubeRadius, 6, false);
      const baseOpacity = isInvest ? 0.32 : 0.5;
      const tubeMat = new THREE.MeshBasicMaterial({
        color: isInvest ? COLORS.flowInvestment : COLORS.flowRemittance,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      const { title, desc } = splitFlowLabel(flow.label);
      tube.userData = {
        flow,
        title,
        desc,
        baseOpacity,
        fromName: from.name,
        toName: to.name,
      };
      group.add(tube);
      flowTubes.push(tube);
      disposables.push(tubeGeo, tubeMat);

      const count = Math.min(
        7,
        Math.max(2, Math.round(Math.sqrt(flow.magnitude) / 6))
      );
      const scale = isInvest ? 0.16 : 0.13;
      for (let i = 0; i < count; i++) {
        const sprite = new THREE.Sprite(
          isInvest ? dollarInvestMat : dollarRemitMat
        );
        sprite.scale.set(scale, scale, 1);
        group.add(sprite);
        particles.push({
          sprite,
          curve,
          t: i / count,
          speed: 0.0011 * (0.55 + Math.sqrt(flow.magnitude) / 26),
        });
      }
    }

    // ── Drag rotation + pinch zoom (pointer events) ─────────
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    const activePointers = new Map<number, { x: number; y: number }>();
    let pinchDist = 0;
    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const [p1, p2] = [...activePointers.values()];
        pinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        dragging = false;
        moved = true; // suppress click after pinch
        return;
      }
      dragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      wrap.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) pinchDist = 0;
      dragging = false;
      wrap.style.cursor = 'grab';
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };
    const onPointerMoveDrag = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      // Two fingers → pinch zoom
      if (activePointers.size === 2 && pinchDist > 0) {
        const [p1, p2] = [...activePointers.values()];
        const d = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        if (d > 0) {
          applyZoom(pinchDist / d);
          pinchDist = d;
        }
        return;
      }
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      const coarse =
        window.matchMedia('(pointer: coarse)').matches ||
        e.pointerType === 'touch';
      // Finer rotation when zoomed in
      const zoomScale = camera.position.z / 6.4;
      const yGain = (coarse ? 0.0065 : 0.004) * zoomScale;
      const xGain = (coarse ? 0.008 : 0.005) * zoomScale;
      group.rotation.y += dx * xGain;
      group.rotation.x = Math.max(
        -1,
        Math.min(1, group.rotation.x + dy * yGain)
      );
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      applyZoom(Math.exp(e.deltaY * 0.001));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });

    // ── Hover tooltip + click select (bars first, then arcs) ─
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hovered: THREE.Mesh | null = null;
    let hoveredTube: THREE.Mesh | null = null;

    const setPointerFromEvent = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    };
    const pickBar = (e: PointerEvent) => {
      setPointerFromEvent(e);
      return raycaster.intersectObjects(pickables)[0]?.object as
        | THREE.Mesh
        | undefined;
    };
    const pickTube = () =>
      raycaster.intersectObjects(flowTubes)[0]?.object as
        | THREE.Mesh
        | undefined;

    const clearTubeHover = () => {
      if (hoveredTube) {
        (hoveredTube.material as THREE.MeshBasicMaterial).opacity =
          hoveredTube.userData.baseOpacity;
        hoveredTube = null;
      }
    };

    const positionTooltip = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const tooltipMaxW = Math.min(230, width - 16);
      tooltip.style.maxWidth = `${tooltipMaxW}px`;
      tooltip.style.left =
        Math.min(
          Math.max(8, e.clientX - rect.left + 14),
          width - tooltipMaxW - 8
        ) + 'px';
      tooltip.style.top =
        Math.min(e.clientY - rect.top + 10, height - 90) + 'px';
    };

    const onPointerMoveHover = (e: PointerEvent) => {
      if (dragging || activePointers.size >= 2 || e.pointerType === 'touch') {
        tooltip.style.display = 'none';
        return;
      }
      const hit = pickBar(e);
      if (hovered && hovered !== hit) {
        const m = hovered.material as THREE.MeshPhongMaterial;
        if (m.color) m.color.setHex(hovered.userData.baseColor ?? COLORS.cap);
        hovered = null;
      }
      if (hit) {
        clearTubeHover();
        hovered = hit;
        const m = hit.material as THREE.MeshPhongMaterial;
        if (m.color && hit.userData.baseColor)
          m.color.setHex(COLORS.barHover);
        const pool: WealthPool = hit.userData.pool;
        const share = ((pool.wealth / GLOBAL_TOTAL_T) * 100).toFixed(1);
        tooltip.style.display = 'block';
        positionTooltip(e);
        tooltip.innerHTML = `<strong>${pool.name}</strong><br>Household wealth ≈ $${pool.wealth
          .toFixed(1)
          .replace(/\.0$/, '')}T<br><span style="opacity:.7">${share}% of global total</span>`;
        wrap.style.cursor = 'pointer';
        return;
      }
      // No bar — check the money corridors
      const tubeHit = pickTube();
      if (hoveredTube && hoveredTube !== tubeHit) clearTubeHover();
      if (tubeHit) {
        hoveredTube = tubeHit;
        (tubeHit.material as THREE.MeshBasicMaterial).opacity = 0.9;
        tooltip.style.display = 'block';
        positionTooltip(e);
        const kindLabel =
          (tubeHit.userData.flow as CapitalFlow).kind === 'investment'
            ? 'Investment capital'
            : 'Remittances';
        tooltip.innerHTML = `<strong>${tubeHit.userData.title}</strong><br><span style="opacity:.8">${kindLabel}</span><br><span style="opacity:.7">Click to see why this money moves</span>`;
        wrap.style.cursor = 'pointer';
      } else {
        tooltip.style.display = 'none';
        wrap.style.cursor = 'grab';
      }
    };

    const onClick = (e: PointerEvent) => {
      if (moved) return;
      const hit = pickBar(e);
      if (hit?.userData.pool) {
        handleSelect(hit.userData.pool);
        return;
      }
      const tubeHit = pickTube();
      if (tubeHit) {
        setSelected(null);
        setSelectedFlow({
          flow: tubeHit.userData.flow,
          title: tubeHit.userData.title,
          desc: tubeHit.userData.desc,
        });
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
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
      camera.position.z += (camDist - camera.position.z) * 0.12;
      for (const p of particles) {
        p.t = (p.t + p.speed) % 1;
        p.sprite.position.copy(p.curve.getPoint(p.t));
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
      if (!userZoomed) camDist = fitDistance();
    });
    resizeObserver.observe(wrap);

    // ── Cleanup ─────────────────────────────────────────────
    return () => {
      cancelled = true;
      zoomApiRef.current = null;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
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
    const top3 = [...WEALTH_POOLS].sort((a, b) => b.wealth - a.wealth).slice(0, 3);
    return (
      <div
        className={`rounded-2xl bg-slate-900 p-8 text-center text-slate-300 ${className}`}
      >
        <p className="text-lg font-medium">Global wealth map</p>
        <p className="mt-2 text-sm opacity-80">
          Your browser doesn&apos;t support 3D graphics. The world holds ≈ $
          {GLOBAL_TOTAL_T}T in household wealth —{' '}
          {top3
            .map((p) => `${p.name} (≈$${p.wealth.toFixed(1).replace(/\.0$/, '')}T)`)
            .join(', ')}{' '}
          hold over half of it.
        </p>
      </div>
    );
  }

  const flowKindLabel = (kind: CapitalFlow['kind']) =>
    kind === 'investment'
      ? 'Investment & banking capital'
      : 'Remittances — workers sending money home';

  return (
    <div className={className}>
      <div
        ref={wrapRef}
        className="relative w-full cursor-grab touch-none overflow-hidden rounded-xl bg-[#060a12] sm:rounded-2xl"
        style={{ height }}
        role="img"
        aria-label="Interactive 3D globe of the world's household wealth. Green bars show each country's wealth pool. Gold arcs are investment-capital corridors and green arcs are remittance lanes; animated dollar signs travel each route. Drag to rotate, pinch or scroll to zoom, tap a bar or arc for details."
      >
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center text-sm text-slate-400">
            Loading the planet…
          </div>
        )}

        {/* Mobile touch hint */}
        {isCoarsePointer && !loading && !selected && !selectedFlow && (
          <p
            className="pointer-events-none absolute left-2 top-2 z-10 max-w-[calc(100%-5.5rem)] rounded-full border border-white/10 bg-[#0d1117]/80 px-2.5 py-1 text-[10px] leading-snug text-slate-300 backdrop-blur-sm sm:hidden"
            aria-hidden
          >
            Drag to rotate · Pinch to zoom · Tap bars &amp; arcs
          </p>
        )}

        {/* Mobile auto-rotate — floats over canvas so height stays full */}
        {isCoarsePointer && (
          <label className="absolute right-2 top-2 z-10 flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-[#0d1117]/80 px-2.5 py-1 text-[10px] text-slate-300 backdrop-blur-sm touch-manipulation sm:hidden">
            <input
              type="checkbox"
              checked={rotating}
              onChange={(e) => setRotating(e.target.checked)}
              className="h-3.5 w-3.5"
            />
            Spin
          </label>
        )}

        {/* Zoom controls */}
        <div className="absolute right-2 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1.5 sm:right-3">
          <button
            type="button"
            onClick={() => zoomApiRef.current?.(0.78)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-[#0d1117]/80 text-lg leading-none text-slate-200 backdrop-blur-sm transition-colors touch-manipulation hover:bg-[#0d1117] sm:h-8 sm:w-8 sm:text-base"
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => zoomApiRef.current?.(1.28)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-[#0d1117]/80 text-lg leading-none text-slate-200 backdrop-blur-sm transition-colors touch-manipulation hover:bg-[#0d1117] sm:h-8 sm:w-8 sm:text-base"
            aria-label="Zoom out"
          >
            −
          </button>
        </div>

        <div
          ref={tooltipRef}
          className="pointer-events-none absolute z-20 hidden max-w-[min(230px,calc(100%-1rem))] rounded-lg border border-white/15 bg-[#0d1117]/95 px-3 py-2 text-[12px] leading-relaxed text-slate-100 sm:text-[13px]"
        />

        {/* Legend */}
        <div
          className={`absolute z-10 text-slate-300 [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] ${
            isCoarsePointer
              ? 'bottom-2 left-2 right-12 text-[9px] leading-snug'
              : 'bottom-2 left-2 right-2 max-w-sm px-2.5 py-2 text-[10px] leading-snug sm:bottom-3 sm:left-3 sm:right-auto sm:max-w-none sm:px-3 sm:text-xs sm:leading-relaxed'
          }`}
        >
          <span className="mr-1 inline-block h-2 w-2 shrink-0 rounded-sm bg-[#5DCAA5] sm:mr-1.5 sm:h-2.5 sm:w-2.5" />
          <span className="sm:hidden">Bar = wealth pool</span>
          <span className="hidden sm:inline">
            Wealth pool — bar height = household wealth
          </span>
          <br />
          <span className="mr-1 inline-block h-[2px] w-2 shrink-0 translate-y-[-2px] rounded-sm bg-[#EF9F27] sm:mr-1.5 sm:h-[3px] sm:w-2.5 sm:translate-y-[-3px]" />
          <span className="sm:hidden">Gold $ = investment</span>
          <span className="hidden sm:inline">
            Gold $ — investment &amp; banking capital
          </span>
          <span className="mx-1.5 opacity-40">·</span>
          <span className="mr-1 inline-block h-[2px] w-2 shrink-0 translate-y-[-2px] rounded-sm bg-[#2FC98F] sm:mr-1.5 sm:h-[3px] sm:w-2.5 sm:translate-y-[-3px]" />
          <span className="sm:hidden">Green $ = remittances</span>
          <span className="hidden sm:inline">
            Green $ — remittances home · hover an arc to see why it flows
          </span>
        </div>

        {/* Mobile detail — bottom sheet overlay keeps globe full-size */}
        {(selected || selectedFlow) && isCoarsePointer && (
          <div
            className="absolute inset-x-0 bottom-0 z-30 max-h-[45%] overflow-y-auto overscroll-y-contain rounded-t-xl border-t border-line bg-[#0d1117]/95 p-3 shadow-[0_-8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md supports-[padding:env(safe-area-inset-bottom)]:pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"
            role="dialog"
            aria-label={
              selected
                ? `${selected.name} wealth details`
                : `${selectedFlow?.title} flow details`
            }
          >
            <div className="mx-auto mb-2 h-1 w-8 shrink-0 rounded-full bg-white/20" aria-hidden />
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 text-sm font-semibold leading-snug">
                {selected ? selected.name : selectedFlow?.title}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setSelectedFlow(null);
                }}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-sm text-muted touch-manipulation"
                aria-label="Close detail panel"
              >
                ✕
              </button>
            </div>
            {selected && (
              <>
                <p className="mt-1 text-xl font-semibold tabular-nums text-accent">
                  ≈ ${selected.wealth.toFixed(1).replace(/\.0$/, '')}T
                </p>
                <p className="text-xs text-muted">
                  {((selected.wealth / GLOBAL_TOTAL_T) * 100).toFixed(1)}% of
                  global household wealth
                </p>
                {selected.note && (
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {selected.note}
                  </p>
                )}
              </>
            )}
            {selectedFlow && (
              <>
                <p
                  className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    selectedFlow.flow.kind === 'investment'
                      ? 'bg-flow/15 text-flow'
                      : 'bg-accent-strong/20 text-accent'
                  }`}
                >
                  {flowKindLabel(selectedFlow.flow.kind)}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {selectedFlow.desc}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Desktop controls + detail — below canvas */}
      {!isCoarsePointer && (
        <div className="mt-3 sm:mt-4">
          <label className="flex items-center gap-2 text-sm text-muted touch-manipulation">
            <input
              type="checkbox"
              checked={rotating}
              onChange={(e) => setRotating(e.target.checked)}
            />
            Auto-rotate
          </label>
        </div>
      )}

      {selected && !isCoarsePointer && (
        <div className="mt-3 rounded-xl border border-line bg-surface-raised p-4 sm:mt-4">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 text-base font-medium">{selected.name}</p>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="shrink-0 touch-manipulation text-sm text-muted hover:text-foreground"
              aria-label="Close detail panel"
            >
              ✕
            </button>
          </div>
          <p className="mt-1 text-2xl font-medium tabular-nums text-accent">
            ≈ ${selected.wealth.toFixed(1).replace(/\.0$/, '')}T
          </p>
          <p className="text-sm text-muted">
            {((selected.wealth / GLOBAL_TOTAL_T) * 100).toFixed(1)}% of global
            household wealth
          </p>
          {selected.note && (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {selected.note}
            </p>
          )}
        </div>
      )}

      {selectedFlow && !isCoarsePointer && (
        <div className="mt-3 rounded-xl border border-line bg-surface-raised p-4 sm:mt-4">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 text-base font-medium">
              {selectedFlow.title}
            </p>
            <button
              type="button"
              onClick={() => setSelectedFlow(null)}
              className="shrink-0 touch-manipulation text-sm text-muted hover:text-foreground"
              aria-label="Close detail panel"
            >
              ✕
            </button>
          </div>
          <p
            className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
              selectedFlow.flow.kind === 'investment'
                ? 'bg-flow/15 text-flow'
                : 'bg-accent-strong/20 text-accent'
            }`}
          >
            {flowKindLabel(selectedFlow.flow.kind)}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {selectedFlow.desc}
          </p>
        </div>
      )}
    </div>
  );
}
