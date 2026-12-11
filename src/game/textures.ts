import * as THREE from 'three';

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Classic Roblox studded plastic texture */
export function createStudTexture(
  baseHex: string,
  studHighlight: string,
  studShadow: string,
  maxAnisotropy: number,
  repeatX = 4,
  repeatY = 4
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle tile bevel grid
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  const cells = 2;
  const cell = size / cells;
  for (let i = 0; i <= cells; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * cell);
    ctx.lineTo(size, i * cell);
    ctx.stroke();
  }

  // Roblox circular studs
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const cx = gx * cell + cell / 2;
      const cy = gy * cell + cell / 2;
      const r = cell * 0.27;

      // Drop shadow under stud
      ctx.beginPath();
      ctx.arc(cx + 3, cy + 4, r, 0, Math.PI * 2);
      ctx.fillStyle = studShadow;
      ctx.fill();

      // Main stud disc
      const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      grad.addColorStop(0, studHighlight);
      grad.addColorStop(1, baseHex);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  return finalizeTexture(canvas, maxAnisotropy, repeatX, repeatY, true);
}

/** Realistic 4-lane real-life asphalt road texture with double yellow center median, white dashed lane dividers & subtle tire wear */
export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Natural weathered slate-charcoal asphalt base
  ctx.fillStyle = '#252a34';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle darker tire wear bands down each of the 4 driving lanes
  const laneCenters = [84, 192, 320, 428];
  laneCenters.forEach((ly) => {
    const wear = ctx.createLinearGradient(0, ly - 32, 0, ly + 32);
    wear.addColorStop(0, 'rgba(12, 15, 22, 0)');
    wear.addColorStop(0.5, 'rgba(12, 15, 22, 0.22)');
    wear.addColorStop(1, 'rgba(12, 15, 22, 0)');
    ctx.fillStyle = wear;
    ctx.fillRect(0, ly - 32, 512, 64);
  });

  // Natural mineral asphalt aggregate grain & subtle tarmac repairs
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73 + (i % 17) * 19) % 512;
    const y = (i * 137 + (i % 13) * 23) % 512;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(255,255,255,0.045)'
        : i % 2 === 0
          ? 'rgba(0,0,0,0.14)'
          : 'rgba(148,163,184,0.035)';
    ctx.fillRect(x, y, 2 + (i % 2), 2 + (i % 2));
  }

  // Subtle asphalt gutter shading along outer edges
  const topGutter = ctx.createLinearGradient(0, 0, 0, 26);
  topGutter.addColorStop(0, 'rgba(10, 14, 22, 0.45)');
  topGutter.addColorStop(1, 'rgba(10, 14, 22, 0)');
  ctx.fillStyle = topGutter;
  ctx.fillRect(0, 0, 512, 26);
  const botGutter = ctx.createLinearGradient(0, 486, 0, 512);
  botGutter.addColorStop(0, 'rgba(10, 14, 22, 0)');
  botGutter.addColorStop(1, 'rgba(10, 14, 22, 0.45)');
  ctx.fillStyle = botGutter;
  ctx.fillRect(0, 486, 512, 26);

  // Crisp solid white shoulder edge stripes
  ctx.fillStyle = 'rgba(241, 245, 249, 0.84)';
  ctx.fillRect(0, 22, 512, 8);
  ctx.fillRect(0, 482, 512, 8);

  // Crisp white dashed lane dividers (2 lanes each way)
  ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
  for (let x = 22; x < 512; x += 128) {
    ctx.fillRect(x, 134, 68, 8);
    ctx.fillRect(x, 370, 68, 8);
  }

  // Real-life Double Solid Yellow Center Median Lines
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 245, 512, 8);
  ctx.fillRect(0, 259, 512, 8);

  return finalizeTexture(canvas, maxAnisotropy, 6, 1, true);
}

/** Clean asphalt intersection box with white perimeter stop lines */
export function createIntersectionAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#252a34';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 900; i++) {
    const x = (i * 59) % 256;
    const y = (i * 107) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp white stop bars on the 4 entry edges
  ctx.fillStyle = 'rgba(241, 245, 249, 0.82)';
  ctx.fillRect(14, 6, 108, 7);
  ctx.fillRect(134, 243, 108, 7);
  ctx.fillRect(6, 134, 7, 108);
  ctx.fillRect(243, 14, 7, 108);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Hardwood studio floor texture */
