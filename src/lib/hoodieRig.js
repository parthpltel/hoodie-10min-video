import * as THREE from 'three';

const INK = '#1E2433';
const WHITE = '#F2F5FA';

/**
 * Sky-Blue Hoodie Boy 1-to-1 animated character rig with cuff-aligned 5-fingered hands,
 * spiky white anime-eyed head, drawstrings, kangaroo pocket, and comic sneaker/sock gags.
 */
export function createHoodieCharacter(scale = 2.9) {
  const canvas = document.createElement('canvas');
  canvas.width = 680;
  canvas.height = 880;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(scale * (680 / 880), scale), mat);
  let lastKey = '';

  function drawHand(x, y, armAngle = 0, thumbSide = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(armAngle + Math.PI / 2);
    ctx.scale(thumbSide, 1);
    ctx.fillStyle = WHITE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.quadraticCurveTo(-13, -8, -16, -16);
    ctx.lineTo(-22, -26);
    ctx.quadraticCurveTo(-24, -32, -18, -32);
    ctx.quadraticCurveTo(-15, -31, -13, -22);
    ctx.lineTo(-14, -37);
    ctx.quadraticCurveTo(-14, -44, -8, -42);
    ctx.quadraticCurveTo(-5, -40, -5, -24);
    ctx.lineTo(-3, -41);
    ctx.quadraticCurveTo(-2, -48, 4, -46);
    ctx.quadraticCurveTo(6, -42, 4, -24);
    ctx.lineTo(9, -38);
    ctx.quadraticCurveTo(11, -43, 16, -40);
    ctx.quadraticCurveTo(17, -36, 12, -20);
    ctx.quadraticCurveTo(15, -17, 22, -21);
    ctx.quadraticCurveTo(28, -22, 29, -16);
    ctx.quadraticCurveTo(29, -11, 22, -9);
    ctx.quadraticCurveTo(16, -6, 13, -4);
    ctx.quadraticCurveTo(12, 0, 10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawSneaker(x, y, tilt = 0, facingRight = true, missing = false) {
    if (missing) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.fillStyle = WHITE;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(facingRight ? 8 : -8, 12, 26, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facingRight ? 1 : -1, 1);
    ctx.rotate(tilt);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.lineJoin = 'round';

    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.roundRect(-24, -22, 42, 26, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#93C5FD';
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.lineTo(18, -8);
    ctx.quadraticCurveTo(36, 0, 38, 16);
    ctx.lineTo(-28, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.quadraticCurveTo(38, 0, 40, 16);
    ctx.lineTo(10, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.roundRect(-30, 14, 72, 14, 7);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 4.5;
    for (let l = 0; l < 3; l++) {
      ctx.beginPath();
      ctx.moveTo(-2, -10 + l * 6);
      ctx.lineTo(12, -10 + l * 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCoffeeCup(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = WHITE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-18, -20, 36, 38, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(20, -2, 9, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-5, -26);
    ctx.quadraticCurveTo(-12, -38, -4, -48);
    ctx.moveTo(6, -26);
    ctx.quadraticCurveTo(13, -38, 5, -48);
    ctx.stroke();
    ctx.restore();
  }

  function drawPhoneProp(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-16, -28, 32, 54, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#60A5FA';
    ctx.beginPath();
    ctx.roundRect(-11, -21, 22, 38, 3);
    ctx.fill();
    ctx.restore();
  }

  function drawHoodieBody(cx, topY, botY, pose, t) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawSleeve = (sx, sy, mx, my, ex, ey, wristFlex, thumbSide) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 55;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = '#93C5FD';
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      const ang = Math.atan2(ey - my, ex - mx);
      const hx = ex + Math.cos(ang) * 4;
      const hy = ey + Math.sin(ang) * 4;
      drawHand(hx, hy, ang + wristFlex, thumbSide);

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);
      ctx.fillStyle = '#7FB6FC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.roundRect(-10, -23, 20, 46, 7);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    if (pose === 'wave' || pose === 'sheepishWave') {
      const waveWiggle = Math.sin(t * 9) * 0.16;
      drawSleeve(cx - 58, topY + 34, cx - 102, topY + 26, cx - 134, topY - 26, -0.12 + waveWiggle, 1);
      drawSleeve(cx + 58, topY + 34, cx + 96, topY + 68, cx + 114, topY + 112, 0.08, 1);
    } else if (pose === 'floatPanic') {
      const flail = Math.sin(t * 14) * 22;
      drawSleeve(cx - 58, topY + 34, cx - 104, topY + 22, cx - 134, topY - 8 + flail, -0.1, 1);
      drawSleeve(cx + 58, topY + 34, cx + 104, topY + 22, cx + 134, topY - 8 - flail, 0.1, -1);
    } else if (pose === 'sprint') {
      const swing = Math.sin(t * 15) * 42;
      drawSleeve(cx - 55, topY + 34, cx - 94, topY + 60, cx - 114, topY + 84 + swing, 0.0, 1);
      drawSleeve(cx + 55, topY + 34, cx + 94, topY + 60, cx + 114, topY + 84 - swing, 0.0, -1);
    } else if (pose === 'sitCoffee') {
      drawSleeve(cx - 56, topY + 34, cx - 86, topY + 75, cx - 102, topY + 108, 0.0, 1);
      drawSleeve(cx + 56, topY + 34, cx + 88, topY + 60, cx + 108, topY + 64, -0.12, -1);
      drawCoffeeCup(cx + 146, topY + 56);
    } else if (pose === 'holdPhone') {
      drawSleeve(cx - 56, topY + 34, cx - 86, topY + 75, cx - 102, topY + 108, 0.0, 1);
      drawSleeve(cx + 56, topY + 34, cx + 86, topY + 58, cx + 104, topY + 50, -0.15, -1);
      drawPhoneProp(cx + 130, topY + 36);
    } else if (pose === 'pointRight') {
      const bob = Math.sin(t * 6) * 8;
      drawSleeve(cx - 56, topY + 34, cx - 88, topY + 75, cx - 106, topY + 110, 0.0, 1);
      drawSleeve(cx + 56, topY + 34, cx + 98, topY + 32, cx + 138, topY + 16 + bob, -0.05, -1);
    } else if (pose === 'celebrate') {
      const cheer = Math.sin(t * 10) * 10;
      drawSleeve(cx - 58, topY + 34, cx - 102, topY + 20, cx - 134, topY - 30 + cheer, -0.12, 1);
      drawSleeve(cx + 58, topY + 34, cx + 102, topY + 20, cx + 134, topY - 30 - cheer, 0.12, -1);
    } else {
      drawSleeve(cx - 56, topY + 34, cx - 88, topY + 75, cx - 106, topY + 110, 0.0, 1);
      drawSleeve(cx + 56, topY + 34, cx + 92, topY + 42, cx + 106, topY + 14, 0.1, -1);
    }

    ctx.fillStyle = '#93C5FD';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 66, topY + 18);
    ctx.quadraticCurveTo(cx - 88, botY - 26, cx - 78, botY);
    ctx.lineTo(cx + 78, botY);
    ctx.quadraticCurveTo(cx + 88, botY - 26, cx + 66, topY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
    ctx.beginPath();
    ctx.roundRect(cx - 72, botY - 28, 144, 24, 6);
    ctx.fill();

    ctx.fillStyle = '#7FB6FC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.roundRect(cx - 78, botY - 20, 156, 22, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#85BAFC';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(cx - 44, botY - 82);
    ctx.quadraticCurveTo(cx, botY - 78, cx + 44, botY - 82);
    ctx.quadraticCurveTo(cx + 50, botY - 50, cx + 56, botY - 22);
    ctx.lineTo(cx - 56, botY - 22);
    ctx.quadraticCurveTo(cx - 50, botY - 50, cx - 44, botY - 82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx, topY + 18, 30, 0, Math.PI);
    ctx.fill();

    ctx.fillStyle = '#93C5FD';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(cx - 74, topY + 12);
    ctx.quadraticCurveTo(cx - 60, topY + 46, cx, topY + 34);
    ctx.quadraticCurveTo(cx + 60, topY + 46, cx + 74, topY + 12);
    ctx.quadraticCurveTo(cx + 58, topY - 12, cx, topY + 2);
    ctx.quadraticCurveTo(cx - 58, topY - 12, cx - 74, topY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (const side of [-1, 1]) {
      const sx = cx + side * 24;
      const sy = topY + 26;
      const ex = cx + side * 28;
      const ey = topY + 90;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + side * 5, sy + 32, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = WHITE;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + side * 5, sy + 32, ex, ey);
      ctx.stroke();

      ctx.fillStyle = WHITE;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(ex, ey + 3, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function traceHeadPath(cx, headY) {
    ctx.beginPath();
    ctx.moveTo(cx - 102, headY + 12);
    ctx.bezierCurveTo(cx - 114, headY - 58, cx - 80, headY - 94, cx - 44, headY - 104);
    ctx.quadraticCurveTo(cx - 96, headY - 106, cx - 86, headY - 134);
    ctx.quadraticCurveTo(cx - 46, headY - 124, cx - 22, headY - 116);
    ctx.quadraticCurveTo(cx - 28, headY - 154, cx - 2, headY - 166);
    ctx.quadraticCurveTo(cx + 10, headY - 134, cx + 22, headY - 122);
    ctx.quadraticCurveTo(cx + 46, headY - 146, cx + 62, headY - 140);
    ctx.quadraticCurveTo(cx + 48, headY - 116, cx + 52, headY - 106);
    ctx.quadraticCurveTo(cx + 76, headY - 122, cx + 82, headY - 112);
    ctx.quadraticCurveTo(cx + 66, headY - 96, cx + 68, headY - 88);
    ctx.bezierCurveTo(cx + 104, headY - 62, cx + 112, headY - 16, cx + 102, headY + 26);
    ctx.bezierCurveTo(cx + 88, headY + 96, cx + 44, headY + 112, cx, headY + 112);
    ctx.bezierCurveTo(cx - 44, headY + 112, cx - 90, headY + 92, cx - 102, headY + 12);
    ctx.closePath();
  }

  function drawHead(cx, headY, expr, talkOpen, blink, t) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    traceHeadPath(cx, headY);
    ctx.fillStyle = WHITE;
    ctx.fill();

    ctx.save();
    traceHeadPath(cx, headY);
    ctx.clip();
    ctx.fillStyle = '#DFE7F4';
    ctx.beginPath();
    ctx.ellipse(cx + 60, headY + 72, 85, 65, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    traceHeadPath(cx, headY);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.stroke();

    for (const side of [-1, 1]) {
      const bx = cx + side * 62;
      const by = headY + 34;
      const grad = ctx.createRadialGradient(bx, by, 4, bx, by, 26);
      grad.addColorStop(0, 'rgba(255, 130, 140, 0.52)');
      grad.addColorStop(1, 'rgba(255, 130, 140, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(235, 105, 120, 0.55)';
      ctx.lineWidth = 2.6;
      for (let h = -1; h <= 1; h++) {
        ctx.beginPath();
        ctx.moveTo(bx + h * 7 - 2, by + 5);
        ctx.lineTo(bx + h * 7 + 2, by - 4);
        ctx.stroke();
      }
    }

    const eyeY = headY + 4;
    for (const side of [-1, 1]) {
      const ex = cx + side * 42;
      if (blink || expr === 'celebrate') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        if (expr === 'celebrate') {
          ctx.arc(ex, eyeY + 8, 22, Math.PI * 1.15, Math.PI * 1.85);
        } else {
          ctx.moveTo(ex - 22, eyeY + 4);
          ctx.quadraticCurveTo(ex, eyeY + 12, ex + 22, eyeY + 4);
        }
        ctx.stroke();
      } else {
        const eh = expr === 'sleepy' ? 20 : 32;
        ctx.fillStyle = WHITE;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 27, eh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#3B1E14';
        ctx.beginPath();
        ctx.ellipse(ex + side * 1, eyeY + 1, 20, Math.min(eh - 3, 25), 0, 0, Math.PI * 2);
        ctx.fill();

        if (expr === 'sleepy') {
          ctx.fillStyle = '#E6EDF7';
          ctx.beginPath();
          ctx.ellipse(ex, eyeY - 12, 26, 12, 0, Math.PI, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(ex - 26, eyeY - 6);
          ctx.quadraticCurveTo(ex, eyeY - 12, ex + 26, eyeY - 6);
          ctx.stroke();
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - 7, eyeY - 8, 7.5, 0, Math.PI * 2);
        ctx.arc(ex + 9, eyeY + 8, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    for (const side of [-1, 1]) {
      const ex = cx + side * 42;
      ctx.beginPath();
      if (expr === 'panic' || expr === 'mindblown') {
        ctx.moveTo(ex - 20, eyeY - 36);
        ctx.quadraticCurveTo(ex, eyeY - 48, ex + 20, eyeY - 36);
      } else if (expr === 'determined' || expr === 'smug') {
        ctx.moveTo(ex - 20, eyeY - (side < 0 ? 36 : 42));
        ctx.lineTo(ex + 18, eyeY - (side < 0 ? 42 : 36));
      } else if (expr === 'sleepy') {
        ctx.moveTo(ex - 18, eyeY - 30);
        ctx.quadraticCurveTo(ex, eyeY - 34, ex + 18, eyeY - 30);
      } else {
        ctx.moveTo(ex - 18, eyeY - 38);
        ctx.quadraticCurveTo(ex, eyeY - 46, ex + 18, eyeY - 38);
      }
      ctx.stroke();
    }

    const my = headY + 56;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    if (expr === 'panic' || expr === 'mindblown') {
      ctx.fillStyle = '#7F1D2E';
      ctx.beginPath();
      ctx.ellipse(cx, my + 4, 20, 17 + talkOpen * 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F47280';
      ctx.beginPath();
      ctx.ellipse(cx, my + 12, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expr === 'sleepy') {
      ctx.beginPath();
      ctx.ellipse(cx, my + 4, 14, 7 + talkOpen * 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7F1D2E';
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#7F1D2E';
      ctx.beginPath();
      ctx.moveTo(cx - 32, my - 4);
      ctx.quadraticCurveTo(cx, my + 2, cx + 32, my - 4);
      ctx.quadraticCurveTo(cx + 28, my + 28 + talkOpen * 12, cx, my + 28 + talkOpen * 12);
      ctx.quadraticCurveTo(cx - 28, my + 28 + talkOpen * 12, cx - 32, my - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F47280';
      ctx.beginPath();
      ctx.ellipse(cx, my + 18 + talkOpen * 5, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (expr === 'panic' || expr === 'sleepy' || expr === 'mindblown') {
      const sy = headY - 42 + Math.sin(t * 7) * 5;
      ctx.fillStyle = '#7DD3FC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx + 88, sy - 16);
      ctx.quadraticCurveTo(cx + 102, sy + 4, cx + 88, sy + 14);
      ctx.quadraticCurveTo(cx + 74, sy + 4, cx + 88, sy - 16);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function render({
    t = 0,
    pose = 'wave',
    expr = 'smug',
    speaking = true,
    oneShoe = false
  } = {}) {
    const q = Math.round(t * 30);
    const key = `${q}|${pose}|${expr}|${speaking ? 1 : 0}|${oneShoe ? 1 : 0}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, 680, 880);

    const cx = 340;
    const bounce =
      pose === 'sprint'
        ? Math.abs(Math.sin(t * 14)) * -16
        : pose === 'floatPanic'
          ? Math.sin(t * 5) * 14
          : Math.sin(t * 3.5) * 3;
    const headY = 236 + bounce;
    const topY = 368 + bounce;
    const botY = 588 + bounce;

    const cycle = t % 3.6;
    const blink = cycle > 3.44;
    const talkOpen = speaking ? 0.35 + Math.abs(Math.sin(t * 16)) * 0.65 : 0;

    ctx.strokeStyle = INK;
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, headY + 95);
    ctx.lineTo(cx, topY + 24);
    ctx.stroke();

    const hipY = botY - 8;
    const legSwing = pose === 'sprint' ? Math.sin(t * 14) * 36 : 0;
    const legLiftL = pose === 'sprint' ? Math.max(0, Math.sin(t * 14)) * -26 : 0;
    const legLiftR = pose === 'sprint' ? Math.max(0, -Math.sin(t * 14)) * -26 : 0;

    ctx.strokeStyle = '#151B2B';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(cx - 38, hipY + 70);
    ctx.lineTo(cx - 46 - legSwing * 0.45, 792 + legLiftL);
    ctx.moveTo(cx + 38, hipY + 70);
    ctx.lineTo(cx + 46 + legSwing * 0.45, 792 + legLiftR);
    ctx.stroke();

    drawSneaker(cx - 52 - legSwing * 0.45, 812 + legLiftL, legLiftL * 0.01, false, false);
    drawSneaker(cx + 52 + legSwing * 0.45, 812 + legLiftR, legLiftR * 0.01, true, oneShoe);

    ctx.fillStyle = '#252B3B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 72, hipY);
    ctx.lineTo(cx - 82, hipY + 94);
    ctx.lineTo(cx - 8, hipY + 94);
    ctx.lineTo(cx, hipY + 46);
    ctx.lineTo(cx + 8, hipY + 94);
    ctx.lineTo(cx + 82, hipY + 94);
    ctx.lineTo(cx + 72, hipY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawHoodieBody(cx, topY, botY, pose, t);
    drawHead(cx, headY, expr, talkOpen, blink, t);

    tex.needsUpdate = true;
  }

  render();
  return { mesh, render, tex };
}
