// Four original procedural scenes. Each painter draws the same picture
// twice; on the changed panel it receives the set of active difference
// ids and quietly alters exactly those details. Coordinates live in a
// 560x420 picture space. `t` (seconds) animates steam, snow, bubbles and
// the like identically on both panels, so motion is never a difference.

const INK = '#3d2b1f';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.stroke();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineTo(x3, y3);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function outline(c, w = 3) {
  c.strokeStyle = INK;
  c.lineWidth = w;
  c.stroke();
}

// A sitting cat, the café's resident. bow = bow-tie colour (or null).
function drawCat(c, x, y, s, body, belly, bow) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // tail curled round the side
  c.beginPath();
  c.arc(26, 30, 20, -0.4, 2.4);
  c.strokeStyle = body;
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.stroke();
  ell(c, 0, 22, 30, 34, body); // haunches
  ell(c, 0, 30, 17, 24, belly); // chest
  circ(c, 0, -18, 24, body); // head
  tri(c, -22, -30, -18, -52, -4, -38, body); // ears
  tri(c, 22, -30, 18, -52, 4, -38, body);
  tri(c, -18, -35, -16, -46, -8, -38, '#f4a9a0');
  tri(c, 18, -35, 16, -46, 8, -38, '#f4a9a0');
  // closed happy eyes, nose, whiskers
  c.beginPath(); c.arc(-9, -20, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
  c.beginPath(); c.arc(9, -20, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  tri(c, -3, -12, 3, -12, 0, -8, '#d9552c');
  line(c, -14, -10, -30, -13, INK, 1.6);
  line(c, -14, -6, -29, -4, INK, 1.6);
  line(c, 14, -10, 30, -13, INK, 1.6);
  line(c, 14, -6, 29, -4, INK, 1.6);
  ell(c, -15, 52, 11, 6, body); // paws
  ell(c, 15, 52, 11, 6, body);
  if (bow) {
    tri(c, 0, 2, -15, -6, -15, 10, bow);
    tri(c, 0, 2, 15, -6, 15, 10, bow);
    circ(c, 0, 2, 4.5, bow);
  }
  c.restore();
}

function drawCup(c, x, y, color, t) {
  // steam, identical on both panels
  c.save();
  c.strokeStyle = 'rgba(255,255,255,.85)';
  c.lineWidth = 3;
  c.lineCap = 'round';
  for (const dx of [-7, 5]) {
    c.beginPath();
    const sway = Math.sin(t * 2 + dx) * 3;
    c.moveTo(x + dx, y - 16);
    c.quadraticCurveTo(x + dx + sway, y - 26, x + dx - sway, y - 36);
    c.stroke();
  }
  c.restore();
  rr(c, x - 15, y - 12, 30, 22, 5);
  c.fillStyle = color;
  c.fill();
  outline(c, 2.5);
  c.beginPath();
  c.arc(x + 19, y - 1, 7, -1.2, 1.2);
  c.strokeStyle = color;
  c.lineWidth = 4;
  c.stroke();
  ell(c, x, y + 14, 21, 4, '#e8dcc4');
}

function drawCroissant(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  ell(c, 0, 0, 17, 10, '#e09a3e');
  ell(c, -13, 3, 9, 7, '#c97e2c', 0.5);
  ell(c, 13, 3, 9, 7, '#c97e2c', -0.5);
  line(c, -6, -8, -5, 7, '#a8641f', 2.4);
  line(c, 6, -8, 5, 7, '#a8641f', 2.4);
  c.restore();
}

// ---------------------------------------------------------------- scene 1
function paintCatCafe(c, changed, t) {
  const has = (id) => changed.has(id);
  // wall, wainscot, floor
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, '#fdeeda'], [0.62, '#f9dcb4'], [1, '#eec493']]);
  c.fillRect(0, 0, 560, 420);
  c.fillStyle = '#e8b07d';
  c.fillRect(0, 300, 560, 120);
  c.strokeStyle = 'rgba(122,74,38,.35)';
  c.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    c.beginPath(); c.moveTo(i * 80 - 30, 420); c.lineTo(i * 80 + 26, 300); c.stroke();
  }
  c.fillStyle = '#c97e4a';
  c.fillRect(0, 292, 560, 10);
  // rug
  ell(c, 205, 382, 150, 30, '#b8523a');
  ell(c, 205, 382, 126, 23, '#d97a52');
  ell(c, 205, 382, 96, 16, '#e8a06a');

  // window with morning sky (bird is a difference)
  rr(c, 36, 44, 168, 196, 10);
  c.fillStyle = grad(c, 0, 44, 0, 240, [[0, '#aee3f5'], [1, '#fdf0c0']]);
  c.fill();
  outline(c, 4);
  circ(c, 78, 88, 24, '#ffd94d');
  circ(c, 78, 88, 33, 'rgba(255,217,77,.35)');
  ell(c, 150, 82, 30, 13, '#ffffff');
  ell(c, 172, 92, 24, 11, '#ffffff');
  ell(c, 84, 196, 66, 26, '#8fce7a');
  ell(c, 168, 208, 52, 22, '#74bd63');
  if (!has('bird')) {
    // little bird on the sill branch
    ell(c, 158, 152, 15, 11, '#4a90c9', -0.3);
    circ(c, 170, 143, 8.5, '#4a90c9');
    tri(c, 177, 141, 187, 145, 177, 148, '#f2b234');
    circ(c, 172, 141, 1.8, INK);
    tri(c, 145, 156, 130, 166, 147, 164, '#35709f');
    ell(c, 156, 154, 8, 5.5, '#dceefb', -0.4);
  }
  line(c, 120, 44, 120, 240, INK, 4);
  line(c, 36, 142, 204, 142, INK, 4);
  // curtains
  for (const [x, flip] of [[36, 1], [204, -1]]) {
    c.beginPath();
    c.moveTo(x, 40);
    c.quadraticCurveTo(x + flip * 34, 90, x + flip * 26, 150);
    c.quadraticCurveTo(x + flip * 20, 200, x + flip * 30, 246);
    c.lineTo(x, 246);
    c.closePath();
    c.fillStyle = '#d9552c';
    c.fill();
    outline(c, 2.5);
  }
  line(c, 28, 38, 212, 38, INK, 5);

  // bunting across the top (one flag changes colour)
  const flagCols = ['#d9552c', '#f2b234', '#1f7a6d', '#4a90c9', '#e87aa1', '#f2b234', '#d9552c', '#1f7a6d'];
  c.beginPath();
  c.moveTo(216, 26);
  c.quadraticCurveTo(388, 66, 552, 22);
  c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) / 8;
    const x = 216 + (552 - 216) * u;
    const y = 26 + (22 - 26) * u + Math.sin(u * Math.PI) * 26;
    let col = flagCols[i];
    if (i === 4 && has('bunting')) col = '#7a4a9e';
    tri(c, x - 13, y, x + 13, y, x, y + 26, col);
  }

  // menu board (star by the special is a difference)
  rr(c, 238, 58, 118, 132, 8);
  c.fillStyle = '#33413a';
  c.fill();
  outline(c, 4);
  c.fillStyle = '#fdf3df';
  c.font = 'bold 17px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('MENU', 297, 86);
  line(c, 258, 96, 336, 96, '#f2b234', 2.5);
  c.font = '13px Georgia, serif';
  c.textAlign = 'left';
  const rows = [['latte', '4'], ['mocha', '5'], ['tart', '3'], ['scone', '3']];
  rows.forEach(([name, price], i) => {
    c.fillText(name, 254, 120 + i * 19);
    c.textAlign = 'right';
    c.fillText(price, 342, 120 + i * 19);
    c.textAlign = 'left';
  });
  if (!has('menu-star')) {
    c.fillStyle = '#ffd94d';
    c.font = '16px Georgia, serif';
    c.fillText('★', 306, 120);
  }

  // wall clock (hands are a difference)
  circ(c, 486, 92, 40, '#fff8ea');
  c.beginPath(); c.arc(486, 92, 40, 0, Math.PI * 2); outline(c, 4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 486 + Math.sin(a) * 31, 92 - Math.cos(a) * 31,
      486 + Math.sin(a) * 35, 92 - Math.cos(a) * 35, INK, 2.4);
  }
  const hourA = has('clock') ? (4.2 / 12) * Math.PI * 2 : (9.05 / 12) * Math.PI * 2;
  const minA = has('clock') ? (0.42) * Math.PI * 2 : (0.08) * Math.PI * 2;
  line(c, 486, 92, 486 + Math.sin(hourA) * 20, 92 - Math.cos(hourA) * 20, INK, 5);
  line(c, 486, 92, 486 + Math.sin(minA) * 29, 92 - Math.cos(minA) * 29, '#d9552c', 3.5);
  circ(c, 486, 92, 4, INK);

  // shelf with jars and cups
  rr(c, 376, 176, 158, 10, 4);
  c.fillStyle = '#8a5a33'; c.fill(); outline(c, 2.5);
  const jarCols = ['#e87aa1', '#f2b234', '#1f7a6d'];
  jarCols.forEach((col, i) => {
    const x = 398 + i * 42;
    rr(c, x - 13, 140, 26, 36, 6);
    c.fillStyle = '#fdf6e8'; c.fill(); outline(c, 2.5);
    rr(c, x - 13, 154, 26, 22, 6);
    c.fillStyle = col; c.fill();
    rr(c, x - 15, 132, 30, 9, 4);
    c.fillStyle = '#8a5a33'; c.fill();
  });
  drawCup(c, 518, 160, '#4a90c9', t);

  // counter with pastry case (a croissant vanishes)
  rr(c, 330, 252, 214, 18, 6);
  c.fillStyle = '#8a5a33'; c.fill(); outline(c, 3);
  rr(c, 340, 270, 194, 96, 6);
  c.fillStyle = '#a86f42'; c.fill(); outline(c, 3);
  for (let i = 0; i < 4; i++) {
    rr(c, 356 + i * 46, 284, 34, 68, 6);
    c.strokeStyle = 'rgba(61,43,31,.5)'; c.lineWidth = 2.5; c.stroke();
  }
  // glass case
  rr(c, 352, 196, 150, 56, 10);
  c.fillStyle = 'rgba(190,228,240,.45)'; c.fill(); outline(c, 3);
  rr(c, 352, 240, 150, 12, 5);
  c.fillStyle = '#8a5a33'; c.fill();
  drawCroissant(c, 382, 228);
  if (!has('croissant')) drawCroissant(c, 424, 228);
  drawCroissant(c, 466, 228);
  // little cake with a cherry
  rr(c, 492, 218, 0, 0, 0);
  ell(c, 520, 240, 20, 5, '#e8dcc4');
  rr(c, 504, 216, 32, 22, 5);
  c.fillStyle = '#f6c9d4'; c.fill(); outline(c, 2.5);
  circ(c, 520, 212, 6, '#c0392b');

  // resident cat on the counter (bow colour is a difference)
  drawCat(c, 522, 196, 0.62, '#e8913a', '#fdf3df', has('bow') ? '#1f7a6d' : '#c0392b');

  // café table, chairs, sleeping cat, plant
  ell(c, 150, 300, 86, 17, '#fff8ea');
  c.beginPath(); c.ellipse(150, 300, 86, 17, 0, 0, Math.PI * 2); outline(c, 3);
  line(c, 150, 314, 150, 372, INK, 7);
  ell(c, 150, 376, 34, 7, INK);
  drawCup(c, 112, 288, '#d9552c', t);
  drawCroissant(c, 182, 292, 0.9);
  for (const x of [52, 248]) {
    rr(c, x - 8, 268, 16, 58, 7);
    c.fillStyle = '#1f7a6d'; c.fill(); outline(c, 2.5);
    rr(c, x - 24, 322, 48, 12, 6);
    c.fillStyle = '#17635a'; c.fill(); outline(c, 2.5);
    line(c, x - 16, 334, x - 18, 372, INK, 5);
    line(c, x + 16, 334, x + 18, 372, INK, 5);
  }
  drawCat(c, 292, 330, 0.78, '#5a5a66', '#e8e8ee', null);
  // potted plant (flower colour is a difference)
  tri(c, 24, 356, 66, 356, 58, 398, '#c95f38');
  rr(c, 20, 346, 50, 14, 5);
  c.fillStyle = '#a84a28'; c.fill(); outline(c, 2.5);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    ell(c, 45 + Math.cos(a) * 26, 340 + Math.sin(a) * 30, 17, 8, i % 2 ? '#3f9e4d' : '#57b368', a);
  }
  const flower = has('flower') ? '#7a4a9e' : '#e87aa1';
  for (const [fx, fy] of [[28, 318], [48, 306], [64, 322]]) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circ(c, fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, flower);
    }
    circ(c, fx, fy, 3.6, '#ffd94d');
  }
  // hanging lamp
  line(c, 297, 0, 297, 34, INK, 3);
  tri(c, 272, 58, 322, 58, 297, 30, '#f2b234');
  circ(c, 297, 62, 8, '#fff3b0');
}

