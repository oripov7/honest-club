'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Castle, type CastleItem } from './castle';

// Original 3D qasr (three.js). Kul rang tosh devorlar, to'q ko'k plitkali tomlar.
// Reytingda yuqorida turgan ritsar yuqoriroq qavatda turadi. Barmoq bilan aylantirsa bo'ladi.

const CAPS = [1, 2, 4, 6, 8, 9];
const WIDTHS = [7, 15, 25, 32, 36, 38];
const TIER_H = 6;

function rnd(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function stoneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const r = rnd(7);
  g.fillStyle = '#6f747d';
  g.fillRect(0, 0, 256, 256);
  const rowH = 32;
  for (let y = 0; y < 256; y += rowH) {
    const off = (y / rowH) % 2 ? 32 : 0;
    for (let x = -64; x < 256; x += 64) {
      const v = 138 + Math.floor(r() * 34);
      g.fillStyle = `rgb(${v},${v + 4},${v + 12})`;
      g.fillRect(x + off + 2, y + 2, 60, rowH - 4);
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.fillRect(x + off + 2, y + 2, 60, 3);
      g.fillStyle = 'rgba(0,0,0,0.12)';
      g.fillRect(x + off + 2, y + rowH - 6, 60, 4);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function tileTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#16264f';
  g.fillRect(0, 0, 128, 128);
  const r = rnd(11);
  for (let y = 0; y < 128; y += 16) {
    const off = (y / 16) % 2 ? 8 : 0;
    for (let x = -16; x < 128; x += 16) {
      const v = Math.floor(r() * 26);
      g.fillStyle = `rgb(${34 + v},${58 + v},${112 + v})`;
      g.beginPath();
      g.arc(x + off + 8, y + 2, 9.5, 0, Math.PI);
      g.fill();
      g.strokeStyle = 'rgba(8,16,40,0.85)';
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function labelTexture(name: string, sub: string, mine: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const g = c.getContext('2d')!;
  g.fillStyle = mine ? 'rgba(138,106,53,0.95)' : 'rgba(11,23,43,0.9)';
  g.beginPath();
  g.roundRect(4, 4, 248, 88, 16);
  g.fill();
  g.strokeStyle = '#b08d57';
  g.lineWidth = 3;
  g.stroke();
  g.textAlign = 'center';
  g.fillStyle = '#f3efe5';
  g.font = '600 34px "DM Sans", sans-serif';
  let n = name;
  while (g.measureText(n).width > 226 && n.length > 3) n = n.slice(0, -1);
  if (n !== name) n += '…';
  g.fillText(n, 128, 42);
  g.fillStyle = '#f2d9a3';
  g.font = '500 28px "DM Sans", sans-serif';
  g.fillText(sub, 128, 77);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function shieldTexture(rank: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#b08d57';
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#8a6a35';
  g.lineWidth = 6;
  g.strokeRect(3, 3, 58, 58);
  g.fillStyle = '#0b172b';
  g.font = '700 38px "DM Sans", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(rank), 32, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function archShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0);
  s.lineTo(-r, h - r);
  s.absarc(0, h - r, r, Math.PI, 0, true);
  s.lineTo(r, 0);
  s.lineTo(-r, 0);
  return s;
}

type Placed = { x: number; y: number; z: number; rank: number; it: CastleItem };

function build(items: CastleItem[], dark: boolean) {
  const list = items.slice(0, 30);
  let tiers = 0;
  let cap = 0;
  while (cap < list.length && tiers < CAPS.length) cap += CAPS[tiers++];
  tiers = Math.max(1, tiers);

  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T): T => {
    disposables.push(o);
    return o;
  };

  const baseStone = track(stoneTexture());
  const baseTile = track(tileTexture());
  const stoneMat = (w: number, h: number) => {
    const t = baseStone.clone();
    t.needsUpdate = true;
    t.repeat.set(Math.max(1, w / 5), Math.max(1, h / 3.2));
    track(t);
    return track(new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0 }));
  };
  const roofMat = track(new THREE.MeshStandardMaterial({ map: baseTile, roughness: 0.6, metalness: 0.1 }));
  baseTile.repeat.set(4, 2);
  const trimMat = track(new THREE.MeshStandardMaterial({ color: 0x0b172b, roughness: 0.7 }));
  const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.35, metalness: 0.7 }));
  const steelMat = track(new THREE.MeshStandardMaterial({ color: 0xc7cad1, roughness: 0.3, metalness: 0.8 }));
  const darkMat = track(new THREE.MeshStandardMaterial({ color: 0x0b172b, roughness: 0.9 }));
  const glowMat = track(new THREE.MeshStandardMaterial({ color: 0xf2d9a3, emissive: 0xf2c46b, emissiveIntensity: dark ? 1.8 : 0.9 }));

  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, shadow = true) => {
    track(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    return m;
  };

  const depthOf = (i: number) => 8 + i * 4.5;
  const topOf = (i: number) => (tiers - i) * TIER_H;

  // yer
  const ground = mesh(new THREE.CylinderGeometry(48, 50, 1, 64), track(new THREE.MeshStandardMaterial({ color: dark ? 0x34416a : 0xcfc6ac, roughness: 1 })), 0, -0.5, 4, false);
  group.add(ground);

  // qavatlar
  for (let i = 0; i < tiers; i++) {
    const w = WIDTHS[i];
    const d = depthOf(i);
    const y0 = topOf(i) - TIER_H;
    const body = mesh(new THREE.BoxGeometry(w, TIER_H, d), stoneMat(w, TIER_H), 0, y0 + TIER_H / 2, 0);
    group.add(body);

    // tojlar (battlements) old va yon tomonlarda
    const bm = stoneMat(1.2, 1.2);
    const nx = Math.floor((w - 1) / 1.9);
    for (let k = 0; k < nx; k++) {
      const x = -w / 2 + 0.9 + k * ((w - 1.8) / Math.max(1, nx - 1));
      group.add(mesh(new THREE.BoxGeometry(1.0, 0.9, 0.9), bm, x, topOf(i) + 0.45, d / 2 - 0.5));
      group.add(mesh(new THREE.BoxGeometry(1.0, 0.9, 0.9), bm, x, topOf(i) + 0.45, -d / 2 + 0.5));
    }

    // burchak minoralar
    if (i > 0) {
      const rr = 1.7;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const tx = sx * (w / 2 - 0.6);
          const tz = sz * (d / 2 - 0.6);
          const th = TIER_H + 3.4;
          group.add(mesh(new THREE.CylinderGeometry(rr, rr * 1.06, th, 20), stoneMat(rr * 6, th), tx, y0 + th / 2, tz));
          group.add(mesh(new THREE.CylinderGeometry(rr + 0.35, rr + 0.35, 0.5, 20), trimMat, tx, y0 + th + 0.1, tz));
          group.add(mesh(new THREE.ConeGeometry(rr + 0.55, 4.6, 20), roofMat, tx, y0 + th + 2.6, tz));
          group.add(mesh(new THREE.SphereGeometry(0.22, 10, 10), goldMat, tx, y0 + th + 5.0, tz, false));
          if (sz > 0) {
            const wd = mesh(new THREE.ExtrudeGeometry(archShape(0.8, 1.9), { depth: 0.2, bevelEnabled: false }), darkMat, tx, y0 + th - 3.4, tz + rr - 0.1, false);
            group.add(wd);
          }
        }
      }
    }
  }

  // eng yuqori qasr minorasi (tomi va bayroq)
  {
    const y = topOf(0);
    group.add(mesh(new THREE.CylinderGeometry(3.3, 3.5, 3.2, 28), stoneMat(20, 3.2), 0, y + 1.6, -1.2));
    group.add(mesh(new THREE.CylinderGeometry(3.9, 3.9, 0.5, 28), trimMat, 0, y + 3.4, -1.2));
    group.add(mesh(new THREE.ConeGeometry(4.2, 7.5, 28), roofMat, 0, y + 7.4, -1.2));
    group.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 8), steelMat, 0, y + 13.1, -1.2, false));
    const flag = mesh(new THREE.PlaneGeometry(2.2, 1.2), track(new THREE.MeshStandardMaterial({ color: 0xb08d57, side: THREE.DoubleSide, roughness: 0.6 })), 1.1, y + 14.4, -1.2, false);
    flag.name = 'flag';
    group.add(flag);
  }

  // darvoza
  {
    const d = depthOf(tiers - 1);
    const gate = mesh(new THREE.ExtrudeGeometry(archShape(4.6, 4.6), { depth: 0.35, bevelEnabled: false }), darkMat, 0, 0, d / 2 - 0.1, false);
    group.add(gate);
    const inner = mesh(new THREE.ExtrudeGeometry(archShape(3.4, 3.7), { depth: 0.2, bevelEnabled: false }), track(new THREE.MeshStandardMaterial({ color: 0x4a3a22, roughness: 0.9 })), 0, 0, d / 2 + 0.2, false);
    group.add(inner);
  }

  // ritsarlar
  const placed: Placed[] = [];
  let idx = 0;
  for (let i = 0; i < tiers; i++) {
    const k = Math.min(CAPS[i], list.length - idx);
    const w = WIDTHS[i];
    const inner = i === 0 ? 0 : w - 7.4;
    const sp = i === 0 ? 0 : inner / CAPS[i];
    const z = i === 0 ? depthOf(0) / 2 - 1.2 : depthOf(i) / 2 - 1.9;
    for (let j = 0; j < k; j++) {
      placed.push({ x: (j - (k - 1) / 2) * sp, y: topOf(i), z, rank: idx + 1, it: list[idx] });
      idx++;
    }
  }

  const knights: THREE.Group[] = [];
  const knightScale = 1.15;
  for (const [pi, p] of placed.entries()) {
    const k = new THREE.Group();
    k.position.set(p.x, p.y, p.z);
    k.scale.setScalar(knightScale);
    const body = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
      const m = mesh(geo, mat, x, y, z);
      k.add(m);
      return m;
    };
    body(new THREE.BoxGeometry(0.42, 1.0, 0.5), darkMat, -0.28, 0.5, 0);
    body(new THREE.BoxGeometry(0.42, 1.0, 0.5), darkMat, 0.28, 0.5, 0);
    body(new THREE.CylinderGeometry(0.62, 0.74, 1.7, 14), track(new THREE.MeshStandardMaterial({ color: 0x2c4a8f, roughness: 0.45, metalness: 0.35 })), 0, 1.85, 0);
    body(new THREE.SphereGeometry(0.58, 18, 14), steelMat, 0, 3.0, 0);
    body(new THREE.BoxGeometry(0.78, 0.13, 0.2), darkMat, 0, 3.0, 0.5);
    const plume = body(new THREE.ConeGeometry(0.2, 0.9, 10), goldMat, 0, 3.75, -0.1);
    plume.rotation.x = -0.35;
    const sm = track(new THREE.MeshStandardMaterial({ map: track(shieldTexture(p.rank)), roughness: 0.4, metalness: 0.5 }));
    const shield = body(new THREE.BoxGeometry(0.95, 1.15, 0.14), sm, -0.1, 1.95, 0.62);
    shield.rotation.y = 0.12;
    body(new THREE.CylinderGeometry(0.06, 0.06, 5.0, 8), steelMat, 0.98, 2.5, 0.2);
    const pen = mesh(new THREE.PlaneGeometry(0.9, 0.5), track(new THREE.MeshStandardMaterial({ color: 0xb08d57, side: THREE.DoubleSide })), 1.4, 4.6, 0.2, false);
    pen.name = 'pennant';
    k.add(pen);
    if (p.it.mine) {
      const ring = new THREE.Mesh(track(new THREE.RingGeometry(1.0, 1.5, 32)), track(new THREE.MeshBasicMaterial({ color: 0xf2c46b, side: THREE.DoubleSide })));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      k.add(ring);
    }
    const sprite = new THREE.Sprite(
      track(new THREE.SpriteMaterial({ map: track(labelTexture(p.it.label, p.it.sub, !!p.it.mine)), depthTest: false, transparent: true })),
    );
    const pj = placed.slice(0, pi).filter((q) => q.y === p.y).length;
    sprite.scale.set(4.0, 1.5, 1);
    sprite.position.set(0, -1.5 - (pj % 2 === 1 ? 1.75 : 0), 1.9);
    sprite.renderOrder = 10;
    k.add(sprite);
    group.add(k);
    knights.push(k);
  }

  // derazalar (oldingi devorda)
  for (let i = 0; i < tiers; i++) {
    const d = depthOf(i);
    const top = topOf(i);
    const xs = placed.filter((p) => Math.abs(p.y - top) < 0.01).map((p) => p.x);
    for (const x of xs) {
      if (i === tiers - 1 && Math.abs(x) < 3.6) continue;
      const wd = mesh(new THREE.ExtrudeGeometry(archShape(0.9, 2.1), { depth: 0.15, bevelEnabled: false }), darkMat, x, top - 4.4, d / 2 - 0.02, false);
      group.add(wd);
      const gl = mesh(new THREE.PlaneGeometry(0.5, 0.9), glowMat, x, top - 4.0, d / 2 + 0.14, false);
      group.add(gl);
    }
  }

  const height = tiers * TIER_H + 19;
  const width = WIDTHS[Math.min(tiers, WIDTHS.length) - 1] + 11;
  return { group, knights, disposables, height, width, flag: group.getObjectByName('flag') };
}

