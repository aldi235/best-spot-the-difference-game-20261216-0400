// Scene painters, part one: harbor, greenhouse, bakery, train platform.
//
// A painter draws one picture in panel space (604 x 520). It receives `alt`,
// a predicate that is false for the left picture and true — per difference
// id — for the right picture. Every conditional below is one named
// difference from scene-data.js; everything else is drawn identically, so
// the two panels differ in exactly the listed places. `t` is a shared
// animation clock, identical for both panels.

import {
  circle, ring, ellipse, line, poly, text, vGrad, cloud, star, flower,
  leaf, bird, person, cat, planks, bricks, dots, fillRR, rr, seeded,
} from './draw-helpers.js';

export function paintHarborDawn(ctx, alt, t) {
  // Sky and first light.
  ctx.fillStyle = vGrad(ctx, 0, 320, [[0, '#35507e'], [0.45, '#c96f7b'], [0.8, '#ffb454'], [1, '#ffd98a']]);
  ctx.fillRect(0, 0, 604, 320);
  circle(ctx, 512, 238, 58, 'rgba(255,214,140,.35)');
  circle(ctx, 512, 238, 40, '#ffe3a3');
  cloud(ctx, 150, 66, 1.1, 'rgba(255,205,190,.85)');
  cloud(ctx, 448, 52, 0.9, 'rgba(255,190,180,.75)');
  cloud(ctx, 540, 118, 0.7, 'rgba(255,205,190,.6)');
  bird(ctx, 252, 58, 1, '#2c3550');
  bird(ctx, 356, 92, 0.85, '#2c3550');
  bird(ctx, 410, 60, 0.7, '#2c3550');
  if (alt('bird')) bird(ctx, 306, 74, 0.95, '#2c3550');

  // Far headland and the row of harbor houses.
  poly(ctx, [[0, 300], [120, 252], [300, 286], [604, 262], [604, 320], [0, 320]], '#5d5a7d');
  const houses = [
    [150, 218, '#f2d5a0', '#b5524a'], [212, 206, '#f7e8c8', '#7a4a63'],
    [282, 222, '#e8b4a0', '#96504a'], [344, 210, '#d9e2c0', '#5d6e4e'],
    [404, 224, '#f2d5a0', '#b5524a'],
  ];
  for (const [hx, hy, wall, roof] of houses) {
    ctx.fillStyle = wall;
    ctx.fillRect(hx, hy, 56, 82);
    poly(ctx, [[hx - 5, hy], [hx + 28, hy - 26], [hx + 61, hy]], roof);
    fillRR(ctx, hx + 8, hy + 14, 14, 18, 3, '#ffe9a8');
    fillRR(ctx, hx + 34, hy + 14, 14, 18, 3, '#cfe4ee');
    fillRR(ctx, hx + 20, hy + 48, 16, 34, 3, '#6b4632');
  }
  // The cafe sign on the middle house.
  fillRR(ctx, 222, 240, 60, 24, 5, '#fff6e0');
  text(ctx, alt('cafe-sign') ? 'TEA' : 'CAFE', 252, 253, 16, '#8a4a2b');

  // Lighthouse on its rocks, left.
  poly(ctx, [[18, 330], [60, 292], [128, 292], [168, 330]], '#4a4458');
  poly(ctx, [[52, 330], [84, 300], [120, 330]], '#5d5670');
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#e4574d' : '#fdf3e3';
    const wTop = 34 - i * 2;
    ctx.fillRect(94 - wTop / 2 - 4, 160 + i * 28, wTop + 8, 28);
  }
  fillRR(ctx, 74, 122, 40, 34, 4, '#33304a');
  circle(ctx, 94, 139, 13, alt('lamp-room') ? '#4a4a5e' : '#ffe98a');
  if (!alt('lamp-room')) {
    circle(ctx, 94, 139, 24, 'rgba(255,233,138,.30)');
    poly(ctx, [[108, 130], [196, 108], [196, 158], [108, 150]], 'rgba(255,233,138,.16)');
  }
  poly(ctx, [[68, 124], [94, 98], [120, 124]], '#33304a');
  fillRR(ctx, 86, 262, 16, 30, 6, '#33304a');

  // Bunting strung from the lighthouse toward the houses.
  ctx.strokeStyle = 'rgba(40,34,58,.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(118, 150);
  ctx.quadraticCurveTo(280, 214, 452, 168);
  ctx.stroke();
  const flagCols = ['#e4574d', '#ffb454', '#4db6a2', '#f7e8c8', '#c96f7b', '#6fc3df', '#ffb454', '#e4574d', '#4db6a2'];
  for (let i = 0; i < 9; i++) {
    const u = 0.06 + i * 0.11;
    const fx = (1 - u) * (1 - u) * 118 + 2 * (1 - u) * u * 280 + u * u * 452;
    const fy = (1 - u) * (1 - u) * 150 + 2 * (1 - u) * u * 214 + u * u * 168;
    if (alt('bunting') && i === 7) continue;
    poly(ctx, [[fx - 9, fy], [fx + 9, fy], [fx, fy + 20]], flagCols[i]);
  }

  // Water with dawn sparkle.
  ctx.fillStyle = vGrad(ctx, 320, 520, [[0, '#e8906f'], [0.25, '#7d7ba8'], [1, '#2e5f73']]);
  ctx.fillRect(0, 320, 604, 200);
  const rnd = seeded(41);
  for (let i = 0; i < 70; i++) {
    const wx = rnd() * 604;
    const wy = 330 + rnd() * 150;
    const len = 8 + rnd() * 26;
    line(ctx, wx, wy, wx + len, wy, `rgba(255,220,170,${0.16 + rnd() * 0.3})`, 2.4);
  }

  // The big sailing boat, right.
  const bob = Math.sin(t * 1.4) * 2;
  line(ctx, 438, 238 + bob, 438, 392 + bob, '#5d4030', 5);
  poly(ctx, [[444, 246 + bob], [444, 378 + bob], [516, 378 + bob]], alt('sail') ? '#2a9d8f' : '#e4574d');
  poly(ctx, [[432, 258 + bob], [432, 378 + bob], [372, 378 + bob]], '#fdf3e3');
  poly(ctx, [[438, 238 + bob], [438, 254 + bob], [462, 246 + bob]], '#ffb454');
  poly(ctx, [[366, 392 + bob], [522, 392 + bob], [496, 424 + bob], [390, 424 + bob]], '#7a4a2e');
  ctx.fillStyle = '#96592f';
  ctx.fillRect(366, 386 + bob, 156, 9);
  circle(ctx, 412, 406 + bob, 7, '#ffe9a8');
  circle(ctx, 444, 406 + bob, 7, '#ffe9a8');
  circle(ctx, 476, 406 + bob, 7, '#ffe9a8');
  ellipse(ctx, 444, 436 + bob, 86, 8, 'rgba(255,220,170,.25)');

  // A little rowboat, centre-left.
  poly(ctx, [[238, 402], [330, 402], [314, 428], [254, 428]], '#4a7d8c');
  ctx.fillStyle = '#5d97a8';
  ctx.fillRect(238, 396, 92, 8);
  line(ctx, 300, 396, 336, 372, '#8a6238', 4);
  person(ctx, 278, 398, 0.62, '#c96f7b', '#f2c49b', '#ffb454');

  // Buoy, bottom right.
  const buoyBob = Math.sin(t * 1.8 + 2) * 3;
  ellipse(ctx, 528, 466 + buoyBob, 30, 7, 'rgba(255,220,170,.3)');
  poly(ctx, [[506, 452 + buoyBob], [550, 452 + buoyBob], [540, 424 + buoyBob], [516, 424 + buoyBob]],
    alt('buoy') ? '#2a9d8f' : '#e4574d');
  ctx.fillStyle = '#fdf3e3';
  ctx.fillRect(511, 436 + buoyBob, 34, 9);
  circle(ctx, 528, 416 + buoyBob, 7, '#ffb454');

  // The dock in the foreground.
  planks(ctx, 0, 452, 330, 68, '#8a6238', 'rgba(60,38,20,.5)', 46);
  ctx.fillStyle = 'rgba(255,190,120,.22)';
  ctx.fillRect(0, 452, 330, 7);
  fillRR(ctx, 238, 414, 44, 40, 4, '#a8793f');
  line(ctx, 238, 434, 282, 434, 'rgba(60,38,20,.55)', 3);
  fillRR(ctx, 282, 428, 36, 28, 4, '#96592f');
  ellipse(ctx, 206, 446, 17, 8, '#6b4632');
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(189, 420, 34, 28);
  ellipse(ctx, 206, 420, 17, 7, '#8a6238');
  person(ctx, 176, 496, 0.95, '#2e5f73', '#e8a87c', '#e4574d');
  line(ctx, 196, 452, 268, 402, '#5d4030', 3);
  line(ctx, 268, 402, 268, 438, 'rgba(253,243,227,.8)', 1.6);
  if (!alt('dock-cat')) cat(ctx, 132, 470, 1.05, '#3a3348', '#3a3348');
  bird(ctx, 52, 438, 0.8, '#fdf3e3');
  line(ctx, 52, 446, 52, 456, '#33304a', 3);
}