export function createWoodFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3b2c22';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const tone = i % 2 === 0 ? '#443326' : '#38291f';
    ctx.fillStyle = tone;
    ctx.fillRect(0, i * plankH, 512, plankH - 2);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, (i + 1) * plankH - 2, 512, 2);

    // Subtle vertical seam
    const seamX = ((i * 173 + 90) % 420) + 40;
    ctx.fillRect(seamX, i * plankH, 2, plankH);
  }

  return finalizeTexture(canvas, maxAnisotropy, 2, 2, true);
}

/** Crisp Roblox character face texture */
export function createAvatarFaceTexture(
  skinHex: string,
  lockedIn: boolean,
  withShades: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 256, 256);

  if (withShades) {
    // Bold Roblox blocky shades
    ctx.fillStyle = '#090d16';
    ctx.fillRect(36, 86, 84, 48);
    ctx.fillRect(136, 86, 84, 48);
    ctx.fillRect(116, 98, 24, 14);

    // Crisp amber glint across lenses
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(46, 96, 28, 8);
    ctx.fillRect(146, 96, 28, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(46, 108, 16, 5);
    ctx.fillRect(146, 108, 16, 5);
  } else {
    // Classic Roblox eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(90, 108, 11, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(166, 108, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(86, 102, 4, 0, Math.PI * 2);
    ctx.arc(162, 102, 4, 0, Math.PI * 2);
    ctx.fill();

    if (lockedIn) {
      // Determined brows
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(68, 82);
      ctx.lineTo(108, 92);
      ctx.moveTo(188, 82);
      ctx.lineTo(148, 92);
      ctx.stroke();
    }
  }

  // Mouth
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (lockedIn) {
    // Confident locked-in smirk
    ctx.moveTo(96, 166);
    ctx.quadraticCurveTo(132, 178, 162, 156);
  } else {
    // Party NPC smile
    ctx.arc(128, 152, 26, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Hoodie torso front/back graphic ("HUSS") */
export function createHoodieTexture(hoodieHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = hoodieHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle hoodie pocket seam
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(46, 168, 164, 58);

  // Drawstrings
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(108, 16, 6, 64);
  ctx.fillRect(142, 16, 6, 64);

  // Chest graphic
  ctx.fillStyle = '#f59e0b';
  ctx.font = '800 44px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HUSS', 128, 134);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('LOCKED IN', 128, 158);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Monitor / Laptop screen with code & upward hustle chart */
export function createMonitorScreenTexture(
  variant: 'code' | 'chart' | 'terminal',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090e1a';
  ctx.fillRect(0, 0, 512, 320);

  // Top window bar
  ctx.fillStyle = '#151e32';
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText(
    variant === 'code' ? 'HUSS_ENGINE.TS' : variant === 'chart' ? 'TOWN_NET_WORTH +420%' : 'AUTO_HUSS_RUNNER',
    18,
    22
  );

  if (variant === 'code') {
    const lines = [
      ['#f59e0b', 220],
      ['#38bdf8', 310],
      ['#94a3b8', 180],
      ['#34d399', 360],
      ['#f59e0b', 260],
      ['#38bdf8', 290],
      ['#94a3b8', 210],
      ['#34d399', 390],
      ['#f59e0b', 160],
    ] as const;
    lines.forEach(([color, w], idx) => {
      ctx.fillStyle = color;
      const indent = (idx % 3) * 22 + 24;
      ctx.fillRect(indent, 56 + idx * 26, Math.min(w, 460 - indent), 12);
    });
  } else if (variant === 'chart') {
    // Grid lines
    ctx.strokeStyle = 'rgba(148,163,184,0.14)';
    ctx.lineWidth = 2;
    for (let y = 70; y < 290; y += 44) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(488, y);
      ctx.stroke();
    }
    // Upward golden chart line
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    const pts = [
      [30, 265],
      [95, 240],
      [155, 250],
      [220, 195],
      [290, 172],
      [360, 128],
      [425, 96],
      [480, 62],
    ];
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    // Glowing end marker
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(480, 62, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#34d399';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    const logs = [
      '> ama2kfest_invite: BLOCKED',
      '> pregame_fomo: IGNORED',
      '> huss_loop: RUNNING x5',
      '> sleep_mode: DISABLED',
      '> locked_in_rank: RISING',
      '> bloxtown_status: 1 / 49',
    ];
    logs.forEach((line, i) => {
      ctx.fillText(line, 22, 74 + i * 38);
    });
  }

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Illuminated town marquee sign ("AMA2KFEST" or "PREGAME") */
export function createMarqueeTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);

  // Border frame
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 66px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 104);

  ctx.fillStyle = accentHex;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 256, 150);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Floating 3D Roblox speech bubble sprite above town NPCs */