export default function Castle3D({ items, title }: { items: CastleItem[]; title?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => setDark(document.documentElement.dataset.theme === 'dark');
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  const key = items.map((i) => `${i.key}:${i.sub}:${i.mine ? 1 : 0}`).join('|');

  useEffect(() => {
    const el = host.current;
    if (!el || items.length === 0) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const built = build(items, dark);
    scene.add(built.group);

    scene.add(dark ? new THREE.HemisphereLight(0xc9d4ff, 0x39466e, 1.5) : new THREE.HemisphereLight(0xfff4dc, 0x8a8f9c, 1.05));
    if (dark) {
      const pts: number[] = [];
      const r = rnd(5);
      for (let i = 0; i < 110; i++) pts.push((r() - 0.5) * 220, 8 + r() * 110, -70 - r() * 80);
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const sm = new THREE.PointsMaterial({ color: 0xf3efe5, size: 0.9, sizeAttenuation: true });
      scene.add(new THREE.Points(sg, sm));
      built.disposables.push(sg, sm);
    }
    const sun = dark ? new THREE.DirectionalLight(0xd6deff, 2.4) : new THREE.DirectionalLight(0xfff0d0, 2.6);
    sun.position.set(-26, 46, 30);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    const sc = sun.shadow.camera;
    sc.left = -34;
    sc.right = 34;
    sc.top = 40;
    sc.bottom = -30;
    sc.near = 5;
    sc.far = 140;
    sun.shadow.bias = -0.0006;
    scene.add(sun);

    const camera = new THREE.PerspectiveCamera(34, 1, 1, 400);
    const aspectH = (a: number) => {
      const fov = (camera.fov * Math.PI) / 180;
      const dv = built.height / 2 / Math.tan(fov / 2);
      const hf = 2 * Math.atan(Math.tan(fov / 2) * a);
      const dh = built.width / 2 / Math.tan(hf / 2);
      return Math.max(dv, dh) * 1.12;
    };

    function resize() {
      const w = el!.clientWidth || 320;
      const h = el!.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const dist = aspectH(camera.aspect);
      camera.position.set(0, built.height * 0.52 + 5, dist);
      camera.lookAt(0, built.height * 0.44, 4);
      camera.updateProjectionMatrix();
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // aylantirish
    let drag = 0;
    let target = 0;
    let down = false;
    let lastX = 0;
    let lastTouch = 0;
    const dom = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      down = true;
      lastX = e.clientX;
      dom.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      target = Math.max(-1.1, Math.min(1.1, target + (e.clientX - lastX) * 0.008));
      lastX = e.clientX;
      lastTouch = performance.now();
    };
    const onUp = () => {
      down = false;
    };
    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointercancel', onUp);

    let visible = true;
    const io = new IntersectionObserver((es) => {
      visible = es[0]?.isIntersecting ?? true;
    });
    io.observe(el);

    let raf = 0;
    const t0 = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      const now = performance.now();
      const t = (now - t0) / 1000;
      if (!down && now - lastTouch > 2500) target *= 0.97;
      drag += (target - drag) * 0.12;
      built.group.rotation.y = drag + Math.sin(t * 0.4) * 0.12;
      built.knights.forEach((k, i) => {
        k.position.y += 0;
        k.rotation.y = Math.sin(t * 0.8 + i) * 0.06;
        const pen = k.getObjectByName('pennant');
        if (pen) pen.rotation.y = Math.sin(t * 4 + i) * 0.35;
      });
      if (built.flag) built.flag.rotation.y = Math.sin(t * 3) * 0.3;
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointercancel', onUp);
      built.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (dom.parentNode === el) el.removeChild(dom);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, dark]);

  if (failed) return <Castle items={items} title={title} />;
  const tiers = Math.min(CAPS.length, Math.max(1, Math.ceil(Math.log2(items.length + 1))));
  return (
    <div
      ref={host}
      role="img"
      aria-label={title ?? 'Castle'}
      style={{ width: '100%', height: 300 + tiers * 46, background: dark ? 'linear-gradient(#0b172b, #1a2a52)' : 'linear-gradient(#e6dfcc, #f3efe5)' }}
    />
  );
}
