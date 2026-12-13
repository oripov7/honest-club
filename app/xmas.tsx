'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { isPlaying, kick, musicWanted, onMusicChange, setMusic } from './music';

/** Yangi yil archasi: 3D, chiroqlar, bezaklar, qor. Faqat shu loyiha uchun yaratilgan original model. */
export function Tree3D() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 4.6, 15.5);
    camera.lookAt(0, 4.1, 0);

    scene.add(new THREE.HemisphereLight(0x9db8ff, 0x1a2238, 0.7));
    const key = new THREE.DirectionalLight(0xfff0d6, 1.1);
    key.position.set(4, 8, 6);
    scene.add(key);
    const warm = new THREE.PointLight(0xffc36b, 14, 14);
    warm.position.set(0, 3, 2.5);
    scene.add(warm);

    const tree = new THREE.Group();
    scene.add(tree);
    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const track = <T extends THREE.BufferGeometry>(g: T) => (geos.push(g), g);
    const mat = <T extends THREE.Material>(m: T) => (mats.push(m), m);

    // shoxlar: bir nechta qavat, har biri notekis (shovqinli) konus
    const needle = mat(new THREE.MeshStandardMaterial({ color: 0x1d5a35, roughness: 0.9, flatShading: true }));
    const tiers = 7;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < tiers; i++) {
      const f = i / (tiers - 1);
      const r = 2.5 - f * 1.9;
      const h = 1.9 - f * 0.45;
      const g = track(new THREE.ConeGeometry(r, h, 28, 5, true));
      const p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const y = p.getY(k);
        const ang = Math.atan2(p.getZ(k), p.getX(k));
        const wob = 1 + Math.sin(ang * 9 + i) * 0.09 * (0.4 + (h / 2 - y) / h);
        const jx = (rnd() - 0.5) * 0.12;
        p.setX(k, p.getX(k) * wob + jx);
        p.setZ(k, p.getZ(k) * wob + (rnd() - 0.5) * 0.12);
        p.setY(k, y + (rnd() - 0.5) * 0.08);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, needle);
      m.position.y = 1.5 + i * 0.95 - f * 0.15;
      m.rotation.y = i * 0.7;
      tree.add(m);
      // qor: shox uchlarida
      const snow = new THREE.Mesh(track(new THREE.TorusGeometry(r * 0.78, 0.07, 6, 30)), mat(new THREE.MeshStandardMaterial({ color: 0xf2f6ff, roughness: 1 })));
      snow.rotation.x = Math.PI / 2;
      snow.position.y = m.position.y - h / 2 + 0.12;
      snow.scale.set(1, 1, 0.5);
      tree.add(snow);
    }
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.35, 0.45, 1.3, 12)), mat(new THREE.MeshStandardMaterial({ color: 0x4a2f1b, roughness: 1 })));
    trunk.position.y = 0.65;
    tree.add(trunk);

    // yulduz
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? 0.2 : 0.46;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      i ? starShape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : starShape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    const starMat = mat(new THREE.MeshStandardMaterial({ color: 0xffd35a, emissive: 0xffb300, emissiveIntensity: 1.6, metalness: 0.6, roughness: 0.3 }));
    const star = new THREE.Mesh(track(new THREE.ExtrudeGeometry(starShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 })), starMat);
    star.position.set(0, 7.9, -0.07);
    tree.add(star);
    const starLight = new THREE.PointLight(0xffd36b, 10, 6);
    starLight.position.set(0, 7.9, 0.6);
    tree.add(starLight);

    // chiroqlar (spiral) + to'plar
    const lights: THREE.Mesh[] = [];
    const colors = [0xff4d4d, 0xffd24d, 0x62d0ff, 0xff7be0, 0x7dff8a];
    const lg = track(new THREE.SphereGeometry(0.075, 10, 10));
    const N = 110;
    for (let i = 0; i < N; i++) {
      const f = i / N;
      const y = 1.7 + f * 5.9;
      const rad = (2.35 - f * 2.15) * 0.97;
      const a = f * Math.PI * 2 * 7;
      const c = colors[i % colors.length];
      const m = new THREE.Mesh(lg, mat(new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2 })));
      m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      m.userData.ph = rnd() * 6.28;
      tree.add(m);
      lights.push(m);
    }
    const bg = track(new THREE.SphereGeometry(0.17, 18, 18));
    const bauble = [0xc1272d, 0xd4af37, 0x1b3a8a, 0xe8e8f0];
    for (let i = 0; i < 26; i++) {
      const f = 0.06 + (i / 26) * 0.86;
      const y = 1.6 + f * 6;
      const rad = (2.4 - f * 2.15) * 0.9;
      const a = i * 2.4;
      const m = new THREE.Mesh(bg, mat(new THREE.MeshStandardMaterial({ color: bauble[i % 4], metalness: 0.85, roughness: 0.18 })));
      m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      tree.add(m);
    }
    // sovg'alar
    const giftC = [0xb3202a, 0x1f6b4a, 0x2349a0];
    for (let i = 0; i < 3; i++) {
      const s = 0.55 + i * 0.1;
      const box = new THREE.Mesh(track(new THREE.BoxGeometry(s, s * 0.8, s)), mat(new THREE.MeshStandardMaterial({ color: giftC[i], roughness: 0.5 })));
      const a = 0.9 + i * 2.1;
      box.position.set(Math.cos(a) * 1.9, s * 0.4, Math.sin(a) * 1.9);
      box.rotation.y = a;
      tree.add(box);
      const rib = new THREE.Mesh(track(new THREE.BoxGeometry(s * 1.02, s * 0.82, s * 0.14)), mat(new THREE.MeshStandardMaterial({ color: 0xe8c66a, metalness: 0.6, roughness: 0.3 })));
      rib.position.copy(box.position);
      rib.rotation.y = a;
      tree.add(rib);
    }
    // qor yer
    const ground = new THREE.Mesh(track(new THREE.CircleGeometry(4.2, 48)), mat(new THREE.MeshStandardMaterial({ color: 0xeaf0ff, roughness: 1 })));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.01;
    scene.add(ground);

    // yog'ayotgan qor
    const SN = 220;
    const sp = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) {
      sp[i * 3] = (rnd() - 0.5) * 12;
      sp[i * 3 + 1] = rnd() * 10;
      sp[i * 3 + 2] = (rnd() - 0.5) * 8;
    }
    const sgeo = track(new THREE.BufferGeometry());
    sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sgeo, mat(new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false }))));

    // aylantirish (barmoq bilan)
    let drag = false;
    let lastX = 0;
    let vel = 0.004;
    const down = (e: PointerEvent) => {
      drag = true;
      lastX = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      vel = (e.clientX - lastX) * 0.01;
      tree.rotation.y += vel;
      lastX = e.clientX;
    };
    const up = () => (drag = false);
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    el.style.touchAction = 'pan-y';

    const resize = () => {
      const w = el.clientWidth || 300;
      const h = el.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver((en) => (visible = en[0]?.isIntersecting ?? true));
    io.observe(el);
    const clock = new THREE.Clock();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = clock.getElapsedTime();
      if (!drag) {
        vel += (0.004 - vel) * 0.03;
        tree.rotation.y += vel;
      }
      for (const m of lights) {
        const k = 0.55 + 0.45 * Math.sin(t * 2.4 + (m.userData.ph as number));
        (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6 + k * 2.2;
      }
      starLight.intensity = 9 + Math.sin(t * 3) * 2.5;
      const a = sgeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < SN; i++) {
        let y = a.getY(i) - 0.012 - (i % 5) * 0.002;
        if (y < 0) y = 10;
        a.setY(i, y);
        a.setX(i, a.getX(i) + Math.sin(t + i) * 0.002);
      }
      a.needsUpdate = true;
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) return null;
  return <div ref={host} className="xmas-tree" role="img" aria-label="Yangi yil archasi" />;
}

/** Musiqani o'chirib-yoqish tugmasi (yuqori o'ng burchak). Birinchi bosishda musiqa o'zi boshlanadi. */
export function MusicButton() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(isPlaying());
    const un = onMusicChange(sync);
    const first = () => kick();
    window.addEventListener('pointerdown', first, { once: true });
    sync();
    return () => {
      un();
      window.removeEventListener('pointerdown', first);
    };
  }, []);
  return (
    <button
      className={'music-btn' + (on ? ' on' : '')}
      aria-label="Music"
      onClick={(e) => {
        e.stopPropagation();
        setMusic(!(on && musicWanted()));
      }}
    >
      {on ? '🔊' : '🔇'}
    </button>
  );
}