export function createSpeechBubbleTexture(text: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 144);

  // Rounded speech bubble box
  const r = 24;
  const x = 16;
  const y = 12;
  const w = 480;
  const h = 92;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(278, y + h);
  ctx.lineTo(256, 134);
  ctx.lineTo(234, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 70);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Server rack LED grid texture */
export function createServerRackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f1420';
  ctx.fillRect(0, 0, 256, 512);

  for (let row = 0; row < 10; row++) {
    const y = 16 + row * 48;
    ctx.fillStyle = '#1b2436';
    ctx.fillRect(16, y, 224, 36);

    // Ventilation vents
    ctx.fillStyle = '#090d16';
    for (let vx = 26; vx < 145; vx += 14) {
      ctx.fillRect(vx, y + 8, 8, 20);
    }

    // Status LEDs
    ctx.fillStyle = row % 3 === 0 ? '#f59e0b' : '#22c55e';
    ctx.fillRect(172, y + 12, 12, 12);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(196, y + 12, 12, 12);
    ctx.fillStyle = row % 2 === 0 ? '#f59e0b' : '#64748b';
    ctx.fillRect(218, y + 12, 12, 12);
  }

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Soft radial contact shadow plane texture */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0,0,0,0.58)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Crisp Roblox-style floating player nameplate texture */
export function createNameplateTexture(name: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 112);

  const label = (name.trim() || 'Player').slice(0, 18);
  ctx.font = '800 44px "Bricolage Grotesque", sans-serif';
  const measured = Math.min(440, Math.max(160, ctx.measureText(label).width + 64));
  const x = (512 - measured) / 2;

  ctx.fillStyle = 'rgba(11, 17, 32, 0.86)';
  ctx.beginPath();
  ctx.roundRect(x, 18, measured, 74, 18);
  ctx.fill();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 57);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Organic natural park grass texture with subtle blades & mossy variations */