export function paintGreenhouse(ctx, alt, t) {
  // Warm glasshouse air and the arched glass roof.
  ctx.fillStyle = vGrad(ctx, 0, 520, [[0, '#fdf3d8'], [0.55, '#dff0d8'], [1, '#b9dcb4']]);
  ctx.fillRect(0, 0, 604, 520);
  circle(ctx, 96, 84, 44, 'rgba(255,214,120,.5)');
  circle(ctx, 96, 84, 30, '#ffd98a');
  ctx.strokeStyle = 'rgba(90,130,110,.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 6; i++) {
    const x = 20 + i * 94;
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.quadraticCurveTo(x, 60, 302, 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(604 - x, 520);
    ctx.quadraticCurveTo(604 - x, 60, 302, 26);
    ctx.stroke();
  }
  for (const y of [96, 176, 262]) {
    ctx.beginPath();
    ctx.moveTo(0, y + 30);
    ctx.quadraticCurveTo(302, y - 46, 604, y + 30);
    ctx.stroke();
  }
  // Floor tiles.
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(0, 452, 604, 68);
  ctx.strokeStyle = 'rgba(150,120,80,.5)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 604; x += 76) { ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x - 22, 520); ctx.stroke(); }
  line(ctx, 0, 486, 604, 486, 'rgba(150,120,80,.5)', 2);

  // Shelves of pots, left and centre.
  const potPlant = (x, y, s, potCol, leafCol, blooms) => {
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.42;
      leaf(ctx, x + Math.cos(a) * 20 * s, y - 18 * s + Math.sin(a) * 14 * s, s, leafCol, a + 0.5);
    }
    if (blooms) for (const [bx, by, bc] of blooms) flower(ctx, x + bx * s, y + by * s, s * 0.9, bc, '#ffe98a');
    poly(ctx, [[x - 18 * s, y], [x + 18 * s, y], [x + 13 * s, y + 28 * s], [x - 13 * s, y + 28 * s]], potCol);
    ctx.fillStyle = potCol;
    ctx.fillRect(x - 20 * s, y - 6 * s, 40 * s, 8 * s);
  };
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(36, 292, 250, 10);
  ctx.fillRect(36, 392, 250, 10);
  line(ctx, 52, 302, 52, 452, '#6b4632', 7);
  line(ctx, 270, 302, 270, 452, '#6b4632', 7);
  potPlant(84, 262, 1, '#c96f4a', '#3e8e5a', [[-14, -34, '#ff8fa3'], [12, -40, '#ffb454']]);
  // The tulip pot whose bloom changes colour.
  potPlant(196, 262, 1.05, '#7a9e7e', '#2f7d4f', null);
  for (const [tx, ty, tc] of [[172, 224, '#e4574d'], [196, 212, alt('tulip') ? '#8e5bb5' : '#e4574d'], [220, 224, '#ffb454']]) {
    line(ctx, tx, 258, tx, ty + 12, '#2f7d4f', 4);
    poly(ctx, [[tx - 10, ty], [tx - 4, ty + 14], [tx, ty + 4], [tx + 4, ty + 14], [tx + 10, ty], [tx + 7, ty + 18], [tx - 7, ty + 18]], tc);
  }
  potPlant(262, 266, 0.85, '#b5524a', '#57a773', [[0, -36, '#c9a2ff']]);
  potPlant(78, 362, 0.95, '#5d8aa8', '#3e8e5a', [[-12, -36, '#fdf3e3'], [14, -30, '#ff8fa3']]);
  potPlant(160, 366, 0.85, '#c96f4a', '#2f7d4f', null);
  potPlant(238, 360, 0.95, '#e0a458', '#57a773', [[0, -38, '#e4574d']]);

  // Potting table, centre-right, with the herb sign.
  ctx.fillStyle = '#a8793f';
  ctx.fillRect(316, 368, 196, 12);
  line(ctx, 332, 380, 332, 452, '#8a6238', 8);
  line(ctx, 496, 380, 496, 452, '#8a6238', 8);
  potPlant(356, 338, 0.9, '#c96f4a', '#3e8e5a', [[-10, -34, '#ffb454']]);
  potPlant(452, 340, 0.85, '#7a9e7e', '#57a773', null);
  fillRR(ctx, 262, 314, 76, 36, 5, '#fff6e0');
  line(ctx, 300, 350, 300, 368, '#8a6238', 5);
  text(ctx, alt('mint-sign') ? 'BASIL' : 'MINT', 300, 333, 17, '#2f7d4f');
  // Seed packets leaning on the table leg.
  const packets = [[374, '#e4574d'], [398, '#ffb454'], [422, '#4db6a2']];
  packets.forEach(([px, pc], i) => {
    if (alt('seed-packets') && i === 1) return;
    fillRR(ctx, px, 424, 22, 32, 3, pc);
    circle(ctx, px + 11, 436, 6, '#fff6e0');
    line(ctx, px + 4, 448, px + 18, 448, 'rgba(255,255,255,.85)', 3);
  });

  // Hanging plant, right; its vine grows in the right picture.
  line(ctx, 512, 60, 512, 214, 'rgba(90,70,50,.7)', 3);
  poly(ctx, [[484, 214], [540, 214], [530, 252], [494, 252]], '#b5524a');
  ctx.fillStyle = '#96504a';
  ctx.fillRect(480, 206, 64, 10);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.45;
    leaf(ctx, 512 + Math.cos(a) * 26, 196 + Math.sin(a) * 16, 1, '#3e8e5a', a + 0.5);
  }
  const vineLen = alt('hanging-pot') ? 96 : 44;
  ctx.strokeStyle = '#2f7d4f';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(532, 240);
  ctx.quadraticCurveTo(546, 240 + vineLen * 0.55, 534, 240 + vineLen);
  ctx.stroke();
  for (let i = 0; i < (alt('hanging-pot') ? 6 : 3); i++) {
    leaf(ctx, 540 - (i % 2) * 12, 258 + i * 15, 0.62, '#57a773', i % 2 ? 2.6 : 0.5);
  }

  // A tall monstera in the corner and a sunflower by the glass.
  poly(ctx, [[34, 452], [104, 452], [94, 402], [44, 402]], '#5d8aa8');
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.5;
    line(ctx, 69, 404, 69 + Math.cos(a) * 52, 404 + Math.sin(a) * 78, '#2f7d4f', 4);
    leaf(ctx, 69 + Math.cos(a) * 62, 404 + Math.sin(a) * 88, 1.5, i % 2 ? '#3e8e5a' : '#2f7d4f', a + 0.4);
  }
  line(ctx, 556, 452, 556, 330, '#2f7d4f', 6);
  leaf(ctx, 538, 396, 1, '#57a773', 2.8);
  leaf(ctx, 574, 368, 1, '#3e8e5a', 0.3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ellipse(ctx, 556 + Math.cos(a) * 24, 312 + Math.sin(a) * 24, 13, 6, '#ffb454', a);
  }
  circle(ctx, 556, 312, 17, '#7a4a2e');
  dots(ctx, 544, 300, 24, 24, 8, 2, '#5d3a20');

  // Watering can on the floor.
  const canCol = alt('watering-can') ? '#e4574d' : '#4db6a2';
  fillRR(ctx, 98, 402, 62, 46, 10, canCol);
  poly(ctx, [[100, 414], [58, 392], [52, 404], [98, 434]], canCol);
  ellipse(ctx, 54, 398, 12, 7, canCol, -0.5);
  ctx.strokeStyle = canCol;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(164, 424, 17, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(129, 402, 22, Math.PI, Math.PI * 2);
  ctx.stroke();
  circle(ctx, 129, 426, 11, 'rgba(255,255,255,.35)');
  flower(ctx, 129, 426, 0.8, '#fff6e0', '#ffb454');

  // Pond pot with lily pads; the frog only visits one picture.
  ellipse(ctx, 540, 478, 52, 20, '#5d8aa8');
  ellipse(ctx, 540, 472, 46, 16, '#8fd0dd');
  ellipse(ctx, 518, 470, 15, 6, '#57a773');
  ellipse(ctx, 562, 476, 13, 5, '#3e8e5a');
  flower(ctx, 524, 466, 0.7, '#ff8fa3', '#ffe98a');
  if (alt('frog')) {
    ellipse(ctx, 540, 460, 15, 11, '#57a773');
    circle(ctx, 531, 450, 6, '#57a773');
    circle(ctx, 549, 450, 6, '#57a773');
    circle(ctx, 531, 450, 2.6, '#26202e');
    circle(ctx, 549, 450, 2.6, '#26202e');
    ctx.strokeStyle = '#2f7d4f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(540, 460, 7, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }

  // Butterfly, unless it has flown off.
  if (!alt('butterfly')) {
    const flap = Math.sin(t * 9) * 0.35;
    const bx = 452;
    const by = 128 + Math.sin(t * 2.2) * 5;
    ellipse(ctx, bx - 15, by - 8, 16, 10, '#c96fd8', -0.6 - flap);
    ellipse(ctx, bx + 15, by - 8, 16, 10, '#c96fd8', 0.6 + flap);
    ellipse(ctx, bx - 12, by + 9, 12, 8, '#ff8fa3', 0.5);
    ellipse(ctx, bx + 12, by + 9, 12, 8, '#ff8fa3', -0.5);
    ellipse(ctx, bx, by, 4, 14, '#4a3358');
    line(ctx, bx, by - 12, bx - 9, by - 24, '#4a3358', 2);
    line(ctx, bx, by - 12, bx + 9, by - 24, '#4a3358', 2);
  }
  // Bees and drifting pollen.
  const rnd = seeded(7);
  for (let i = 0; i < 26; i++) circle(ctx, rnd() * 604, rnd() * 420, 2, 'rgba(255,214,120,.55)');
}

export function paintBakeryWindow(ctx, alt, t) {
  // Morning street and the brick facade.
  ctx.fillStyle = vGrad(ctx, 0, 520, [[0, '#bfe3f2'], [0.5, '#fdeeda'], [1, '#f7d9b8']]);
  ctx.fillRect(0, 0, 604, 520);
  cloud(ctx, 84, 44, 0.8, 'rgba(255,255,255,.9)');
  cloud(ctx, 540, 36, 0.65, 'rgba(255,255,255,.85)');
  bricks(ctx, 28, 58, 548, 392, '#c97b63', 'rgba(255,235,220,.45)');
  ctx.fillStyle = '#8a4a3a';
  ctx.fillRect(28, 58, 548, 14);
  // Sign board and clock.
  fillRR(ctx, 120, 70, 252, 40, 9, '#5d3a4a');
  text(ctx, 'MARMALADE BAKERY', 246, 91, 21, '#ffe9c8');
  circle(ctx, 414, 86, 26, '#fff6e0');
  ring(ctx, 414, 86, 26, '#5d3a4a', 5);
  const hourA = (alt('clock') ? 10 : 9) / 12 * Math.PI * 2 - Math.PI / 2;
  line(ctx, 414, 86, 414 + Math.cos(hourA) * 13, 86 + Math.sin(hourA) * 13, '#5d3a4a', 4);
  line(ctx, 414, 86, 414, 86 - 19, '#5d3a4a', 3);
  circle(ctx, 414, 86, 3.4, '#e4574d');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 414 + Math.cos(a) * 20, 86 + Math.sin(a) * 20, 1.8, '#8a6a7a');
  }
  fillRR(ctx, 462, 72, 96, 30, 7, '#fff6e0');
  text(ctx, 'EST. 1962', 510, 88, 15, '#8a4a2b');

  // Striped awning over the window; one stripe changes colour.
  for (let i = 0; i < 9; i++) {
    let col = i % 2 ? '#fdf3e3' : '#e4574d';
    if (alt('awning') && i === 6) col = '#2a9d8f';
    poly(ctx, [[52 + i * 40, 118], [92 + i * 40, 118], [98 + i * 40, 152], [46 + i * 40, 152]], col);
    ellipse(ctx, 72 + i * 40, 152, 20, 8, col);
  }
  line(ctx, 46, 118, 412, 118, '#8a4a3a', 5);

  // The big display window.
  fillRR(ctx, 52, 164, 356, 272, 10, '#7a4a3a');
  fillRR(ctx, 62, 174, 336, 252, 7, '#fff1d6');
  ctx.fillStyle = 'rgba(190,225,240,.35)';
  poly(ctx, [[90, 174], [170, 174], [110, 426], [62, 426], [62, 300]], 'rgba(190,225,240,.35)');
  // Shelves of bakes.
  const shelf = (y) => { ctx.fillStyle = '#a8793f'; ctx.fillRect(70, y, 320, 8); };
  const cake = (x, y, s, body, icing) => {
    fillRR(ctx, x - 26 * s, y - 26 * s, 52 * s, 26 * s, 5 * s, body);
    fillRR(ctx, x - 26 * s, y - 32 * s, 52 * s, 12 * s, 6 * s, icing);
    for (let i = -1; i <= 1; i++) circle(ctx, x + i * 15 * s, y - 34 * s, 5 * s, '#e4574d');
    ellipse(ctx, x, y + 3 * s, 32 * s, 5 * s, '#d9c8a8');
  };
  const cupcake = (x, y, s, wrap, top, cherry) => {
    poly(ctx, [[x - 15 * s, y - 16 * s], [x + 15 * s, y - 16 * s], [x + 11 * s, y], [x - 11 * s, y]], wrap);
    circle(ctx, x - 9 * s, y - 19 * s, 9 * s, top);
    circle(ctx, x + 9 * s, y - 19 * s, 9 * s, top);
    circle(ctx, x, y - 27 * s, 10 * s, top);
    if (cherry) { circle(ctx, x, y - 38 * s, 6 * s, '#d92b3a'); line(ctx, x, y - 42 * s, x + 6 * s, y - 50 * s, '#2f7d4f', 2.4 * s); }
  };
  const croissant = (x, y, s) => {
    ellipse(ctx, x, y, 24 * s, 11 * s, '#e0a458');
    ellipse(ctx, x - 14 * s, y + 2 * s, 10 * s, 8 * s, '#c9853e');
    ellipse(ctx, x + 14 * s, y + 2 * s, 10 * s, 8 * s, '#c9853e');
    ctx.strokeStyle = 'rgba(122,74,46,.6)';
    ctx.lineWidth = 2.4 * s;
    for (const off of [-8, 0, 8]) { ctx.beginPath(); ctx.arc(x + off * s, y, 8 * s, -1.1, 1.1); ctx.stroke(); }
  };
  shelf(262); shelf(352); shelf(424);
  cake(128, 262, 1, '#f7d9b8', '#ff8fa3');
  cake(238, 262, 0.9, '#8a5a3a', '#fdf3e3');
  cake(338, 262, 1, '#fdf3e3', '#c9a2ff');
  cupcake(112, 352, 1, '#6fc3df', '#fff6e0', true);
  cupcake(196, 352, 1.15, '#ff8fa3', '#ffd9e2', !alt('cherry'));
  cupcake(278, 352, 1, '#7ed491', '#fff6e0', true);
  // Jam jars and a teapot on the middle shelf.
  for (const [jx, jc] of [[330, '#d92b3a'], [356, '#ffb454'], [382, '#8e5bb5']]) {
    fillRR(ctx, jx - 11, 318, 22, 34, 5, jc);
    ctx.fillStyle = '#d9c8a8';
    ctx.fillRect(jx - 12, 312, 24, 8);
    circle(ctx, jx, 336, 6, 'rgba(255,255,255,.55)');
  }
  croissant(96, 406, 1);
  croissant(140, 412, 0.95);
  if (!alt('croissants')) croissant(118, 388, 0.9);
  // A loaf row and the price tag.
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 222 + i * 52, 406, 24, 15, '#d99a55');
    ctx.strokeStyle = 'rgba(122,74,46,.65)';
    ctx.lineWidth = 2.6;
    for (const off of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(222 + i * 52 + off - 5, 398); ctx.lineTo(222 + i * 52 + off + 5, 406); ctx.stroke(); }
  }
  fillRR(ctx, 306, 376, 48, 30, 5, '#fff6e0');
  text(ctx, alt('price-tag') ? '5' : '3', 330, 392, 21, '#b5524a');
  // Bunting inside the window.
  ctx.strokeStyle = 'rgba(122,74,58,.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(66, 186); ctx.quadraticCurveTo(230, 222, 394, 186); ctx.stroke();
  const bunt = ['#e4574d', '#ffb454', '#4db6a2', '#ff8fa3', '#6fc3df', '#c9a2ff', '#ffb454'];
  for (let i = 0; i < 7; i++) {
    const u = 0.08 + i * 0.14;
    const fx = (1 - u) * (1 - u) * 66 + 2 * (1 - u) * u * 230 + u * u * 394;
    const fy = (1 - u) * (1 - u) * 186 + 2 * (1 - u) * u * 222 + u * u * 186;
    poly(ctx, [[fx - 10, fy], [fx + 10, fy], [fx, fy + 20]], bunt[i]);
  }

  // The door, its sign and its wreath.
  fillRR(ctx, 436, 164, 140, 286, 10, '#4a6e5d');
  fillRR(ctx, 450, 180, 112, 130, 8, '#cfe4ee');
  ctx.fillStyle = 'rgba(255,241,214,.65)';
  ctx.fillRect(450, 180, 112, 130);
  line(ctx, 506, 180, 506, 310, '#4a6e5d', 6);
  fillRR(ctx, 450, 326, 112, 108, 8, '#3f6050');
  circle(ctx, 452, 330, 7, '#ffd166');
  const signCol = alt('open-sign') ? '#b5524a' : '#2f7d4f';
  fillRR(ctx, 432, 200, 76, 36, 7, '#fff6e0');
  ring(ctx, 470, 218, 0, signCol, 0);
  text(ctx, alt('open-sign') ? 'SHUT' : 'OPEN', 470, 219, 17, signCol);
  line(ctx, 446, 200, 462, 182, 'rgba(90,70,50,.8)', 2.4);
  line(ctx, 494, 200, 480, 182, 'rgba(90,70,50,.8)', 2.4);
  ring(ctx, 528, 330, 26, '#2f7d4f', 13);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    circle(ctx, 528 + Math.cos(a) * 26, 330 + Math.sin(a) * 26, 4.6, i % 2 ? '#e4574d' : '#ffb454');
  }
  if (!alt('wreath')) {
    poly(ctx, [[528, 358], [508, 344], [508, 366]], '#d92b3a');
    poly(ctx, [[528, 358], [548, 344], [548, 366]], '#d92b3a');
    circle(ctx, 528, 356, 6, '#b5524a');
  }
  // Step, planters and pavement.
  ctx.fillStyle = '#d9c8a8';
  ctx.fillRect(0, 450, 604, 70);
  ctx.strokeStyle = 'rgba(150,120,80,.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 604; x += 86) { ctx.beginPath(); ctx.moveTo(x, 450); ctx.lineTo(x, 520); ctx.stroke(); }
  line(ctx, 0, 486, 604, 486, 'rgba(150,120,80,.55)', 2);
  fillRR(ctx, 424, 438, 164, 16, 4, '#b8a888');
  for (const px of [386, 560]) {
    poly(ctx, [[px - 20, 450], [px + 20, 450], [px + 15, 422], [px - 15, 422]], '#c96f4a');
    for (let i = 0; i < 5; i++) leaf(ctx, px + (i - 2) * 11, 412 - (i % 2) * 8, 0.8, '#3e8e5a', -1.2 + i * 0.5);
    flower(ctx, px - 10, 404, 0.8, '#ff8fa3', '#ffe98a');
    flower(ctx, px + 12, 408, 0.8, '#ffb454', '#fff6e0');
  }
  // A bicycle leaning at the left; its basket fills with flowers.
  ring(ctx, 52, 482, 27, '#33304a', 5);
  ring(ctx, 128, 482, 27, '#33304a', 5);
  line(ctx, 52, 482, 88, 442, '#b5524a', 5);
  line(ctx, 88, 442, 128, 482, '#b5524a', 5);
  line(ctx, 88, 442, 84, 482, '#b5524a', 5);
  line(ctx, 52, 482, 84, 482, '#b5524a', 4);
  line(ctx, 122, 482, 116, 436, '#33304a', 5);
  line(ctx, 104, 434, 128, 434, '#33304a', 5);
  fillRR(ctx, 74, 432, 26, 8, 4, '#5d4030');
  poly(ctx, [[104, 446], [140, 446], [134, 472], [110, 472]], '#a8793f');
  line(ctx, 104, 456, 138, 456, 'rgba(90,60,30,.6)', 3);
  if (alt('bicycle')) {
    flower(ctx, 112, 440, 1, '#ff8fa3', '#ffe98a');
    flower(ctx, 126, 436, 1, '#e4574d', '#fff6e0');
    flower(ctx, 136, 444, 0.9, '#c9a2ff', '#ffe98a');
    leaf(ctx, 118, 446, 0.7, '#3e8e5a', 0.4);
  }
  // Menu board by the door.
  fillRR(ctx, 330, 448, 62, 58, 5, '#4a4458');
  text(ctx, 'TODAY', 361, 464, 13, '#ffe9c8');
  text(ctx, 'jam tart', 361, 484, 12, '#fdf3e3', 'center', 400);
  text(ctx, 'rye loaf', 361, 500, 12, '#fdf3e3', 'center', 400);
}

