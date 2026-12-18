import * as THREE from 'three';
import {
  createSignTexture,
  createTileTexture,
  createWoodTexture,
  makeInkedMesh
} from './inkKit.js';
import {
  createAdenosineBoard,
  createAmygdalaBoard,
  createChecklistBoard,
  createDigitalClockTexture,
  createDopamineBoard,
  createMemoryBoard,
  createPhoneFeedTexture,
  createRamBoard,
  createResetBoard,
  createSnoozeBoard
} from './textures.js';

function makeChapterRoom(wallColor, floorType = 'wood', floorColor = '#8C583A') {
  const root = new THREE.Group();
  root.visible = false;

  const floorMap =
    floorType === 'tile' ? createTileTexture(floorColor, '#CBD5E1', 6) : createWoodTexture(floorColor, 6, 4);
  const floor = makeInkedMesh(new THREE.BoxGeometry(22, 0.3, 14), {
    map: floorMap,
    roughness: 0.68,
    skipOutline: true
  });
  floor.group.position.set(0, -0.15, 0);
  root.add(floor.group);

  const wall = makeInkedMesh(new THREE.BoxGeometry(22, 10, 0.3), {
    color: wallColor,
    roughness: 0.86,
    skipOutline: true
  });
  wall.group.position.set(0, 5.0, -3.8);
  root.add(wall.group);

  const trim = makeInkedMesh(new THREE.BoxGeometry(22, 0.28, 0.36), {
    color: 0xffffff,
    roughness: 0.6,
    skipOutline: true
  });
  trim.group.position.set(0, 0.14, -3.76);
  root.add(trim.group);

  return root;
}

function attachBoard(root, board, x = 1.85, y = 2.65, z = -2.1) {
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  holder.rotation.y = -0.14;

  const frame = makeInkedMesh(new THREE.BoxGeometry(4.85, 3.05, 0.18), {
    color: 0x6b4226,
    roughness: 0.65
  });
  holder.add(frame.group);

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.48, 2.7),
    new THREE.MeshBasicMaterial({ map: board.tex })
  );
  mesh.position.set(0, 0, 0.11);
  holder.add(mesh);

  root.add(holder);
  return holder;
}

export function buildIntroScene() {
  const root = makeChapterRoom(0xe6eef8, 'wood', '#8B5A3C');
  const board = createChecklistBoard();
  attachBoard(root, board, 2.2, 2.65, -2.0);

  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 1.15),
    new THREE.MeshBasicMaterial({ map: createSignTexture('BRAIN OS', '7 BUGS FOUND', '#1E3A8A', '#FFE500') })
  );
  poster.position.set(-3.8, 4.15, -3.62);
  root.add(poster);

  const desk = makeInkedMesh(new THREE.BoxGeometry(2.5, 0.9, 1.15), {
    color: 0x7c4d30,
    roughness: 0.6,
    skipOutline: true
  });
  desk.group.position.set(-3.85, 0.45, -2.1);
  root.add(desk.group);

  const orbs = [];
  const orbColors = [0xef4444, 0xf59e0b, 0x3b82f6, 0x10b981];
  for (let i = 0; i < 4; i++) {
    const o = makeInkedMesh(new THREE.OctahedronGeometry(0.24, 0), { color: orbColors[i], roughness: 0.3 });
    o.group.position.set(-4.35 + i * 0.9, 3.6 + (i % 2) * 0.55, -2.6);
    root.add(o.group);
    orbs.push(o.group);
  }

  return { root, board, orbs };
}