const CAT_CAFE = {
  id: 'cat-cafe',
  title: 'Cat Café Morning',
  seconds: 150,
  paint: paintCatCafe,
  diffs: [
    { id: 'bird', x: 160, y: 152, r: 34, label: 'the bird at the window' },
    { id: 'bunting', x: 404, y: 58, r: 30, label: 'one bunting flag' },
    { id: 'menu-star', x: 313, y: 114, r: 26, label: 'the star on the menu' },
    { id: 'clock', x: 486, y: 92, r: 44, label: 'the clock hands' },
    { id: 'croissant', x: 424, y: 228, r: 32, label: 'a croissant in the case' },
    { id: 'bow', x: 522, y: 197, r: 30, label: "the cat's bow tie" },
    { id: 'flower', x: 46, y: 316, r: 36, label: 'the plant flowers' },
  ],
};

// ---------------------------------------------------------------- scene 2
function drawKite(c, x, y, s, colA, colB, t) {
  c.save();
  c.translate(x, y + Math.sin(t * 1.4 + x) * 5);
  c.rotate(Math.sin(t + x) * 0.07);
  c.scale(s, s);
  tri(c, 0, -34, 24, 0, 0, 0, colA);
  tri(c, 0, -34, -24, 0, 0, 0, colB);
  tri(c, 0, 38, 24, 0, 0, 0, colB);
  tri(c, 0, 38, -24, 0, 0, 0, colA);
  line(c, 0, -34, 0, 38, INK, 2);
  line(c, -24, 0, 24, 0, INK, 2);
  c.restore();
  // string and tail bows
  c.beginPath();
  c.moveTo(x, y + 36 * s);
  c.quadraticCurveTo(x - 26, y + 80, x - 8, y + 118);
  c.strokeStyle = 'rgba(61,43,31,.65)';
  c.lineWidth = 1.8;
  c.stroke();
  for (let i = 1; i <= 3; i++) {
    const bx = x - 14 + i * 4;
    const by = y + 52 + i * 20;
    tri(c, bx, by, bx - 10, by - 6, bx - 10, by + 6, colA);
    tri(c, bx, by, bx + 10, by - 6, bx + 10, by + 6, colB);
  }
}

