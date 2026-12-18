import * as THREE from 'three';

function makeDynamicBoard(width = 960, height = 580) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { c, ctx, tex, width, height };
}

function drawBoardHeader(ctx, width, title, accent = '#FFE500', bg = '#1A3A2E') {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, 580);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  for (let gx = 40; gx < width; gx += 80) {
    ctx.beginPath();
    ctx.moveTo(gx, 88);
    ctx.lineTo(gx, 540);
    ctx.stroke();
  }
  ctx.fillStyle = accent;
  ctx.font = '800 34px "Nunito", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, 44, 58);

  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(44, 76);
  ctx.lineTo(width - 44, 76);
  ctx.stroke();
}

export function createChecklistBoard() {
  const { ctx, tex, width } = makeDynamicBoard();
  let lastBucket = -1;
  const items = [
    '01  THE 5-MIN SNOOZE TRAP',
    '02  MORNING PHONE HIJACK',
    '03  COFFEE BEFORE WATER',
    '04  THE DOORWAY MEMORY WIPE',
    '05  THE 2-MINUTE WALL',
    '06  OPEN TABS & DECISION FATIGUE',
    '07  REVENGE BEDTIME PROCRASTINATION'
  ];

  function draw(p = 1) {
    const lit = Math.min(7, Math.floor(p * 8.2));
    if (lit === lastBucket) return;
    lastBucket = lit;
    drawBoardHeader(ctx, width, '7 WAYS YOUR BRAIN SABOTAGES YOU', '#FFE500', '#162736');

    items.forEach((label, idx) => {
      const y = 132 + idx * 60;
      const active = idx <= lit;
      ctx.fillStyle = active ? 'rgba(96, 165, 250, 0.22)' : 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = active ? '#60A5FA' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(48, y - 34, width - 96, 46, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = active ? '#FFE500' : '#94A3B8';
      ctx.font = '800 25px "Nunito", sans-serif';
      ctx.fillText(label, 72, y - 3);
    });
    tex.needsUpdate = true;
  }

  draw(0.2);
  return { tex, draw };
}

export function createSnoozeBoard() {
  const { ctx, tex, width } = makeDynamicBoard();
  let lastQ = -1;

  function draw(p = 0) {
    const q = Math.round(p * 60);
    if (q === lastQ) return;
    lastQ = q;
    drawBoardHeader(ctx, width, 'TRAP #1: SLEEP INERTIA CYCLE', '#FFE500', '#1D3B2F');

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(80, 120);
    ctx.lineTo(80, 490);
    ctx.lineTo(880, 490);
    ctx.stroke();

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '700 22px "Nunito", sans-serif';
    ctx.fillText('AWAKE', 95, 145);
    ctx.fillText('DEEP SLEEP', 95, 475);

    const maxX = 80 + 770 * Math.min(1, p * 1.1);
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 9;
    ctx.beginPath();
    for (let x = 80; x <= maxX; x += 6) {
      const k = (x - 80) / 770;
      const y = 295 + Math.sin(k * Math.PI * 2.8) * 125;
      if (x === 80) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (p > 0.42) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.fillRect(540, 325, 220, 145);
      ctx.strokeRect(540, 325, 220, 145);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 24px "Nunito", sans-serif';
      ctx.fillText('SNOOZE TRAP!', 562, 365);
      ctx.fillStyle = '#FFE500';
      ctx.font = '800 26px "Nunito", sans-serif';
      ctx.fillText('5 MIN -> 50 MIN', 556, 415);
    }
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

export function createDopamineBoard() {
  const { ctx, tex, width } = makeDynamicBoard();
  let lastQ = -1;

  function draw(p = 0) {
    const q = Math.round(p * 60);
    if (q === lastQ) return;
    lastQ = q;
    drawBoardHeader(ctx, width, 'TRAP #2: DOPAMINE HIJACK IN BED', '#60A5FA', '#111827');

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(75, 360);
    ctx.lineTo(890, 360);
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 22px "Nunito", sans-serif';
    ctx.fillText('NORMAL BASELINE', 90, 348);

    const spikeH = Math.min(1, p * 1.4) * 230;
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(180, 360 - spikeH, 160, spikeH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 24px "Nunito", sans-serif';
    ctx.fillText('90s PHONE', 184, 398);
    ctx.fillStyle = '#FFE500';
    ctx.fillText('+250% SPIKE', 176, Math.max(120, 345 - spikeH));

    if (p > 0.35) {
      const dipH = Math.min(1, (p - 0.35) * 1.8) * 130;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(540, 360, 180, dipH);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('REAL WORK', 555, 345);
      ctx.fillStyle = '#FCA5A5';
      ctx.fillText('FEELS GRAY', 550, 395 + dipH * 0.7);
    }
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

export function createAdenosineBoard() {
  const { ctx, tex, width } = makeDynamicBoard();
  let lastQ = -1;

  function draw(p = 0) {
    const q = Math.round(p * 60);
    if (q === lastQ) return;
    lastQ = q;
    drawBoardHeader(ctx, width, 'TRAP #3: CAFFEINE TIMING VS CRASH', '#FBBF24', '#261C15');

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(80, 480);
    ctx.lineTo(880, 480);
    ctx.stroke();

    const times = ['0 MIN (WAKE)', '60 MIN (CORTISOL)', '2:00 PM (CRASH!)'];
    times.forEach((lbl, i) => {
      ctx.fillStyle = '#FDE68A';
      ctx.font = '800 22px "Nunito", sans-serif';
      ctx.fillText(lbl, 95 + i * 265, 520);
    });

    const prog = Math.min(1, p * 1.15);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(110, 420);
    if (prog > 0.2) ctx.lineTo(390, 210);
    if (prog > 0.65) ctx.lineTo(740, 468);
    ctx.stroke();

    if (prog > 0.55) {
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.roundRect(575, 145, 290, 110, 16);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 26px "Nunito", sans-serif';
      ctx.fillText('ADENOSINE FLOOD!', 596, 195);
      ctx.fillStyle = '#FFE500';
      ctx.font = '800 22px "Nunito", sans-serif';
      ctx.fillText('WAIT 60 MIN + WATER FIRST', 592, 232);
    }
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

export function createMemoryBoard() {
  const { ctx, tex, width } = makeDynamicBoard();
  let lastQ = -1;

  function draw(p = 0) {
    const q = Math.round(p * 60);
    if (q === lastQ) return;
    lastQ = q;
    drawBoardHeader(ctx, width, 'TRAP #4: THE DOORWAY MEMORY WIPE', '#A7F3D0', '#162C30');

    ctx.fillStyle = '#1E40AF';
    ctx.beginPath();
    ctx.roundRect(65, 160, 230, 210, 18);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 26px "Nunito", sans-serif';
    ctx.fillText('ROOM A', 120, 215);
    ctx.fillStyle = '#FFE500';
    ctx.font = '800 22px "Nunito", sans-serif';
    ctx.fillText('"GET CHARGER"', 92, 275);

    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(420, 145, 110, 250);
    ctx.fillStyle = '#111827';
    ctx.font = '900 24px "Nunito", sans-serif';
    ctx.fillText('DOOR', 440, 278);

    const crossed = p > 0.45;
    ctx.fillStyle = crossed ? '#7F1D1D' : '#1E293B';
    ctx.beginPath();
    ctx.roundRect(655, 160, 240, 210, 18);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 26px "Nunito", sans-serif';
    ctx.fillText('ROOM B', 720, 215);
    ctx.fillStyle = crossed ? '#FCA5A5' : '#94A3B8';
    ctx.font = '800 24px "Nunito", sans-serif';
    ctx.fillText(crossed ? 'WHY AM I HERE?!' : 'NEW FOLDER...', 675, 280);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = '800 24px "Nunito", sans-serif';
    ctx.fillText('FIX: SAY THE 3-WORD MISSION OUT LOUD!', 195, 470);
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

export function createAmygdalaBoard() {
  const { ctx, tex, width } = makeDynamicBoard();
  let lastQ = -1;

  function draw(p = 0) {
    const q = Math.round(p * 60);
    if (q === lastQ) return;
    lastQ = q;
    drawBoardHeader(ctx, width, 'TRAP #5: THE 2-MINUTE WALL', '#FCA5A5', '#271929');

    const wallShrink = p > 0.5 ? 1 - Math.min(1, (p - 0.5) * 1.8) * 0.65 : 1;
    const h = 250 * wallShrink;
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(140, 420 - h, 170, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 24px "Nunito", sans-serif';
    ctx.fillText('BIG TASK', 165, 456);
    ctx.fillStyle = '#FFE500';
    ctx.fillText(p > 0.55 ? 'FEAR DROPPED!' : 'AMYGDALA ALARM', 120, Math.max(125, 405 - h));

    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.roundRect(470, 175, 410, 220, 18);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 28px "Nunito", sans-serif';
    ctx.fillText('CROSS 2 MINUTES:', 520, 235);
    ctx.fillStyle = '#FEF3C7';
    ctx.font = '800 25px "Nunito", sans-serif';
    ctx.fillText('1. OPEN BLANK DOC', 520, 295);
    ctx.fillText('2. WRITE 1 UGLY LINE', 520, 345);
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

export function createRamBoard() {
  const { ctx, tex, width } = makeDynamicBoard();
  let lastQ = -1;

  function draw(p = 0) {
    const q = Math.round(p * 60);
    if (q === lastQ) return;
    lastQ = q;
    drawBoardHeader(ctx, width, 'TRAP #6: OPEN TABS DRAIN BATTERY', '#FDE047', '#1E2433');

    const pct = Math.max(12, Math.round(100 - p * 86));
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.strokeRect(85, 155, 420, 120);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(505, 190, 22, 50);

    ctx.fillStyle = pct > 45 ? '#22C55E' : '#EF4444';
    ctx.fillRect(95, 165, 400 * (pct / 100), 100);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 42px "Nunito", sans-serif';
    ctx.fillText(`WILLPOWER: ${pct}%`, 125, 228);

    ctx.fillStyle = '#93C5FD';
    ctx.font = '800 28px "Nunito", sans-serif';
    ctx.fillText(`OPEN TABS: ${Math.round(3 + p * 14)} / 4 MAX`, 580, 215);
    ctx.fillStyle = '#FCA5A5';
    ctx.fillText('DECISION OVERLOAD', 580, 265);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = '800 26px "Nunito", sans-serif';
    ctx.fillText('FIX: DUMP TASKS ON PAPER + MAX 2 WINDOWS', 120, 410);
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

export function createResetBoard() {
  const { ctx, tex, width } = makeDynamicBoard();
  let lastStep = -1;

  function draw(p = 0) {
    const step = Math.min(4, Math.floor(p * 5));
    if (step === lastStep) return;
    lastStep = step;
    drawBoardHeader(ctx, width, 'THE 4-STEP NIGHT & MORNING RESET', '#34D399', '#122620');

    const lines = [
      '1. DIM BRIGHT SCREENS 30 MIN EARLY',
      '2. PARK YOUR PHONE OUTSIDE BED REACH',
      '3. PUT WATER GLASS BY THE SINK',
      '4. WRITE TOMORROW STEP #1 ON A NOTE'
    ];
    lines.forEach((txt, i) => {
      const y = 165 + i * 92;
      const done = i <= step;
      ctx.fillStyle = done ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255,255,255,0.06)';
      ctx.strokeStyle = done ? '#34D399' : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(65, y - 42, width - 130, 62, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = done ? '#FFE500' : '#CBD5E1';
      ctx.font = '800 27px "Nunito", sans-serif';
      ctx.fillText(txt, 95, y);
    });
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}

export function createDigitalClockTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  let lastStr = '';

  function draw(minutesFloat, redAlert = false) {
    const total = Math.floor(minutesFloat);
    const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
    const mm = String(total % 60).padStart(2, '0');
    const key = `${hh}:${mm}|${redAlert ? 1 : 0}`;
    if (key === lastStr) return;
    lastStr = key;

    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = redAlert ? '#EF4444' : '#38BDF8';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 488, 232);

    ctx.fillStyle = redAlert ? '#FF4D4D' : '#67E8F9';
    ctx.font = '900 120px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${hh}:${mm}`, 256, 134);
    tex.needsUpdate = true;
  }

  draw(420, false);
  return { tex, draw };
}

export function createPhoneFeedTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 900;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  let lastQ = -1;

  function draw(t = 0) {
    const q = Math.round(t * 20);
    if (q === lastQ) return;
    lastQ = q;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 512, 900);

    const offset = (t * 140) % 240;
    const cols = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#8B5CF6'];
    for (let i = -1; i < 5; i++) {
      const y = i * 240 - offset;
      ctx.fillStyle = cols[(i + 5) % cols.length];
      ctx.beginPath();
      ctx.roundRect(28, y + 18, 456, 204, 22);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(256, y + 118, 42, 0, Math.PI * 2);
      ctx.fill();
    }
    tex.needsUpdate = true;
  }

  draw(0);
  return { tex, draw };
}
