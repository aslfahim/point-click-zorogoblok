// The Cauldron's Debt — rendering. Every pixel is drawn on the canvas with
// the 2D API: a dusk pantry, a bubbling cauldron, the cat familiar, the
// apprentice, the candle row, the mushroom shelf, the frog in his jar, the
// recipe book, and the inventory strip. No images, no external assets.
import { CANDLES, MUSHROOMS } from './world.js';
import { HOTSPOTS, ITEMS, PALETTE as P, RHYME, W, H } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, size, color, lineH) {
  ctx.fillStyle = color;
  ctx.font = `${size}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineH;
}

export function render(ctx, state, now) {
  drawRoom(ctx, state, now);
  drawShelf(ctx, state, now);
  drawCandles(ctx, state, now);
  drawBook(ctx, state);
  drawCauldron(ctx, state, now);
  drawCat(ctx, state, now);
  drawFrog(ctx, state, now);
  drawApprentice(ctx, state, now);
  drawHotspotHints(ctx, state);
  drawInventory(ctx, state);
  drawDialogue(ctx, state);
  drawToast(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'solved') drawSolvedBanner(ctx, state);
  if (state.bookOpen) drawBookOverlay(ctx, state);
}

function drawRoom(ctx, state, now) {
  // Dusk wall and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, P.wallTop);
  wall.addColorStop(1, P.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 560);
  const floor = ctx.createLinearGradient(0, 560, 0, H);
  floor.addColorStop(0, P.floorTop);
  floor.addColorStop(1, P.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, W, H - 560);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 556, W, 6);

  // Window: violet dusk, two stars, a low moon.
  ctx.fillStyle = '#1c1430';
  rr(ctx, 60, 60, 220, 200, 8); ctx.fill();
  const sky = ctx.createLinearGradient(0, 60, 0, 260);
  sky.addColorStop(0, '#7a4a8a');
  sky.addColorStop(0.6, '#c96a5e');
  sky.addColorStop(1, '#f2a65e');
  ctx.fillStyle = sky;
  rr(ctx, 68, 68, 204, 184, 6); ctx.fill();
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(170, 68); ctx.lineTo(170, 252); ctx.moveTo(68, 160); ctx.lineTo(272, 160); ctx.stroke();
  ctx.fillStyle = '#fff3c9';
  ctx.beginPath(); ctx.arc(235, 105, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  for (const [sx, sy] of [[100, 95], [130, 120], [205, 140], [95, 210]]) {
    ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Distant rooftops.
  ctx.fillStyle = '#2a1c40';
  ctx.beginPath();
  ctx.moveTo(68, 252); ctx.lineTo(110, 205); ctx.lineTo(150, 252); ctx.lineTo(190, 212);
  ctx.lineTo(235, 252); ctx.lineTo(272, 218); ctx.lineTo(272, 252); ctx.closePath(); ctx.fill();

  // Hanging dried herbs and a garlic braid.
  ctx.strokeStyle = '#5a7a3a'; ctx.lineWidth = 3;
  for (const hx of [330, 380]) {
    ctx.beginPath(); ctx.moveTo(hx, 40); ctx.lineTo(hx, 90); ctx.stroke();
    ctx.fillStyle = '#6f9a4a';
    ellipse(ctx, hx, 105, 12, 22); ctx.fill();
    ellipse(ctx, hx - 8, 100, 9, 16); ctx.fill();
    ellipse(ctx, hx + 8, 100, 9, 16); ctx.fill();
  }
  // Rhyme note pinned beside the candles.
  ctx.fillStyle = P.parchment;
  rr(ctx, 790, 120, 150, 90, 4); ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 2; rr(ctx, 790, 120, 150, 90, 4); ctx.stroke();
  text(ctx, 'THE RHYME', 865, 138, 13, P.ink, 'center', true);
  wrapText(ctx, 'West first, then east, the middle last.', 800, 152, 130, 12, P.ink, 16);

  // Wooden workbench under the cauldron.
  ctx.fillStyle = P.wood;
  ctx.fillRect(420, 620, 440, 26);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(440, 646, 24, 60);
  ctx.fillRect(816, 646, 24, 60);
}

function drawShelf(ctx, state, now) {
  const f = state.flags;
  // Two shelves, upper right.
  for (const sy of [150, 280]) {
    ctx.fillStyle = P.wood;
    ctx.fillRect(870, sy + 120, 300, 14);
    ctx.fillStyle = P.woodDark;
    ctx.fillRect(870, sy + 134, 300, 5);
  }
  // Jars and bottles on the lower shelf.
  const jars = [['#7aa8ff', 900], ['#ff9a5e', 950], ['#9fe08a', 1000], ['#e08ab8', 1050], ['#ffd76a', 1100]];
  for (const [c, jx] of jars) {
    ctx.fillStyle = c; ctx.globalAlpha = 0.85;
    rr(ctx, jx, 330, 34, 70, 8); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.woodDark; ctx.fillRect(jx + 8, 322, 18, 10);
  }
  // Mushrooms on the upper shelf.
  for (const m of MUSHROOMS) {
    const taken = m.id === 'mushroom' ? f.mushroomTaken : m.id === 'moonshroom' ? f.moonshroomTaken : f.redcapTaken;
    if (taken) continue;
    const color = m.id === 'mushroom' ? '#ff7a3c' : m.id === 'moonshroom' ? '#7aa8ff' : '#e04040';
    const cx = m.x + m.w / 2;
    ctx.fillStyle = '#f2e3bb'; ctx.fillRect(cx - 5, m.y + 45, 10, 30);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, m.y + 45, 28, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [dx, dy] of [[-12, -12], [6, -18], [12, -8]]) {
      ctx.beginPath(); ctx.arc(cx + dx, m.y + 45 + dy, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // The static shelf caption is dropped: the hotspot label says it already.
  // (Mushrooms are drawn on the upper shelf below.)
}

function drawCandles(ctx, state, now) {
  const f = state.flags;
  // Brass tray.
  ctx.fillStyle = P.brassDark;
  rr(ctx, 520, 290, 240, 16, 6); ctx.fill();
  ctx.fillStyle = P.brass;
  rr(ctx, 520, 286, 240, 10, 5); ctx.fill();
  for (const c of CANDLES) {
    const cx = c.x + c.w / 2;
    const lit = f.candlesLit.includes(c.id);
    ctx.fillStyle = '#f6ead0';
    rr(ctx, cx - 9, c.y + 25, 18, 62, 5); ctx.fill();
    ctx.fillStyle = '#d9c9a0';
    ctx.fillRect(cx - 1, c.y + 18, 2, 10);
    if (lit) {
      const flick = Math.sin(now / 130 + cx) * 3;
      const grad = ctx.createRadialGradient(cx, c.y + 8, 2, cx, c.y + 8, 26);
      grad.addColorStop(0, 'rgba(255,220,120,0.9)');
      grad.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, c.y + 8, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.candleFlame;
      ctx.beginPath();
      ctx.moveTo(cx, c.y - 12 + flick * 0.3);
      ctx.quadraticCurveTo(cx + 9, c.y + 6, cx, c.y + 12);
      ctx.quadraticCurveTo(cx - 9, c.y + 6, cx, c.y - 12 + flick * 0.3);
      ctx.fill();
      ctx.fillStyle = '#fff6c9';
      ellipse(ctx, cx, c.y + 4, 3, 6); ctx.fill();
    }
    text(ctx, c.id.toUpperCase(), cx, c.y + 118, 11, '#cbb98a', 'center', true);
  }
}

function drawBook(ctx, state) {
  // Recipe book on its lectern, left side.
  ctx.fillStyle = P.woodDark;
  ctx.beginPath(); ctx.moveTo(120, 580); ctx.lineTo(270, 580); ctx.lineTo(250, 540); ctx.lineTo(140, 540); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a2e2e';
  rr(ctx, 128, 478, 134, 96, 6); ctx.fill();
  ctx.fillStyle = P.parchment;
  rr(ctx, 136, 484, 58, 84, 3); ctx.fill();
  rr(ctx, 196, 484, 58, 84, 3); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(195, 484); ctx.lineTo(195, 568); ctx.stroke();
  text(ctx, 'DAWN', 165, 500, 12, P.ink, 'center', true);
  text(ctx, 'REMEDY', 165, 516, 12, P.ink, 'center', true);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(204, 500 + i * 14); ctx.lineTo(246, 500 + i * 14); ctx.stroke();
  }
  // The book's name is drawn by the hotspot label system, above the book.
}

function drawCauldron(ctx, state, now) {
  const f = state.flags;
  const cx = 640;
  // Fire glow under the pot.
  const glow = ctx.createRadialGradient(cx, 620, 10, cx, 620, 120);
  glow.addColorStop(0, 'rgba(255,150,50,0.45)');
  glow.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, 620, 120, 0, Math.PI * 2); ctx.fill();
  // Flames.
  ctx.fillStyle = '#ff8a2a';
  for (const [fx, fh] of [[-40, 26], [0, 38], [40, 26]]) {
    const wob = Math.sin(now / 160 + fx) * 4;
    ctx.beginPath();
    ctx.moveTo(cx + fx - 14, 640);
    ctx.quadraticCurveTo(cx + fx + wob, 640 - fh, cx + fx + 14, 640);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(cx - 10, 640); ctx.quadraticCurveTo(cx + 3, 612, cx + 10, 640); ctx.closePath(); ctx.fill();
  // Pot body.
  ctx.fillStyle = P.cauldron;
  ctx.beginPath();
  ctx.moveTo(480, 470);
  ctx.quadraticCurveTo(480, 600, 640, 610);
  ctx.quadraticCurveTo(800, 600, 800, 470);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.cauldronRim;
  ellipse(ctx, cx, 470, 162, 26); ctx.fill();
  // Brew surface: dark, green as ingredients arrive, gold when solved.
  const brewColor = state.solved ? P.brewGold : f.brewed.length > 0 ? P.brewGreen : '#1c1426';
  ctx.fillStyle = brewColor;
  ellipse(ctx, cx, 470, 148, 20); ctx.fill();
  // Bubbles.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 6; i++) {
    const bx = cx - 110 + ((i * 47 + Math.floor(now / 40)) % 220);
    const by = 470 - ((now / 22 + i * 37) % 26);
    const r = 3 + (i % 3);
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
  }
  // Handles and feet.
  ctx.strokeStyle = P.cauldronRim; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(478, 500, 22, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(802, 500, 22, Math.PI * 1.5, Math.PI * 0.5); ctx.stroke();
  ctx.fillStyle = P.cauldronRim;
  ctx.fillRect(520, 606, 18, 16);
  ctx.fillRect(742, 606, 18, 16);
  // Ladle resting on the rim.
  ctx.strokeStyle = '#c9c9d9'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(760, 430); ctx.lineTo(800, 380); ctx.stroke();
  ellipse(ctx, 800, 378, 14, 9); ctx.fillStyle = '#c9c9d9'; ctx.fill();
  // The cauldron's name is drawn by the hotspot label system, above the pot.
}

function drawCat(ctx, state, now) {
  const f = state.flags;
  const cx = 885; const cy = 520;
  const blink = (now % 4000) < 120;
  // Tail, swaying.
  const wag = Math.sin(now / 500) * 12;
  ctx.strokeStyle = P.catOrange; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 55, cy + 30); ctx.quadraticCurveTo(cx + 95, cy + 10, cx + 90 + wag, cy - 30); ctx.stroke();
  // Body.
  ctx.fillStyle = P.catOrange;
  ellipse(ctx, cx, cy + 20, 58, 48); ctx.fill();
  // Head.
  ctx.beginPath(); ctx.arc(cx - 10, cy - 35, 34, 0, Math.PI * 2); ctx.fill();
  // Ears.
  ctx.beginPath(); ctx.moveTo(cx - 38, cy - 55); ctx.lineTo(cx - 30, cy - 88); ctx.lineTo(cx - 12, cy - 62); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 8, cy - 62); ctx.lineTo(cx + 18, cy - 88); ctx.lineTo(cx + 28, cy - 55); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6c9a0';
  ctx.beginPath(); ctx.moveTo(cx - 33, cy - 60); ctx.lineTo(cx - 29, cy - 78); ctx.lineTo(cx - 18, cy - 63); ctx.closePath(); ctx.fill();
  // Stripes.
  ctx.strokeStyle = P.catDark; ctx.lineWidth = 4;
  for (const [sx, sy] of [[-30, -70], [-10, -72], [10, -68], [-45, 10], [-20, 18], [5, 14]]) {
    ctx.beginPath(); ctx.moveTo(cx + sx, cy + sy); ctx.lineTo(cx + sx + 14, cy + sy + 4); ctx.stroke();
  }
  // Eyes.
  if (blink) {
    ctx.strokeStyle = '#2e1a12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 26, cy - 40); ctx.lineTo(cx - 14, cy - 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 2, cy - 40); ctx.lineTo(cx + 10, cy - 40); ctx.stroke();
  } else {
    ctx.fillStyle = '#2e9e4a';
    ellipse(ctx, cx - 20, cy - 40, 7, 9); ctx.fill();
    ellipse(ctx, cx + 4, cy - 40, 7, 9); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, cx - 20, cy - 40, 2.5, 7); ctx.fill();
    ellipse(ctx, cx + 4, cy - 40, 2.5, 7); ctx.fill();
  }
  // Nose and whiskers.
  ctx.fillStyle = '#c96a7a';
  ctx.beginPath(); ctx.moveTo(cx - 14, cy - 26); ctx.lineTo(cx - 4, cy - 26); ctx.lineTo(cx - 9, cy - 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,220,200,0.8)'; ctx.lineWidth = 1.5;
  for (const wy of [-30, -24]) {
    ctx.beginPath(); ctx.moveTo(cx - 34, cy + wy); ctx.lineTo(cx - 62, cy + wy - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 16, cy + wy); ctx.lineTo(cx + 44, cy + wy - 4); ctx.stroke();
  }
  // A small brass bell on his collar.
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(cx - 8, cy + 2, 7, 0, Math.PI * 2); ctx.fill();
  // The cat's name is drawn by the hotspot label system, above the cat.
  // (The wasted-ingredient count lives in the cat's dialogue, not on the scene.)
}

function drawFrog(ctx, state, now) {
  const f = state.flags;
  const cx = 1075; const cy = 505;
  // Jar.
  ctx.fillStyle = 'rgba(180,220,255,0.35)';
  rr(ctx, cx - 55, cy - 70, 110, 140, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 3;
  rr(ctx, cx - 55, cy - 70, 110, 140, 16); ctx.stroke();
  ctx.fillStyle = 'rgba(140,200,255,0.4)';
  ctx.fillRect(cx - 50, cy + 30, 100, 36);
  ctx.fillStyle = P.woodDark; ctx.fillRect(cx - 58, cy - 78, 116, 12);
  // Frog (hides when sulking).
  const hop = Math.sin(now / 700) * 3;
  const hy = f.frogSulking ? 18 : hop;
  const fy = cy + 30 + hy;
  ctx.fillStyle = f.frogSulking ? '#5a8a4a' : '#6fae4e';
  if (!f.frogSulking || (now % 2000) < 1200) {
    ellipse(ctx, cx, fy, 30, 22); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - 16, fy - 18, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 16, fy - 18, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - 16, fy - 20, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 16, fy - 20, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - 16, fy - 20, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 16, fy - 20, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a6a2a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, fy + 4, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Pebbles.
  ctx.fillStyle = '#8a8a9a';
  for (const [px, py] of [[-38, 52], [-10, 56], [22, 52], [40, 58]]) {
    ellipse(ctx, cx + px, cy + py, 9, 6); ctx.fill();
  }
  // The frog's name is drawn by the hotspot label system, above the jar.
}

function drawApprentice(ctx, state, now) {
  // The player character: a young apprentice in a violet robe, standing at
  // the left of the cauldron, pointing at whatever the player hovers.
  const cx = 330; const cy = 480;
  const bob = Math.sin(now / 600) * 2;
  // Robe.
  ctx.fillStyle = P.robe;
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy + 130);
  ctx.quadraticCurveTo(cx - 40, cy + 10, cx, cy - 10);
  ctx.quadraticCurveTo(cx + 40, cy + 10, cx + 34, cy + 130);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.robeDark;
  ctx.beginPath(); ctx.moveTo(cx - 34, cy + 130); ctx.lineTo(cx + 34, cy + 130); ctx.lineTo(cx + 28, cy + 108); ctx.lineTo(cx - 28, cy + 108); ctx.closePath(); ctx.fill();
  // Belt and star clasp.
  ctx.fillStyle = P.brass; ctx.fillRect(cx - 30, cy + 52, 60, 8);
  ctx.beginPath(); ctx.arc(cx, cy + 56, 7, 0, Math.PI * 2); ctx.fillStyle = P.brewGold; ctx.fill();
  // Arm pointing toward the cauldron.
  ctx.strokeStyle = P.robe; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 20, cy + 10); ctx.lineTo(cx + 78, cy - 6 + bob); ctx.stroke();
  ctx.fillStyle = P.skin; ctx.beginPath(); ctx.arc(cx + 82, cy - 6 + bob, 8, 0, Math.PI * 2); ctx.fill();
  // Head.
  ctx.fillStyle = P.skin;
  ctx.beginPath(); ctx.arc(cx, cy - 42, 26, 0, Math.PI * 2); ctx.fill();
  // Hair.
  ctx.fillStyle = P.hair;
  ctx.beginPath(); ctx.arc(cx, cy - 48, 27, Math.PI, 0); ctx.fill();
  ctx.fillRect(cx - 27, cy - 50, 10, 44);
  ctx.fillRect(cx + 17, cy - 50, 10, 44);
  // Pointed hat.
  ctx.fillStyle = P.robeDark;
  ctx.beginPath(); ctx.moveTo(cx - 34, cy - 58); ctx.quadraticCurveTo(cx - 6, cy - 128, cx + 22, cy - 96); ctx.lineTo(cx + 30, cy - 58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.brass; ctx.fillRect(cx - 34, cy - 62, 66, 7);
  // Eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(cx - 9, cy - 42, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 9, cy - 42, 3, 0, Math.PI * 2); ctx.fill();
  // Name above the hat: the dialogue box covers the floor below.
  text(ctx, 'YOU — THE APPRENTICE', cx, cy - 140, 13, '#cbb98a', 'center', true);
}

function drawHotspotHints(ctx, state) {
  if (state.screen !== 'play' || state.bookOpen) return;
  const hov = state.hover;
  for (const hs of HOTSPOTS) {
    const isHov = hov === hs.id;
    ctx.strokeStyle = isHov ? P.hotspotGlow : 'rgba(255,215,106,0.28)';
    ctx.lineWidth = isHov ? 3 : 1.5;
    ctx.setLineDash([8, 6]);
    rr(ctx, hs.x, hs.y, hs.w, hs.h, 10); ctx.stroke();
    ctx.setLineDash([]);
    if (isHov) {
      ctx.fillStyle = 'rgba(20,12,30,0.85)';
      const label = `${hs.verb} — ${hs.label}`;
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      rr(ctx, hs.x + hs.w / 2 - w / 2, hs.y - 30, w, 24, 6); ctx.fill();
      ctx.strokeStyle = P.brass; ctx.lineWidth = 1; rr(ctx, hs.x + hs.w / 2 - w / 2, hs.y - 30, w, 24, 6); ctx.stroke();
      text(ctx, label, hs.x + hs.w / 2, hs.y - 17, 15, '#ffd76a', 'center', true);
    } else {
      // Bottom-row hotspots sit behind the dialogue box, so their name goes
      // above the box; upper hotspots keep it inside at the bottom.
      const ly = hs.y + hs.h > 560 ? hs.y - 12 : hs.y + hs.h - 12;
      text(ctx, hs.label, hs.x + hs.w / 2, ly, 12, 'rgba(255,240,200,0.75)', 'center', true);
    }
  }
}

function drawItemIcon(ctx, item, x, y, s) {
  const cx = x + s / 2; const cy = y + s / 2;
  if (item.detail === 'petal') {
    ctx.fillStyle = item.color;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, cx + Math.cos(a) * s * 0.22, cy + Math.sin(a) * s * 0.22, s * 0.16, s * 0.1);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(cx, cy, s * 0.1, 0, Math.PI * 2); ctx.fill();
  } else if (item.detail === 'mushroom') {
    ctx.fillStyle = '#f2e3bb'; ctx.fillRect(cx - 3, cy + 2, 6, s * 0.28);
    ctx.fillStyle = item.color;
    ctx.beginPath(); ctx.arc(cx, cy + 2, s * 0.32, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - s * 0.12, cy - s * 0.08, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + s * 0.12, cy - s * 0.14, 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (item.detail === 'tear') {
    ctx.fillStyle = item.color;
    ctx.beginPath(); ctx.moveTo(cx, cy - s * 0.32); ctx.quadraticCurveTo(cx + s * 0.26, cy + s * 0.1, cx, cy + s * 0.3); ctx.quadraticCurveTo(cx - s * 0.26, cy + s * 0.1, cx, cy - s * 0.32); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - 4, cy, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = item.color; ctx.globalAlpha = 0.85;
    rr(ctx, x + s * 0.28, y + s * 0.18, s * 0.44, s * 0.6, 5); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#8a6238'; ctx.fillRect(cx - s * 0.12, y + s * 0.08, s * 0.24, s * 0.12);
    if (item.id === 'remedy') {
      ctx.fillStyle = '#fff3c9'; ctx.beginPath(); ctx.arc(cx, cy + s * 0.12, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function itemSlotRect(i) {
  return { x: 470 + i * 110, y: 712, w: 96, h: 64 };
}

function drawInventory(ctx, state) {
  if (state.screen === 'title') return;
  ctx.fillStyle = P.invBg;
  rr(ctx, 300, 700, 680, 88, 10); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2;
  rr(ctx, 300, 700, 680, 88, 10); ctx.stroke();
  text(ctx, 'INVENTORY', 320, 726, 13, '#d9a441', 'left', true);
  text(ctx, 'Click an item,', 320, 748, 11, '#cbb98a', 'left');
  text(ctx, 'then its target.', 320, 764, 11, '#cbb98a', 'left');
  state.inventory.forEach((item, i) => {
    const r = itemSlotRect(i);
    const selected = state.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(255,215,106,0.3)' : 'rgba(255,255,255,0.07)';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    drawItemIcon(ctx, item, r.x + 6, r.y + 6, 34);
    text(ctx, item.name, r.x + 46, r.y + 32, 12, '#f2e3bb', 'left', selected);
  });
  text(ctx, 'M = mute', 950, 744, 11, '#8a7aa8', 'center');
}

function drawDialogue(ctx, state) {
  if (!state.dialogue || state.screen === 'title' || state.bookOpen) return;
  const d = state.dialogue;
  ctx.fillStyle = P.dialogueBg;
  rr(ctx, 300, 596, 680, 92, 10); ctx.fill();
  ctx.strokeStyle = P.dialogueBorder; ctx.lineWidth = 2;
  rr(ctx, 300, 596, 680, 92, 10); ctx.stroke();
  text(ctx, d.speaker.toUpperCase(), 322, 618, 13, '#ffd76a', 'left', true);
  wrapText(ctx, d.text, 322, 634, 636, 15, '#f2e3bb', 20);
}

function drawToast(ctx, state) {
  if (!state.toast || state.toastTimer <= 0) return;
  text(ctx, state.toast, 640, 52, 16, '#ffd76a', 'center', true);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 26, 0.82)';
  ctx.fillRect(0, 0, W, H);
  // Moon emblem.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(640, 150, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(16,10,26,0.82)';
  ctx.beginPath(); ctx.arc(656, 142, 40, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'THE CAULDRON’S DEBT', 640, 260, 56, '#ffd76a', 'center', true);
  text(ctx, 'a potion-crafting point & click tale', 640, 312, 20, '#f2e3bb', 'center');
  wrapText(ctx, 'The witch lent the dawn three years ago, and the debt comes due tonight. Brew the Dawn Remedy before first light — moonpetal, ember mushroom, and one frog’s tear, freely given — or she wakes as a toad.', 390, 350, 500, 17, '#d9c9a8', 24);
  text(ctx, 'Click the cauldron, the book, the candles, the shelf and the frog.', 640, 480, 16, '#cbb98a', 'center');
  text(ctx, 'The cat remembers everything. Choose wisely.', 640, 508, 16, '#cbb98a', 'center');
  // Start button.
  ctx.fillStyle = P.brass;
  rr(ctx, 540, 550, 200, 54, 10); ctx.fill();
  ctx.fillStyle = '#241a33';
  text(ctx, 'BEGIN BREWING', 640, 578, 20, '#241a33', 'center', true);
  text(ctx, 'Hover the scene to find what can be used. Click an inventory item, then click where it belongs.', 640, 640, 14, '#8a7aa8', 'center');
}

function drawSolvedBanner(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 26, 0.55)';
  ctx.fillRect(0, 0, W, 120);
  text(ctx, '✦ THE DEBT IS PAID ✦', 640, 52, 34, '#ffd76a', 'center', true);
  text(ctx, 'The Dawn Remedy glows gold. Marmalade purrs. Somewhere upstairs, the witch stirs — human, and (almost) grateful.', 640, 88, 16, '#f2e3bb', 'center');
}

function drawBookOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 26, 0.75)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.parchment;
  rr(ctx, 340, 130, 600, 480, 10); ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 3;
  rr(ctx, 340, 130, 600, 480, 10); ctx.stroke();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(640, 150); ctx.lineTo(640, 590); ctx.stroke();
  text(ctx, 'THE DAWN REMEDY', 490, 180, 22, P.ink, 'center', true);
  wrapText(ctx, 'For the witch who lent the dawn and must be paid before first light:', 370, 210, 240, 15, P.ink, 20);
  wrapText(ctx, '1. Moonpetal — pale as a held breath.', 370, 300, 240, 15, P.ink, 20);
  wrapText(ctx, '2. Ember mushroom — warm as a coal.', 370, 350, 240, 15, P.ink, 20);
  wrapText(ctx, '3. One frog’s tear — freely given.', 370, 400, 240, 15, P.ink, 20);
  wrapText(ctx, 'Stir thrice. Never twice. Never four.', 370, 460, 240, 15, P.ink, 20);
  text(ctx, 'THE RHYME OF THE CANDLES', 790, 180, 18, P.ink, 'center', true);
  wrapText(ctx, RHYME, 670, 210, 240, 15, P.ink, 20);
  wrapText(ctx, 'The frog will only weep for a blue moonshroom. The redcap makes him sulk.', 670, 330, 240, 15, P.ink, 20);
  wrapText(ctx, 'Marmalade remembers every ingredient you waste. So does the cauldron.', 670, 430, 240, 15, P.ink, 20);
  text(ctx, 'Click anywhere to close the book.', 640, 640, 14, '#8a7aa8', 'center');
}