function drawPerson(c, x, y, s, shirt, skin, hat) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  line(c, -6, 34, -12, 66, '#3a4a6b', 9);
  line(c, 6, 34, 14, 66, '#3a4a6b', 9);
  rr(c, -14, -6, 28, 44, 10);
  c.fillStyle = shirt; c.fill(); outline(c, 2.5);
  line(c, -13, 4, -30, -22, skin, 8);
  line(c, 13, 4, 30, -26, skin, 8);
  circ(c, 0, -24, 14, skin);
  c.beginPath(); c.arc(0, -26, 15, Math.PI, 0); c.fillStyle = hat; c.fill();
  rr(c, -20, -29, 40, 6, 3);
  c.fillStyle = hat; c.fill(); outline(c, 2);
  c.restore();
}

function paintKiteHill(c, changed, t) {
  const has = (id) => changed.has(id);
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, '#7ecbf2'], [0.55, '#cdeffb'], [1, '#fdf3cf']]);
  c.fillRect(0, 0, 560, 420);
  // sun (rays are a difference)
  circ(c, 66, 62, 34, '#ffd94d');
  c.beginPath(); c.arc(66, 62, 34, 0, Math.PI * 2); outline(c, 3);
  if (!has('sun-rays')) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      line(c, 66 + Math.cos(a) * 42, 62 + Math.sin(a) * 42,
        66 + Math.cos(a) * 56, 62 + Math.sin(a) * 56, '#f2a234', 5);
    }
  }
  circ(c, 56, 58, 3.4, INK);
  circ(c, 76, 58, 3.4, INK);
  c.beginPath(); c.arc(66, 66, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  // clouds
  for (const [x, y, s] of [[210, 58, 1], [420, 44, 0.8], [505, 96, 0.65]]) {
    ell(c, x, y, 42 * s, 17 * s, '#ffffff');
    ell(c, x - 26 * s, y + 6 * s, 28 * s, 13 * s, '#ffffff');
    ell(c, x + 28 * s, y + 6 * s, 30 * s, 14 * s, '#ffffff');
  }
  // kites (the big kite's colours are a difference)
  drawKite(c, 300, 108, 1.15, has('kite') ? '#1f7a6d' : '#d9552c', '#f2b234', t);
  drawKite(c, 452, 140, 0.8, '#7a4a9e', '#e87aa1', t);
  drawKite(c, 150, 150, 0.66, '#4a90c9', '#ffffff', t);
  // hills
  ell(c, 90, 470, 340, 190, '#7cc46a');
  ell(c, 500, 486, 360, 200, '#5fae52');
  ell(c, 280, 520, 420, 190, '#8fce7a');
  // path
  c.beginPath();
  c.moveTo(258, 420);
  c.quadraticCurveTo(286, 348, 330, 312);
  c.lineTo(366, 320);
  c.quadraticCurveTo(330, 362, 322, 420);
  c.closePath();
  c.fillStyle = '#ecd9a8';
  c.fill();
  // trees (apples are a difference)
  for (const [x, y, s] of [[70, 268, 1], [496, 258, 1.1]]) {
    rr(c, x - 7 * s, y, 14 * s, 52 * s, 5);
    c.fillStyle = '#8a5a33'; c.fill(); outline(c, 2.5);
    circ(c, x, y - 34 * s, 40 * s, '#3f9e4d');
    circ(c, x - 32 * s, y - 12 * s, 28 * s, '#57b368');
    circ(c, x + 32 * s, y - 12 * s, 28 * s, '#57b368');
  }
  const apples = [[52, 228], [88, 216], [70, 252], [98, 244]];
  apples.forEach(([x, y], i) => {
    if (i === 3 && has('apples')) return;
    circ(c, x, y, 6.5, '#c0392b');
    line(c, x, y - 6, x + 3, y - 11, '#5a3a1a', 2);
  });
  // festival bunting poles
  for (const x of [196, 392]) {
    line(c, x, 300, x, 404, '#8a5a33', 6);
    // the right pole's brass ball is a difference
    if (!(x === 392 && has('bunting-pole'))) circ(c, x, 296, 7, '#f2b234');
  }
  c.beginPath();
  c.moveTo(196, 302);
  c.quadraticCurveTo(294, 344, 392, 302);
  c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
  const cols = ['#d9552c', '#f2b234', '#1f7a6d', '#e87aa1', '#4a90c9', '#f2b234', '#d9552c'];
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7;
    const x = 196 + 196 * u;
    const y = 302 + Math.sin(u * Math.PI) * 26;
    tri(c, x - 11, y, x + 11, y, x, y + 22, cols[i]);
  }
  // picnic blanket (stripe colour is a difference)
  c.save();
  c.translate(150, 366);
  c.transform(1, 0, -0.24, 0.62, 0, 0);
  rr(c, -74, -44, 148, 88, 8);
  c.fillStyle = '#fdf6e8'; c.fill(); outline(c, 3);
  c.fillStyle = has('blanket') ? '#4a90c9' : '#d9552c';
  for (let i = 0; i < 4; i++) c.fillRect(-74 + i * 38, -44, 18, 88);
  c.restore();
  // basket and food on the blanket
  rr(c, 108, 336, 46, 32, 6);
  c.fillStyle = '#c98d4e'; c.fill(); outline(c, 2.5);
  c.beginPath(); c.arc(131, 338, 20, Math.PI, 0);
  c.strokeStyle = '#8a5a33'; c.lineWidth = 5; c.stroke();
  circ(c, 176, 352, 13, '#ffffff');
  circ(c, 176, 352, 8, '#f2b234');
  drawCroissant(c, 202, 368, 0.85);
  // people flying kites
  drawPerson(c, 292, 330, 0.92, '#d9552c', '#f2c49b', '#f2b234');
  drawPerson(c, 446, 338, 0.85, '#1f7a6d', '#a86a42', '#ffffff');
  drawPerson(c, 128, 300, 0.7, '#7a4a9e', '#f2c49b', '#e87aa1');
  // dog (spot is a difference)
  ell(c, 368, 388, 30, 17, '#fdf6e8');
  circ(c, 396, 374, 15, '#fdf6e8');
  ell(c, 388, 362, 7, 13, '#8a5a33', 0.4);
  circ(c, 400, 372, 2.6, INK);
  circ(c, 410, 378, 3.4, INK);
  if (!has('dog-spot')) ell(c, 360, 384, 12, 9, '#8a5a33');
  line(c, 340, 380, 322, 362, '#fdf6e8', 8);
  for (const x of [350, 382]) line(c, x, 400, x, 414, '#fdf6e8', 8);
  // balloons (one vanishes)
  const balloons = [[512, 330, '#d9552c'], [532, 306, '#f2b234'], [494, 304, '#4a90c9']];
  balloons.forEach(([x, y, col], i) => {
    if (i === 1 && has('balloon')) return;
    line(c, x, y + 24, 508, 392, 'rgba(61,43,31,.6)', 1.6);
    ell(c, x, y, 17, 21, col);
    ell(c, x - 6, y - 8, 5, 8, 'rgba(255,255,255,.55)', -0.4);
  });
  // flowers sprinkled on the grass
  const spots = [[36, 372], [92, 404], [238, 398], [420, 404], [528, 384], [262, 344], [470, 352]];
  const fcols = ['#e87aa1', '#ffffff', '#f2b234'];
  spots.forEach(([x, y], i) => {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circ(c, x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, 3.8, fcols[i % 3]);
    }
    circ(c, x, y, 2.8, '#f28c28');
  });
}

