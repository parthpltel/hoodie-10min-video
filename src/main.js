import './style.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import timingsData from './assets/word_timings.json';
import { lerp, smoothstep } from './lib/inkKit.js';
import { createHoodieCharacter } from './lib/hoodieRig.js';
import { createCaptionController } from './lib/captions.js';
import {
  buildCoffeeScene,
  buildDoorwayScene,
  buildIntroScene,
  buildPhoneScene,
  buildResetScene,
  buildSnoozeScene,
  buildTabsScene,
  buildWallScene
} from './lib/scenes.js';

const WIDTH = 1920;
const HEIGHT = 1080;

const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(WIDTH, HEIGHT, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbeafe);

const camera = new THREE.PerspectiveCamera(40, WIDTH / HEIGHT, 0.1, 80);
camera.position.set(0, 2.35, 8.2);

const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x64748b, 1.05);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff7e6, 2.0);
sunLight.position.set(-4, 9, 7);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(WIDTH, HEIGHT), 0.12, 0.35, 0.98));
composer.addPass(new OutputPass());

const hero = createHoodieCharacter(2.85);
hero.mesh.position.set(-2.35, 1.45, -0.35);
scene.add(hero.mesh);

const scenes = [
  buildIntroScene(),
  buildSnoozeScene(),
  buildPhoneScene(),
  buildCoffeeScene(),
  buildDoorwayScene(),
  buildWallScene(),
  buildTabsScene(),
  buildResetScene()
];
scenes.forEach((s) => scene.add(s.root));

const words = timingsData.words || [];
const chapters = timingsData.chapters || [];
const captions = createCaptionController(words, chapters);

const bgPalette = [
  0xdbeafe,
  0xeae6df,
  0x0f172a,
  0xfef3c7,
  0xdbeafe,
  0xf1e6d2,
  0xe2e8f0,
  0x1e293b
];

function getChapterState(t) {
  if (!chapters.length) return { index: 0, p: 0 };
  let active = chapters[0];
  for (const ch of chapters) {
    if (t >= ch.start) active = ch;
  }
  const dur = Math.max(1, active.end - active.start);
  const p = Math.min(1, Math.max(0, (t - active.start) / dur));
  return { index: active.index, p };
}

function setTime(t) {
  const { index, p } = getChapterState(t);

  for (let i = 0; i < scenes.length; i++) {
    scenes[i].root.visible = i === index;
  }
  scene.background.setHex(bgPalette[index] ?? 0xdbeafe);

  const camDriftX = Math.sin(p * Math.PI * 2) * 0.22;
  const camZ = lerp(8.3, 7.65, smoothstep(0.05, 0.92, p));
  camera.position.set(camDriftX, lerp(2.42, 2.28, p), camZ);
  camera.lookAt(0.05, 2.15, -1.6);

  hero.mesh.position.set(-2.55, 1.45, -0.35);
  hero.mesh.rotation.z = 0;

  let pose = 'pointRight';
  let expr = 'smug';
  let oneShoe = false;

  const s = scenes[index];
  s.board.draw(p);

  if (index === 0) {
    pose = p < 0.25 ? 'wave' : p < 0.6 ? 'pointRight' : 'floatPanic';
    expr = p < 0.5 ? 'smug' : 'panic';
    s.orbs.forEach((o, i) => {
      o.rotation.y = t * 1.4 + i;
      o.position.y = 3.55 + Math.sin(t * 2.4 + i) * 0.25;
    });
  } else if (index === 1) {
    const mins = 420 + Math.floor(smoothstep(0.18, 0.55, p) * 50);
    s.clockTex.draw(mins, p > 0.28);
    s.btn.position.y = p > 0.22 && p < 0.34 ? 1.84 : 1.92;
    if (p < 0.25) {
      pose = 'idle';
      expr = 'sleepy';
    } else if (p < 0.58) {
      pose = 'floatPanic';
      expr = 'panic';
      hero.mesh.position.set(-2.55, 1.68 + Math.sin(t * 5) * 0.12, -0.35);
    } else if (p < 0.84) {
      pose = 'sprint';
      expr = 'panic';
      oneShoe = true;
    } else {
      pose = 'pointRight';
      expr = 'determined';
    }
  } else if (index === 2) {
    s.feedTex.draw(t);
    s.phoneGroup.position.y = 2.25 + Math.sin(t * 2) * 0.08;
    pose = p < 0.55 ? 'holdPhone' : p < 0.8 ? 'floatPanic' : 'pointRight';
    expr = p < 0.3 ? 'smug' : p < 0.8 ? 'mindblown' : 'determined';
  } else if (index === 3) {
    s.mug.rotation.y = t * 0.8;
    s.glass.position.y = 1.52 + (p > 0.72 ? Math.abs(Math.sin(t * 4)) * 0.14 : 0);
    pose = p < 0.68 ? 'sitCoffee' : 'pointRight';
    expr = p < 0.45 ? 'sleepy' : p < 0.72 ? 'panic' : 'celebrate';
  } else if (index === 4) {
    s.signs.forEach((m, i) => {
      m.position.y = 3.9 + Math.sin(t * 2.5 + i * 1.4) * 0.12;
      m.visible = p < 0.52 || i === 0;
    });
    pose = p < 0.4 ? 'sprint' : p < 0.72 ? 'floatPanic' : 'pointRight';
    expr = p < 0.72 ? 'mindblown' : 'smug';
  } else if (index === 5) {
    const shrink = p > 0.52 ? 1 - smoothstep(0.52, 0.85, p) * 0.65 : 1;
    s.giantTask.scale.set(1, shrink, 1);
    s.giantTask.position.y = 1.25 * shrink;
    s.tinyStep.rotation.y = t * 1.5;
    pose = p < 0.5 ? 'panic' : 'celebrate';
    expr = p < 0.5 ? 'panic' : 'determined';
  } else if (index === 6) {
    s.tabs.forEach((c, i) => {
      c.position.y = 3.05 + Math.floor(i / 3) * 0.9 + Math.sin(t * 3 + i) * 0.14;
      c.visible = p < 0.78 || i < 2;
    });
    pose = p < 0.75 ? 'floatPanic' : 'pointRight';
    expr = p < 0.45 ? 'sleepy' : p < 0.78 ? 'panic' : 'determined';
  } else {
    const rise = smoothstep(0.45, 0.95, p);
    s.winGlow.mat.emissiveIntensity = lerp(0.15, 0.95, rise);
    scene.background.setHex(p > 0.55 ? 0xfef3c7 : 0x1e293b);
    pose = p > 0.72 ? 'celebrate' : p > 0.42 ? 'wave' : 'pointRight';
    expr = p > 0.65 ? 'celebrate' : 'determined';
  }

  hero.render({ t, pose, expr, speaking: true, oneShoe });
  captions.update(t);
  composer.render();
}

window.__SET_TIME = setTime;
setTime(0);
