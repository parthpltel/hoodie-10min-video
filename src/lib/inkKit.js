import * as THREE from 'three';

export const INK_COLOR = 0x1e2433;

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeInkedMesh(geometry, opts = {}) {
  const {
    color = 0xffffff,
    map = null,
    roughness = 0.72,
    metalness = 0.04,
    emissive = 0x000000,
    emissiveIntensity = 0,
    outlineScale = 1.038,
    skipOutline = false,
    transparent = false,
    opacity = 1
  } = opts;

  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    map,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent,
    opacity
  });

  const mesh = new THREE.Mesh(geometry, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  if (!skipOutline) {
    const outlineMat = new THREE.MeshBasicMaterial({
      color: INK_COLOR,
      side: THREE.BackSide
    });
    const outline = new THREE.Mesh(geometry, outlineMat);
    outline.scale.setScalar(outlineScale);
    group.add(outline);
  }

  return { group, mesh, mat };
}

export function createWoodTexture(base = '#8C583A', repeatX = 4, repeatY = 3) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let y = 0; y < 512; y += plankH) {
    ctx.fillStyle = y % 128 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, 512, plankH);
    ctx.strokeStyle = 'rgba(20,12,8,0.42)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    const seamX = ((y * 7) % 340) + 70;
    ctx.beginPath();
    ctx.moveTo(seamX, y);
    ctx.lineTo(seamX, y + plankH);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createTileTexture(bg = '#E2E8F0', line = '#CBD5E1', rep = 4) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = line;
  ctx.lineWidth = 6;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rep, rep);
  return tex;
}

export function createSignTexture(title, sub = '', bg = '#1E293B', accent = '#FFE500') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '900 62px "Nunito", sans-serif';
  ctx.fillText(title, 256, sub ? 116 : 146);
  if (sub) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 34px "Nunito", sans-serif';
    ctx.fillText(sub, 256, 182);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