const KITE_HILL = {
  id: 'kite-hill',
  title: 'Kite Festival Hill',
  seconds: 150,
  paint: paintKiteHill,
  diffs: [
    { id: 'sun-rays', x: 66, y: 62, r: 52, label: "the sun's rays" },
    { id: 'kite', x: 300, y: 108, r: 42, label: 'the big kite colours' },
    { id: 'apples', x: 98, y: 244, r: 28, label: 'an apple on the tree' },
    { id: 'blanket', x: 150, y: 366, r: 44, label: 'the picnic blanket stripes' },
    { id: 'dog-spot', x: 360, y: 384, r: 30, label: "the dog's spot" },
    { id: 'balloon', x: 532, y: 306, r: 32, label: 'a balloon' },
    { id: 'bunting-pole', x: 392, y: 296, r: 26, label: 'the bunting pole top' },
  ],
};

// ---------------------------------------------------------------- scene 3
function paintSnowTram(c, changed, t) {
  const has = (id) => changed.has(id);
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, '#1d2b52'], [0.55, '#3a4a7d'], [1, '#7d86b8']]);
  c.fillRect(0, 0, 560, 420);
  // stars
  const stars = [[40, 40], [120, 24], [210, 52], [330, 30], [420, 58], [520, 34], [270, 84], [70, 96], [470, 110]];
  for (const [x, y] of stars) {
    circ(c, x, y, 2.2, '#fdf6d8');
    line(c, x - 6, y, x + 6, y, 'rgba(253,246,216,.6)', 1.6);
    line(c, x, y - 6, x, y + 6, 'rgba(253,246,216,.6)', 1.6);
  }
  // moon (crescent bite is a difference)
  circ(c, 496, 64, 30, '#fdf0b8');
  if (!has('moon')) circ(c, 512, 54, 26, '#26355e');
  circ(c, 486, 74, 5, 'rgba(210,190,130,.7)');
  circ(c, 500, 84, 3.6, 'rgba(210,190,130,.7)');
  // rooftops and lit windows (one window goes dark)
  const houses = [
    [0, 150, 96, 150, '#4a3a5e'], [92, 118, 88, 182, '#5e4460'],
    [384, 126, 84, 174, '#4a3a5e'], [464, 156, 96, 144, '#5e4460'],
  ];
  for (const [x, y, w, h, col] of houses) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
    tri(c, x - 6, y, x + w + 6, y, x + w / 2, y - 38, '#33264a');
    tri(c, x - 6, y, x + w + 6, y, x + w / 2, y - 38, 'rgba(255,255,255,0)');
    c.beginPath();
    c.moveTo(x - 6, y);
    c.lineTo(x + w / 2, y - 38);
    c.lineTo(x + w + 6, y);
    c.strokeStyle = '#eef3fb'; c.lineWidth = 7; c.stroke();
  }
  let winIndex = 0;
  for (const [hx, hy, hw] of houses) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        winIndex += 1;
        const x = hx + 16 + col * (hw - 44);
        const y = hy + 22 + row * 46;
        const dark = winIndex === 13 && has('window');
        rr(c, x, y, 22, 30, 3);
        c.fillStyle = dark ? '#2a3350' : '#ffd94d';
        c.fill();
        outline(c, 2);
        line(c, x + 11, y, x + 11, y + 30, INK, 1.8);
      }
    }
  }
  // snowy ground and tracks
  c.fillStyle = grad(c, 0, 296, 0, 420, [[0, '#eef3fb'], [1, '#cfdcf2']]);
  c.fillRect(0, 296, 560, 124);
  ell(c, 80, 318, 130, 22, '#ffffff');
  ell(c, 480, 322, 140, 24, '#ffffff');
  line(c, 0, 356, 560, 356, '#8a94b8', 5);
  line(c, 0, 376, 560, 376, '#8a94b8', 5);
  for (let x = 8; x < 560; x += 36) line(c, x, 350, x - 6, 382, '#b8a888', 7);

  // the tram (route number and the cat passenger are differences)
  rr(c, 168, 168, 240, 150, 26);
  c.fillStyle = '#c0392b'; c.fill(); outline(c, 4);
  rr(c, 168, 168, 240, 44, 22);
  c.fillStyle = '#fdf3df'; c.fill();
  c.fillStyle = '#fdf3df';
  c.fillRect(168, 196, 240, 16);
  rr(c, 168, 286, 240, 32, 14);
  c.fillStyle = '#8e2a20'; c.fill();
  // snow on the roof
  ell(c, 288, 166, 118, 15, '#ffffff');
  // pantograph
  line(c, 248, 156, 288, 118, INK, 4);
  line(c, 328, 156, 288, 118, INK, 4);
  line(c, 262, 116, 314, 116, INK, 5);
  line(c, 0, 108, 560, 108, 'rgba(20,26,48,.8)', 3);
  // route badge
  circ(c, 288, 190, 19, '#f2b234');
  c.beginPath(); c.arc(288, 190, 19, 0, Math.PI * 2); outline(c, 3);
  c.fillStyle = INK;
  c.font = 'bold 24px Georgia, serif';
  c.textAlign = 'center';
  c.fillText(has('route') ? '9' : '7', 288, 199);
  // windows with passengers
  const winX = [186, 244, 332];
  winX.forEach((x, i) => {
    rr(c, x, 224, 46, 52, 8);
    c.fillStyle = '#ffe9a8'; c.fill(); outline(c, 3);
    if (i === 0) {
      circ(c, x + 23, 252, 12, '#f2c49b');
      c.beginPath(); c.arc(x + 23, 248, 13, Math.PI, 0);
      c.fillStyle = '#1f7a6d'; c.fill();
      ell(c, x + 23, 276, 15, 9, '#1f7a6d');
    } else if (i === 1) {
      if (!has('tram-cat')) {
        circ(c, x + 23, 256, 13, '#e8913a');
        tri(c, x + 12, 248, x + 14, 236, x + 21, 245, '#e8913a');
        tri(c, x + 34, 248, x + 32, 236, x + 25, 245, '#e8913a');
        circ(c, x + 18, 254, 2, INK);
        circ(c, x + 28, 254, 2, INK);
        tri(c, x + 20, 260, x + 26, 260, x + 23, 264, '#d9552c');
      }
      ell(c, x + 23, 278, 17, 8, '#c0392b');
    } else {
      circ(c, x + 23, 252, 12, '#a86a42');
      c.beginPath(); c.arc(x + 23, 246, 13, Math.PI, 0);
      c.fillStyle = '#33264a'; c.fill();
      ell(c, x + 23, 276, 15, 9, '#7a4a9e');
    }
  });
  // door and headlight
  rr(c, 386, 220, 0, 0, 0);
  circ(c, 196, 300, 11, '#fff3b0');
  c.beginPath(); c.arc(196, 300, 11, 0, Math.PI * 2); outline(c, 3);
  circ(c, 380, 300, 11, '#fff3b0');
  c.beginPath(); c.arc(380, 300, 11, 0, Math.PI * 2); outline(c, 3);
  for (const x of [212, 288, 364]) {
    circ(c, x, 330, 17, '#2a2a33');
    circ(c, x, 330, 7, '#8a94b8');
  }

  // lamp posts (one lamp is out)
  for (const [x, id] of [[128, 'lamp'], [440, null]]) {
    line(c, x, 396, x, 238, '#2a3350', 7);
    line(c, x, 238, x + (x < 280 ? 26 : -26), 228, '#2a3350', 6);
    const lx = x + (x < 280 ? 30 : -30);
    const lit = !(id && has(id));
    if (lit) circ(c, lx, 238, 26, 'rgba(255,217,77,.35)');
    circ(c, lx, 238, 12, lit ? '#ffd94d' : '#5a6488');
    c.beginPath(); c.arc(lx, 238, 12, 0, Math.PI * 2); outline(c, 3);
    tri(c, lx - 16, 228, lx + 16, 228, lx, 212, '#2a3350');
    ell(c, lx, 214, 12, 5, '#ffffff');
  }

  // bench with a forgotten bag (the bag is a difference)
  for (const y of [344, 360]) {
    rr(c, 34, y, 96, 10, 5);
    c.fillStyle = '#8a5a33'; c.fill(); outline(c, 2.5);
  }
  line(c, 46, 370, 46, 398, '#2a3350', 6);
  line(c, 118, 370, 118, 398, '#2a3350', 6);
  ell(c, 82, 342, 48, 7, '#ffffff');
  if (!has('bag')) {
    rr(c, 88, 318, 34, 30, 7);
    c.fillStyle = '#1f7a6d'; c.fill(); outline(c, 2.5);
    c.beginPath(); c.arc(105, 320, 11, Math.PI, 0);
    c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    circ(c, 105, 334, 5, '#f2b234');
  }

  // snowman (scarf colour is a difference)
  circ(c, 492, 386, 30, '#ffffff');
  circ(c, 492, 336, 21, '#ffffff');
  circ(c, 492, 300, 15, '#ffffff');
  circ(c, 487, 297, 2.2, INK);
  circ(c, 497, 297, 2.2, INK);
  tri(c, 492, 302, 514, 306, 492, 308, '#f28c28');
  rr(c, 472, 282, 40, 7, 3);
  c.fillStyle = '#2a2a33'; c.fill();
  rr(c, 480, 258, 24, 26, 4);
  c.fillStyle = '#2a2a33'; c.fill();
  ell(c, 492, 318, 17, 7, has('scarf') ? '#7a4a9e' : '#c0392b');
  rr(c, 500, 320, 11, 30, 5);
  c.fillStyle = has('scarf') ? '#7a4a9e' : '#c0392b'; c.fill(); outline(c, 2);
  line(c, 472, 336, 440, 316, '#8a5a33', 5);
  line(c, 512, 336, 540, 320, '#8a5a33', 5);
  circ(c, 492, 344, 3.4, INK);
  circ(c, 492, 360, 3.4, INK);

  // falling snow, identical on both panels
  c.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 83 + Math.sin(t * 0.9 + i) * 14 + 560) % 560;
    const y = (i * 47 + t * 34) % 420;
    c.beginPath();
    c.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    c.fill();
  }
}