export function paintTrainPlatform(ctx, alt, t) {
  // Pale morning sky over the station.
  ctx.fillStyle = vGrad(ctx, 0, 400, [[0, '#a8d4ea'], [0.6, '#dff0f2'], [1, '#fdeeda']]);
  ctx.fillRect(0, 0, 604, 400);
  circle(ctx, 556, 58, 30, '#ffe3a3');
  cloud(ctx, 110, 52, 0.95, 'rgba(255,255,255,.92)');
  cloud(ctx, 452, 40, 0.7, 'rgba(255,255,255,.85)');
  bird(ctx, 210, 66, 0.8, '#4a5a73');
  bird(ctx, 258, 48, 0.65, '#4a5a73');

  // Station building, left, with its poster.
  bricks(ctx, 0, 118, 168, 262, '#b8c4c8', 'rgba(255,255,255,.5)');
  poly(ctx, [[-6, 122], [84, 84], [174, 122]], '#5d6e7d');
  fillRR(ctx, 22, 142, 52, 66, 5, '#cfe4ee');
  line(ctx, 48, 142, 48, 208, '#5d6e7d', 5);
  fillRR(ctx, 96, 142, 52, 66, 5, '#ffe9a8');
  line(ctx, 122, 142, 122, 208, '#5d6e7d', 5);
  fillRR(ctx, 44, 152, 80, 92, 5, '#fff6e0');
  if (alt('poster')) {
    // Poster of a mountain.
    poly(ctx, [[52, 216], [84, 168], [116, 216]], '#5d8aa8');
    poly(ctx, [[74, 184], [84, 168], [94, 184], [88, 190], [80, 190]], '#ffffff');
    circle(ctx, 106, 170, 8, '#ffb454');
  } else {
    // Poster of the sea.
    ctx.fillStyle = '#6fc3df';
    ctx.fillRect(52, 190, 64, 26);
    circle(ctx, 104, 172, 10, '#ffb454');
    poly(ctx, [[66, 204], [96, 204], [88, 214], [72, 214]], '#b5524a');
    poly(ctx, [[80, 178], [80, 202], [94, 202]], '#fdf3e3');
  }
  text(ctx, alt('poster') ? 'THE ALPS' : 'THE SEA', 84, 232, 13, '#4a5a73');
  fillRR(ctx, 52, 286, 64, 94, 6, '#4a6e5d');
  circle(ctx, 104, 336, 5, '#ffd166');

  // Canopy over the platform.
  poly(ctx, [[150, 150], [604, 118], [604, 142], [150, 176]], '#7a8a99');
  for (let x = 170; x < 604; x += 54) line(ctx, x, 152 - (x - 150) * 0.07, x, 168 - (x - 150) * 0.07, 'rgba(255,255,255,.5)', 5);
  line(ctx, 586, 140, 586, 380, '#5d6e7d', 8);
  line(ctx, 196, 168, 196, 380, '#5d6e7d', 7);

  // Departure board hanging from the canopy.
  line(ctx, 256, 140, 256, 58, '#5d6e7d', 4);
  line(ctx, 348, 134, 348, 58, '#5d6e7d', 4);
  fillRR(ctx, 216, 54, 172, 60, 8, '#26303e');
  text(ctx, alt('board') ? '9:40  HARBOR' : '8:10  COAST', 302, 76, 21, '#ffd166');
  text(ctx, alt('board') ? 'platform 2' : 'platform 1', 302, 98, 14, '#cfe4ee', 'center', 400);

  // The train, right of the building.
  fillRR(ctx, 252, 196, 352, 158, 16, '#dfe8ee');
  ctx.fillStyle = '#b8c9d4';
  ctx.fillRect(252, 196, 352, 26);
  ctx.fillStyle = alt('train-stripe') ? '#e4574d' : '#2a7d9d';
  ctx.fillRect(252, 306, 352, 24);
  ctx.fillStyle = '#8fa5b3';
  ctx.fillRect(252, 338, 352, 16);
  for (let i = 0; i < 4; i++) {
    const wx = 276 + i * 82;
    fillRR(ctx, wx, 238, 62, 54, 9, '#a8d4ea');
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    poly(ctx, [[wx + 8, 292], [wx + 30, 238], [wx + 44, 238], [wx + 22, 292]], 'rgba(255,255,255,.45)');
  }
  // A passenger appears in the second window.
  if (alt('passenger')) {
    circle(ctx, 408, 262, 15, '#f2c49b');
    ellipse(ctx, 408, 248, 16, 8, '#5d4030');
    fillRR(ctx, 390, 276, 36, 20, 7, '#c96f7b');
    circle(ctx, 403, 261, 2.2, '#26202e');
    circle(ctx, 414, 261, 2.2, '#26202e');
    ctx.strokeStyle = '#8a4a2b';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(408, 267, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  }
  // A reader in the last window, both pictures.
  circle(ctx, 572, 264, 14, '#e8a87c');
  ellipse(ctx, 572, 251, 15, 7, '#33304a');
  fillRR(ctx, 552, 278, 40, 16, 5, '#fdf3e3');
  line(ctx, 572, 278, 572, 294, '#d9c8a8', 3);
  for (const wx of [300, 420, 540]) {
    circle(ctx, wx, 362, 17, '#33304a');
    circle(ctx, wx, 362, 7, '#8fa5b3');
  }
  fillRR(ctx, 560, 196, 44, 158, 14, '#c8d8e2');
  circle(ctx, 592, 286, 6, '#ffd166');

  // Platform surface and tracks in front.
  ctx.fillStyle = '#cbbfa8';
  ctx.fillRect(0, 380, 604, 92);
  ctx.strokeStyle = 'rgba(130,110,85,.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 604; x += 76) { ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x, 472); ctx.stroke(); }
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, 452, 604, 9);
  ctx.fillStyle = '#6b6257';
  ctx.fillRect(0, 472, 604, 48);
  for (let x = 8; x < 604; x += 44) { ctx.fillStyle = '#54483c'; ctx.fillRect(x, 488, 30, 10); }
  line(ctx, 0, 484, 604, 484, '#b8c4c8', 5);
  line(ctx, 0, 506, 604, 506, '#b8c4c8', 5);

  // The traveller and the suitcase that changes colour.
  person(ctx, 216, 452, 1.08, '#7a4a63', '#f2c49b', null);
  if (alt('hat')) {
    ellipse(ctx, 216, 364, 24, 6, '#e4574d');
    fillRR(ctx, 202, 344, 28, 20, 7, '#e4574d');
    circle(ctx, 216, 342, 7, '#fdf3e3');
  } else {
    ellipse(ctx, 216, 366, 26, 6, '#e0a458');
    fillRR(ctx, 200, 346, 32, 20, 6, '#e0a458');
    ctx.fillStyle = '#b5524a';
    ctx.fillRect(200, 358, 32, 7);
  }
  line(ctx, 196, 404, 168, 428, '#7a4a63', 8);
  const caseCol = alt('suitcase') ? '#2a9d8f' : '#b5524a';
  fillRR(ctx, 92, 414, 72, 52, 9, caseCol);
  line(ctx, 112, 414, 112, 466, 'rgba(0,0,0,.25)', 6);
  line(ctx, 144, 414, 144, 466, 'rgba(0,0,0,.25)', 6);
  ctx.strokeStyle = '#5d4030';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(128, 414, 15, Math.PI, Math.PI * 2); ctx.stroke();
  fillRR(ctx, 118, 432, 22, 15, 3, '#ffe9a8');
  star(ctx, 129, 440, 6, '#e4574d');

  // Bench with a book left behind in one picture.
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(262, 428, 118, 9);
  ctx.fillRect(262, 404, 118, 8);
  line(ctx, 274, 437, 274, 466, '#5d4030', 7);
  line(ctx, 368, 437, 368, 466, '#5d4030', 7);
  line(ctx, 274, 412, 274, 428, '#5d4030', 6);
  line(ctx, 368, 412, 368, 428, '#5d4030', 6);
  if (alt('bench-book')) {
    fillRR(ctx, 300, 414, 38, 13, 3, '#8e5bb5');
    ctx.fillStyle = '#fdf3e3';
    ctx.fillRect(304, 417, 30, 4);
    line(ctx, 319, 414, 319, 427, '#6d4396', 3);
  }
  // A second traveller reading the board, and luggage.
  person(ctx, 428, 456, 1.0, '#2e5f73', '#c9853e', '#33304a');
  fillRR(ctx, 452, 424, 34, 38, 7, '#e0a458');
  line(ctx, 469, 424, 469, 412, '#5d4030', 5);

  // Pigeons pecking at the platform edge.
  const pigeon = (x, y, s, flip) => {
    ellipse(ctx, x, y, 17 * s, 11 * s, '#8fa5b3');
    circle(ctx, x + 15 * s * flip, y - 10 * s, 8 * s, '#6d8296');
    poly(ctx, [[x + 22 * s * flip, y - 10 * s], [x + 30 * s * flip, y - 7 * s], [x + 22 * s * flip, y - 5 * s]], '#e0a458');
    ellipse(ctx, x - 3 * s, y - 2 * s, 10 * s, 6 * s, '#a8bcc8', -0.3 * flip);
    poly(ctx, [[x - 16 * s * flip, y - 2 * s], [x - 30 * s * flip, y - 8 * s], [x - 28 * s * flip, y + 4 * s]], '#6d8296');
    line(ctx, x - 4 * s, y + 10 * s, x - 4 * s, y + 17 * s, '#e4574d', 2.6 * s);
    line(ctx, x + 5 * s, y + 10 * s, x + 5 * s, y + 17 * s, '#e4574d', 2.6 * s);
    circle(ctx, x + 17 * s * flip, y - 12 * s, 1.9 * s, '#26202e');
  };
  pigeon(420, 474, 0.95, 1);
  pigeon(488, 482, 0.85, -1);
  if (alt('pigeons')) pigeon(452, 462, 1.0, 1);
  dots(ctx, 398, 492, 130, 10, 17, 2.4, '#e8d9b8');
}