export function createNaturalGrassTexture(
  maxAnisotropy: number,
  repeatX = 36,
  repeatY = 36
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b3d2b';
  ctx.fillRect(0, 0, 512, 512);

  // Soft natural tonal meadow patches
  for (let i = 0; i < 48; i++) {
    const x = (i * 107) % 512;
    const y = (i * 193) % 512;
    const r = 34 + (i % 5) * 16;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(42, 92, 58, 0.34)' : 'rgba(18, 44, 30, 0.32)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine organic grass blade strokes & clover flecks
  for (let i = 0; i < 2200; i++) {
    const x = (i * 89 + (i % 13) * 17) % 512;
    const y = (i * 149 + (i % 7) * 23) % 512;
    ctx.fillStyle =
      i % 5 === 0
        ? 'rgba(74, 138, 86, 0.28)'
        : i % 3 === 0
          ? 'rgba(34, 82, 52, 0.34)'
          : 'rgba(12, 32, 22, 0.24)';
    ctx.fillRect(x, y, 2, 6 + (i % 4));
  }

  return finalizeTexture(canvas, maxAnisotropy, repeatX, repeatY, true);
}

/** Natural stone paving slab sidewalk texture */
export function createSidewalkStoneTexture(
  maxAnisotropy: number,
  repeatX = 30,
  repeatY = 2
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#525f73';
  ctx.fillRect(0, 0, 256, 256);

  // Paving stone joints
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 256; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  // Subtle concrete pebble grain
  for (let i = 0; i < 600; i++) {
    const x = (i * 61) % 256;
    const y = (i * 113) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  return finalizeTexture(canvas, maxAnisotropy, repeatX, repeatY, true);
}

/** Smooth dusk-to-night gradient sky dome texture */
export function createTwilightSkyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#070b18');
  grad.addColorStop(0.32, '#0e172c');
  grad.addColorStop(0.52, '#1c2847');
  grad.addColorStop(0.62, '#352a48');
  grad.addColorStop(0.7, '#4c3442');
  grad.addColorStop(0.76, '#131d31');
  grad.addColorStop(1.0, '#0b1120');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft atmospheric horizon cloud streaks
  for (let i = 0; i < 24; i++) {
    const cx = (i * 83) % 512;
    const cy = 235 + (i % 7) * 14;
    const rw = 48 + (i % 4) * 26;
    const rh = 7 + (i % 3) * 4;
    const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rw);
    cg.addColorStop(0, 'rgba(251, 191, 36, 0.08)');
    cg.addColorStop(0.5, 'rgba(148, 163, 184, 0.05)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Vibrant sunny azure daytime sky dome texture matching the HUSS TOWN app icon */
export function createDaySkyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#0f4ce0');
  grad.addColorStop(0.28, '#1d6cf5');
  grad.addColorStop(0.5, '#2fa4ff');
  grad.addColorStop(0.66, '#7dd3fc');
  grad.addColorStop(0.75, '#bae6fd');
  grad.addColorStop(0.84, '#60a5fa');
  grad.addColorStop(1.0, '#1d4ed8');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Bright warm sun glow high in the sky
  const sunGrad = ctx.createRadialGradient(380, 120, 8, 380, 120, 115);
  sunGrad.addColorStop(0, 'rgba(255, 253, 232, 0.92)');
  sunGrad.addColorStop(0.35, 'rgba(254, 240, 138, 0.35)');
  sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, 512, 512);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Rich golden-purple sunset sky dome texture */
export function createSunsetSkyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#1e1b4b');
  grad.addColorStop(0.32, '#581c87');
  grad.addColorStop(0.54, '#be185d');
  grad.addColorStop(0.68, '#f97316');
  grad.addColorStop(0.76, '#fde047');
  grad.addColorStop(0.86, '#4c1d45');
  grad.addColorStop(1.0, '#1e1b4b');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Highway green "WELCOME TO HUSS TOWN" street sign matching the app icon */
export function createWelcomeSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext('2d')!;

  // Highway green backing
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.roundRect(4, 4, 504, 216, 26);
  ctx.fill();

  // Crisp white reflective border
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 196, 20);
  ctx.stroke();

  // Tilted white square icon badge on left
  ctx.save();
  ctx.translate(78, 112);
  ctx.rotate(-0.24);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-34, -34, 68, 68);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(-11, -11, 22, 22);
  ctx.restore();

  // Crisp white sign lettering
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELCOME TO', 306, 94);

  ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
  ctx.fillText('HUSS TOWN', 306, 158);

  return finalizeTexture(canvas, maxAnisotropy, 1, 1, true);
}

/** Reflective bright blue glass skyscraper facade texture matching the app icon */
export function createHussTowerGlassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 256, 512);
  bg.addColorStop(0, '#0284c7');
  bg.addColorStop(0.45, '#38bdf8');
  bg.addColorStop(0.75, '#0369a1');
  bg.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  // Diagonal sunlight glass reflections
  ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
  ctx.beginPath();
  ctx.moveTo(0, 90);
  ctx.lineTo(256, 0);
  ctx.lineTo(256, 70);
  ctx.lineTo(0, 175);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.lineTo(256, 210);
  ctx.lineTo(256, 265);
  ctx.lineTo(0, 385);
  ctx.closePath();
  ctx.fill();

  // Dark charcoal steel window mullions
  ctx.fillStyle = '#1e293b';
  for (let x = 0; x <= 256; x += 64) {
    ctx.fillRect(x - 4, 0, 8, 512);
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.fillRect(0, y - 5, 256, 10);
  }

  return finalizeTexture(canvas, maxAnisotropy, 1, 2, true);
}