const SNOW_TRAM = {
  id: 'snow-tram',
  title: 'Snowy Tram Stop',
  seconds: 165,
  paint: paintSnowTram,
  diffs: [
    { id: 'moon', x: 496, y: 64, r: 40, label: 'the moon' },
    { id: 'window', x: 411, y: 163, r: 30, label: 'a dark upstairs window' },
    { id: 'route', x: 288, y: 190, r: 30, label: 'the tram route number' },
    { id: 'tram-cat', x: 267, y: 252, r: 32, label: 'the cat passenger' },
    { id: 'lamp', x: 158, y: 238, r: 34, label: 'the street lamp' },
    { id: 'bag', x: 105, y: 332, r: 32, label: 'the bag on the bench' },
    { id: 'scarf', x: 492, y: 320, r: 34, label: "the snowman's scarf" },
  ],
};

// ---------------------------------------------------------------- scene 4
function drawFish(c, x, y, s, col, flip, t) {
  c.save();
  c.translate(x + Math.sin(t * 1.6 + y) * 4 * flip, y);
  c.scale(s * flip, s);
  ell(c, 0, 0, 22, 11, col);
  tri(c, -20, 0, -34, -12, -34, 12, col);
  tri(c, -2, -9, 6, -18, 10, -8, col);
  circ(c, 13, -3, 2.6, INK);
  c.beginPath(); c.arc(17, 3, 4, 0.3, 2.2);
  c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke();
  c.restore();
}