export function buildSnoozeScene() {
  const root = makeChapterRoom(0xeae6df, 'wood', '#8C583A');
  const board = createSnoozeBoard();
  attachBoard(root, board, 2.25, 2.65, -2.1);

  const bedFrame = makeInkedMesh(new THREE.BoxGeometry(2.1, 0.65, 3.1), { color: 0x7c4d30, skipOutline: true });
  bedFrame.group.position.set(-4.05, 0.32, -2.1);
  root.add(bedFrame.group);

  const blanket = makeInkedMesh(new THREE.BoxGeometry(1.95, 0.42, 2.2), { color: 0x60a5fa });
  blanket.group.position.set(-4.05, 0.78, -1.65);
  root.add(blanket.group);

  const stand = makeInkedMesh(new THREE.BoxGeometry(1.2, 1.15, 1.0), { color: 0x6a3e26, skipOutline: true });
  stand.group.position.set(-0.95, 0.58, -2.4);
  root.add(stand.group);

  const clockTex = createDigitalClockTexture();
  const clockBody = makeInkedMesh(new THREE.BoxGeometry(1.2, 0.66, 0.5), { color: 0x1e293b });
  clockBody.group.position.set(-0.95, 1.52, -2.35);
  root.add(clockBody.group);
  const clockFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.04, 0.5),
    new THREE.MeshBasicMaterial({ map: clockTex.tex })
  );
  clockFace.position.set(-0.95, 1.52, -2.09);
  root.add(clockFace);

  const btn = makeInkedMesh(new THREE.BoxGeometry(0.62, 0.14, 0.3), { color: 0xef4444 });
  btn.group.position.set(-0.95, 1.92, -2.35);
  root.add(btn.group);

  return { root, board, clockTex, btn: btn.group };
}

export function buildPhoneScene() {
  const root = makeChapterRoom(0x16213e, 'wood', '#4A3628');
  const board = createDopamineBoard();
  attachBoard(root, board, 2.35, 2.65, -2.1);

  const feedTex = createPhoneFeedTexture();
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(-1.05, 2.15, -1.85);
  phoneGroup.rotation.y = 0.24;

  const phoneBody = makeInkedMesh(new THREE.BoxGeometry(1.2, 2.2, 0.16), { color: 0x0f172a });
  phoneGroup.add(phoneBody.group);

  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 1.92),
    new THREE.MeshBasicMaterial({ map: feedTex.tex })
  );
  phoneScreen.position.set(0, 0, 0.09);
  phoneGroup.add(phoneScreen);
  root.add(phoneGroup);

  const moonWin = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 2.0),
    new THREE.MeshBasicMaterial({ map: createSignTexture('06:02 AM', 'BLUE LIGHT ON', '#0F172A', '#38BDF8') })
  );
  moonWin.position.set(-3.95, 3.65, -3.62);
  root.add(moonWin);

  return { root, board, feedTex, phoneGroup };
}

export function buildCoffeeScene() {
  const root = makeChapterRoom(0xfef3c7, 'tile', '#E2E8F0');
  const board = createAdenosineBoard();
  attachBoard(root, board, 2.25, 2.65, -2.1);

  const counter = makeInkedMesh(new THREE.BoxGeometry(2.8, 1.15, 1.25), { color: 0x7c4d30, skipOutline: true });
  counter.group.position.set(-1.3, 0.58, -2.25);
  root.add(counter.group);

  const mug = makeInkedMesh(new THREE.CylinderGeometry(0.3, 0.26, 0.66, 16), { color: 0xd97706 });
  mug.group.position.set(-0.75, 1.48, -2.05);
  root.add(mug.group);

  const glass = makeInkedMesh(new THREE.CylinderGeometry(0.24, 0.2, 0.7, 16), {
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.78
  });
  glass.group.position.set(-1.55, 1.5, -2.05);
  root.add(glass.group);

  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 1.05),
    new THREE.MeshBasicMaterial({ map: createSignTexture('WATER FIRST', 'WAIT 60 MIN', '#14532D', '#FDE047') })
  );
  poster.position.set(-3.95, 3.85, -3.62);
  root.add(poster);

  return { root, board, mug: mug.group, glass: glass.group };
}

export function buildDoorwayScene() {
  const root = makeChapterRoom(0xdbeafe, 'wood', '#7D5238');
  const board = createMemoryBoard();
  attachBoard(root, board, 2.35, 2.65, -2.1);

  const doorFrame = makeInkedMesh(new THREE.BoxGeometry(1.65, 3.35, 0.35), { color: 0x78350f });
  doorFrame.group.position.set(-1.15, 1.68, -2.45);
  root.add(doorFrame.group);

  const portal = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 2.95),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  portal.position.set(-1.15, 1.6, -2.25);
  root.add(portal);

  const signs = [];
  const labels = [
    ['KEYS?', '#1E293B', '#FFE500'],
    ['CHARGER?', '#7F1D1D', '#FFFFFF']
  ];
  labels.forEach(([txt, bg, fg], idx) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.32, 0.66),
      new THREE.MeshBasicMaterial({ map: createSignTexture(txt, '', bg, fg) })
    );
    m.position.set(-4.1 + idx * 1.45, 3.9, -2.5);
    root.add(m);
    signs.push(m);
  });

  return { root, board, signs };
}

export function buildWallScene() {
  const root = makeChapterRoom(0xf1e6d2, 'wood', '#8C583A');
  const board = createAmygdalaBoard();
  attachBoard(root, board, 2.3, 2.65, -2.1);

  const giantTask = makeInkedMesh(new THREE.BoxGeometry(1.45, 2.35, 1.15), { color: 0xef4444 });
  giantTask.group.position.set(-1.0, 1.18, -2.15);
  root.add(giantTask.group);

  const tinyStep = makeInkedMesh(new THREE.BoxGeometry(0.58, 0.48, 0.58), { color: 0x10b981 });
  tinyStep.group.position.set(-1.0, 0.24, -0.95);
  root.add(tinyStep.group);

  const taskSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.75),
    new THREE.MeshBasicMaterial({ map: createSignTexture('2 MIN RULE', 'START TINY', '#065F46', '#FDE047') })
  );
  taskSign.position.set(-3.95, 3.9, -3.62);
  root.add(taskSign);

  return { root, board, giantTask: giantTask.group, tinyStep: tinyStep.group };
}

export function buildTabsScene() {
  const root = makeChapterRoom(0xe2e8f0, 'tile', '#CBD5E1');
  const board = createRamBoard();
  attachBoard(root, board, 2.3, 2.65, -2.1);

  const tabs = [];
  const titles = ['EMAIL (42)', 'VIDEO', 'NOTES', 'NEWS', 'CART', 'CHAT'];
  const colors = ['#EF4444', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#10B981'];
  for (let i = 0; i < 6; i++) {
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.65),
      new THREE.MeshBasicMaterial({ map: createSignTexture(titles[i], 'OPEN TAB', colors[i], '#FFFFFF') })
    );
    card.position.set(-4.35 + (i % 3) * 1.28, 3.05 + Math.floor(i / 3) * 0.9, -2.7);
    root.add(card);
    tabs.push(card);
  }

  return { root, board, tabs };
}

export function buildResetScene() {
  const root = makeChapterRoom(0x1e293b, 'wood', '#6B4226');
  const board = createResetBoard();
  attachBoard(root, board, 2.25, 2.65, -2.1);

  const nightStand = makeInkedMesh(new THREE.BoxGeometry(1.2, 1.05, 1.0), { color: 0x7c4d30, skipOutline: true });
  nightStand.group.position.set(-0.95, 0.52, -2.25);
  root.add(nightStand.group);

  const waterGlass = makeInkedMesh(new THREE.CylinderGeometry(0.22, 0.18, 0.52, 16), {
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.85
  });
  waterGlass.group.position.set(-1.12, 1.32, -2.18);
  root.add(waterGlass.group);

  const stickyNote = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.72),
    new THREE.MeshBasicMaterial({ map: createSignTexture('STEP 1', 'READY!', '#FDE047', '#1E293B') })
  );
  stickyNote.position.set(-0.6, 1.44, -2.22);
  root.add(stickyNote);

  const winGlow = makeInkedMesh(new THREE.BoxGeometry(2.15, 2.0, 0.12), {
    color: 0xbfe3ff,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.4
  });
  winGlow.group.position.set(-4.0, 3.65, -3.62);
  root.add(winGlow.group);
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.96, 0.16), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  barV.position.set(-4.0, 3.65, -3.59);
  root.add(barV);
  const barH = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.16), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  barH.position.set(-4.0, 3.65, -3.59);
  root.add(barH);

  return { root, board, winGlow };
}