function paintAquarium(c, changed, t) {
  const has = (id) => changed.has(id);
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, '#2a7ab8'], [0.6, '#175d94'], [1, '#0d3d66']]);
  c.fillRect(0, 0, 560, 420);
  // light rays from the surface
  c.save();
  c.globalAlpha = 0.16;
  c.fillStyle = '#cdeffb';
  for (const [x, w] of [[70, 60], [210, 44], [360, 70], [480, 40]]) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + w, 0);
    c.lineTo(x + w + 70, 420);
    c.lineTo(x + 40, 420);
    c.closePath();
    c.fill();
  }
  c.restore();
  // distant rock silhouettes
  ell(c, 40, 420, 150, 120, '#0a3355');
  ell(c, 540, 430, 170, 130, '#0a3355');
  ell(c, 300, 450, 260, 90, '#0e4066');
  // sandy floor
  ell(c, 280, 452, 380, 84, '#e8d9a8');
  ell(c, 150, 442, 200, 60, '#f2e4ba');
  // turtle (shell spots are a difference)
  c.save();
  c.translate(150, 118 + Math.sin(t * 0.9) * 6);
  ell(c, 58, 6, 20, 10, '#7ab86a', 0.5); // flippers
  ell(c, -52, 10, 20, 10, '#7ab86a', -0.4);
  ell(c, 0, 0, 62, 40, '#3f8e5a');
  ell(c, 0, -4, 48, 30, '#57ab72');
  c.strokeStyle = 'rgba(20,70,40,.55)';
  c.lineWidth = 2.5;
  for (const [x, y, r] of [[-26, -12, 13], [4, -16, 15], [30, -8, 12], [-10, 8, 14], [22, 10, 11]]) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  }
  if (!has('turtle-spot')) circ(c, 4, -16, 7, '#f2b234');
  circ(c, 72, -8, 15, '#7ab86a');
  circ(c, 78, -12, 2.6, INK);
  c.beginPath(); c.arc(80, -4, 5, 0.2, 1.8);
  c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  c.restore();
  // fish school (one fish changes colour)
  const school = [
    [330, 84, '#f28c28'], [384, 66, '#f2b234'], [432, 92, '#f28c28'],
    [360, 122, '#e87aa1'], [418, 138, '#f2b234'], [478, 64, '#e87aa1'],
  ];
  school.forEach(([x, y, col], i) => {
    drawFish(c, x, y, 0.85, i === 3 && has('fish') ? '#7a4a9e' : col, 1, t + i);
  });
  drawFish(c, 96, 236, 1.05, '#4ac9c0', 1, t);
  drawFish(c, 470, 226, 0.95, '#f28c28', -1, t + 2);
  drawFish(c, 512, 268, 0.7, '#f2b234', -1, t + 4);
  // seahorse (a difference)
  if (!has('seahorse')) {
    c.save();
    c.translate(262, 238 + Math.sin(t * 1.3) * 5);
    c.strokeStyle = '#f2b234';
    c.lineWidth = 13;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(6, -34);
    c.quadraticCurveTo(22, -12, 8, 8);
    c.quadraticCurveTo(-8, 30, 10, 42);
    c.stroke();
    circ(c, 10, -38, 10, '#f2b234');
    tri(c, 16, -42, 34, -36, 16, -32, '#f2b234');
    tri(c, -2, -48, 4, -60, 10, -46, '#e87aa1');
    circ(c, 13, -40, 2.2, INK);
    ell(c, -4, -8, 12, 7, '#e87aa1', -0.6);
    c.restore();
  }
  // treasure chest (lid open with gems is a difference)
  rr(c, 372, 344, 96, 52, 8);
  c.fillStyle = '#8a5a33'; c.fill(); outline(c, 3.5);
  line(c, 372, 362, 468, 362, '#5e3c1e', 4);
  line(c, 372, 380, 468, 380, '#5e3c1e', 4);
  rr(c, 408, 344, 24, 52, 4);
  c.fillStyle = '#f2b234'; c.fill(); outline(c, 2.5);
  if (has('chest')) {
    c.save();
    c.translate(372, 344);
    c.rotate(-0.85);
    rr(c, 0, -34, 96, 34, 14);
    c.fillStyle = '#a86f42'; c.fill(); outline(c, 3.5);
    c.restore();
    circ(c, 398, 338, 9, '#e87aa1');
    circ(c, 422, 330, 10, '#4ac9c0');
    circ(c, 446, 338, 9, '#f2b234');
    circ(c, 420, 344, 8, '#fdf6d8');
  } else {
    c.beginPath();
    c.arc(420, 344, 48, Math.PI, 0);
    c.fillStyle = '#a86f42'; c.fill(); outline(c, 3.5);
    rr(c, 408, 300, 24, 44, 4);
    c.fillStyle = '#f2b234'; c.fill(); outline(c, 2.5);
  }
  circ(c, 420, 366, 9, '#3d2b1f');
  circ(c, 420, 363, 3.4, '#f2b234');
  // coral garden (one coral changes colour)
  const corals = [[66, 368, '#e87aa1'], [120, 386, '#f28c28'], [506, 372, '#e87aa1']];
  corals.forEach(([x, y, col], i) => {
    const use = i === 1 && has('coral') ? '#4ac9c0' : col;
    c.strokeStyle = use;
    c.lineCap = 'round';
    for (const [dx, dy, w] of [[0, -44, 13], [-20, -30, 10], [20, -32, 10], [-32, -14, 8], [32, -16, 8]]) {
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y + 26);
      c.quadraticCurveTo(x + dx * 0.4, y, x + dx, y + dy);
      c.stroke();
      circ(c, x + dx, y + dy, w * 0.42, use);
    }
  });
  // seaweed
  for (const x of [196, 222, 330, 352]) {
    c.strokeStyle = '#2e9e6b';
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, 410);
    c.quadraticCurveTo(x + Math.sin(t * 1.4 + x) * 12, 366, x + Math.sin(t + x) * 16, 322);
    c.stroke();
  }
  // starfish (a difference)
  if (!has('starfish')) {
    c.save();
    c.translate(286, 388);
    c.rotate(0.4);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 11 : 26;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
    c.fillStyle = '#f28c28';
    c.fill();
    outline(c, 2.5);
    circ(c, 0, 0, 3.4, '#c96a1a');
    c.restore();
  }
  // shells
  for (const [x, y] of [[168, 398], [486, 402]]) {
    c.beginPath();
    c.arc(x, y, 14, Math.PI, 0);
    c.fillStyle = '#f6c9d4'; c.fill(); outline(c, 2.5);
    for (let i = -2; i <= 2; i++) line(c, x, y, x + i * 6, y - 12, '#d98aa5', 2);
  }
  // bubbles rising, identical on both panels (one cluster is a difference)
  const bubble = (x, y, r) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(220,245,255,.85)';
    c.lineWidth = 2;
    c.stroke();
    circ(c, x - r * 0.35, y - r * 0.35, r * 0.24, 'rgba(255,255,255,.8)');
  };
  for (let i = 0; i < 16; i++) {
    const x = 40 + ((i * 97) % 490);
    const y = 420 - ((i * 61 + t * 42) % 430);
    bubble(x, y, 3.5 + (i % 4) * 1.7);
  }
  if (!has('bubbles')) {
    bubble(238, 168, 9);
    bubble(256, 146, 6.5);
    bubble(226, 140, 5);
  }
  // glass arch frame of the tunnel
  c.beginPath();
  c.arc(280, 470, 330, Math.PI * 1.08, Math.PI * 1.92);
  c.strokeStyle = 'rgba(190,228,240,.5)';
  c.lineWidth = 10;
  c.stroke();
}

const AQUARIUM = {
  id: 'aquarium',
  title: 'Aquarium Tunnel',
  seconds: 165,
  paint: paintAquarium,
  diffs: [
    { id: 'turtle-spot', x: 154, y: 102, r: 34, label: "the turtle's shell spot" },
    { id: 'fish', x: 360, y: 122, r: 36, label: 'one fish in the school' },
    { id: 'seahorse', x: 264, y: 238, r: 38, label: 'the seahorse' },
    { id: 'chest', x: 420, y: 330, r: 46, label: 'the treasure chest lid' },
    { id: 'coral', x: 120, y: 372, r: 40, label: 'the middle coral' },
    { id: 'starfish', x: 286, y: 388, r: 34, label: 'the starfish' },
    { id: 'bubbles', x: 240, y: 152, r: 34, label: 'a cluster of bubbles' },
  ],
};

export const SCENES = [CAT_CAFE, KITE_HILL, SNOW_TRAM, AQUARIUM];
export const PICTURE_W = 560;
export const PICTURE_H = 420;
