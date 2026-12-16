// Scene painters, part two: library, mountain camp, aquarium, night market.
// Same contract as paint-scenes-a.js: `alt(id)` is true only on the right
// picture, and each conditional is one named difference from scene-data.js.

import {
  circle, ring, ellipse, line, poly, text, vGrad, cloud, star, flower,
  leaf, person, cat, planks, dots, fillRR, rr, seeded,
} from './draw-helpers.js';

export function paintLibraryNook(ctx, alt, t) {
  // Lamplit walls and a plank floor.
  ctx.fillStyle = vGrad(ctx, 0, 520, [[0, '#4a3358'], [0.6, '#5d4066'], [1, '#3c2a4a']]);
  ctx.fillRect(0, 0, 604, 452);
  dots(ctx, 16, 18, 580, 420, 54, 2.2, 'rgba(255,220,170,.13)');
  planks(ctx, 0, 452, 604, 68, '#6b4632', 'rgba(40,24,14,.55)', 72);
  ellipse(ctx, 302, 486, 230, 26, '#7a3a4e');
  ellipse(ctx, 302, 486, 196, 19, '#96506a');
  dots(ctx, 140, 474, 330, 24, 34, 3, 'rgba(255,220,170,.35)');

  // The great bookshelf across the back wall.
  fillRR(ctx, 196, 52, 308, 330, 8, '#5d4030');
  const bookCols = ['#b5524a', '#e0a458', '#4a7d8c', '#7a9e7e', '#8e5bb5', '#c96f7b', '#5d8aa8', '#d99a55'];
  const rnd = seeded(99);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = 66 + shelf * 80;
    ctx.fillStyle = '#3c2a20';
    ctx.fillRect(208, sy, 284, 62);
    let bx = 214;
    let n = 0;
    while (bx < 478) {
      const bw = 13 + rnd() * 10;
      const bh = 44 + rnd() * 14;
      const isGap = alt('book-gap') && shelf === 1 && bx > 286 && bx < 316;
      if (!isGap) {
        ctx.fillStyle = bookCols[Math.floor(rnd() * bookCols.length)];
        ctx.fillRect(bx, sy + 62 - bh, bw, bh);
        ctx.fillStyle = 'rgba(255,240,210,.75)';
        ctx.fillRect(bx + 2, sy + 62 - bh + 6, bw - 4, 3);
        ctx.fillRect(bx + 2, sy + 62 - bh + 13, bw - 4, 2);
      } else {
        rnd(); // keep the shelf identical apart from the gap
      }
      bx += bw + 2.5;
      n++;
      if (n > 30) break;
    }
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(204, sy + 62, 292, 9);
  }
  // A leaning stack and a small plant on the shelves.
  fillRR(ctx, 430, 100, 52, 12, 3, '#4a7d8c');
  fillRR(ctx, 436, 88, 44, 12, 3, '#b5524a');
  poly(ctx, [[232, 128], [258, 128], [252, 108], [238, 108]], '#c96f4a');
  for (let i = 0; i < 5; i++) leaf(ctx, 245 + (i - 2) * 9, 98 - (i % 2) * 7, 0.7, '#57a773', -1.4 + i * 0.6);

  // The ladder, which slides along the shelf.
  const ladderX = alt('ladder') ? 438 : 404;
  ctx.save();
  ctx.translate(ladderX, 0);
  ctx.rotate(0.1);
  line(ctx, -17, 96, -17, 400, '#a8793f', 8);
  line(ctx, 17, 96, 17, 400, '#a8793f', 8);
  for (let y = 126; y < 396; y += 38) line(ctx, -17, y, 17, y, '#c9853e', 6);
  ctx.restore();
  circle(ctx, ladderX - 26, 404, 9, '#33304a');
  circle(ctx, ladderX + 8, 404, 9, '#33304a');

  // Framed picture, left wall; its subject changes.
  fillRR(ctx, 96, 66, 108, 104, 6, '#a8793f');
  fillRR(ctx, 106, 76, 88, 84, 4, alt('picture') ? '#2e4a7a' : '#f7d9b8');
  if (alt('picture')) {
    circle(ctx, 168, 98, 13, '#ffe9a8');
    star(ctx, 128, 96, 6, '#ffffff');
    star(ctx, 146, 122, 5, '#ffffff');
    poly(ctx, [[106, 160], [140, 118], [168, 146], [184, 126], [194, 160]], '#1d2c4a');
  } else {
    circle(ctx, 132, 100, 14, '#ffb454');
    poly(ctx, [[106, 160], [136, 122], [162, 148], [180, 130], [194, 160]], '#7a9e7e');
    flower(ctx, 126, 146, 0.9, '#ff8fa3', '#ffe98a');
    flower(ctx, 168, 150, 0.9, '#e4574d', '#fff6e0');
  }

  // Window with the moon, right wall.
  fillRR(ctx, 508, 52, 84, 150, 40, '#33304a');
  fillRR(ctx, 516, 60, 68, 134, 34, '#1d2c4a');
  const moonX = alt('moon-window') ? 536 : 556;
  circle(ctx, moonX, 104, 17, '#ffe9a8');
  circle(ctx, moonX + 8, 98, 14, '#1d2c4a');
  star(ctx, 532, 150, 5, '#ffffff');
  star(ctx, 566, 164, 4, '#ffffff');
  star(ctx, 544, 80, 4, '#ffffff');
  line(ctx, 550, 60, 550, 194, '#33304a', 5);
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(190,225,240,.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const rx = 524 + (i * 37) % 56;
    const ry = 76 + ((i * 53 + Math.floor(t * 40)) % 104);
    line(ctx, rx, ry, rx - 3, ry + 12, 'rgba(190,225,240,.5)', 2);
  }

  // Reading lamp; its shade changes colour.
  line(ctx, 96, 452, 96, 300, '#33304a', 7);
  ellipse(ctx, 96, 456, 30, 8, '#33304a');
  const shade = alt('lamp-shade') ? '#4db6a2' : '#ffb454';
  poly(ctx, [[62, 292], [130, 292], [114, 234], [78, 234]], shade);
  circle(ctx, 96, 300, 26, 'rgba(255,214,140,.35)');
  circle(ctx, 96, 296, 9, '#ffe9a8');

  // The armchair and its cushion.
  fillRR(ctx, 128, 316, 138, 118, 26, '#7a3a4e');
  fillRR(ctx, 140, 330, 114, 74, 20, '#96506a');
  fillRR(ctx, 118, 378, 42, 66, 16, '#7a3a4e');
  fillRR(ctx, 234, 378, 42, 66, 16, '#7a3a4e');
  fillRR(ctx, 146, 402, 104, 36, 14, '#a85a74');
  if (alt('cushion')) {
    fillRR(ctx, 162, 356, 68, 56, 12, '#4a7d8c');
    dots(ctx, 172, 366, 50, 38, 17, 3.4, '#ffe9a8');
  } else {
    fillRR(ctx, 162, 356, 68, 56, 12, '#e0a458');
    ctx.strokeStyle = '#b5524a';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(166, 368 + i * 16); ctx.lineTo(226, 368 + i * 16); ctx.stroke(); }
  }
  line(ctx, 150, 444, 146, 464, '#5d4030', 8);
  line(ctx, 246, 444, 250, 464, '#5d4030', 8);
  // An open book resting on the chair arm.
  fillRR(ctx, 226, 372, 52, 16, 4, '#fdf3e3');
  line(ctx, 252, 372, 252, 388, '#d9c8a8', 3);

  // Side table with the teacup.
  ellipse(ctx, 430, 446, 52, 11, '#5d4030');
  line(ctx, 430, 446, 430, 486, '#5d4030', 9);
  ellipse(ctx, 430, 490, 30, 7, '#5d4030');
  ellipse(ctx, 430, 440, 30, 7, '#d9c8a8');
  fillRR(ctx, 412, 416, 36, 24, 7, '#fdf3e3');
  ctx.strokeStyle = '#fdf3e3';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(452, 428, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ellipse(ctx, 430, 418, 17, 5, '#b5524a');
  if (!alt('teacup')) {
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.lineWidth = 3;
    for (const sx of [420, 434]) {
      ctx.beginPath();
      ctx.moveTo(sx, 408);
      ctx.quadraticCurveTo(sx + Math.sin(t * 3 + sx) * 5, 394, sx, 380);
      ctx.stroke();
    }
  }
  fillRR(ctx, 380, 430, 40, 12, 3, '#4a7d8c');
  fillRR(ctx, 386, 420, 32, 11, 3, '#c96f7b');

  // The globe on its stand; it turns to another continent.
  line(ctx, 502, 452, 502, 392, '#5d4030', 9);
  ellipse(ctx, 502, 456, 34, 8, '#5d4030');
  ctx.strokeStyle = '#a8793f';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(502, 316, 58, Math.PI * 0.55, Math.PI * 1.75); ctx.stroke();
  circle(ctx, 502, 316, 50, '#6fc3df');
  ctx.save();
  ctx.beginPath(); ctx.arc(502, 316, 50, 0, Math.PI * 2); ctx.clip();
  if (alt('globe')) {
    ellipse(ctx, 486, 296, 26, 18, '#7ed491', -0.4);
    ellipse(ctx, 522, 338, 20, 26, '#e0c458', 0.3);
    ellipse(ctx, 472, 340, 14, 10, '#57a773');
  } else {
    ellipse(ctx, 520, 292, 24, 16, '#7ed491', 0.4);
    ellipse(ctx, 484, 332, 18, 24, '#e0c458', -0.3);
    ellipse(ctx, 530, 330, 12, 9, '#57a773');
  }
  ctx.strokeStyle = 'rgba(255,255,255,.4)';
  ctx.lineWidth = 2;
  for (const gy of [292, 316, 340]) { ctx.beginPath(); ctx.moveTo(452, gy); ctx.lineTo(552, gy); ctx.stroke(); }
  ctx.restore();
  ring(ctx, 502, 316, 50, 'rgba(60,42,32,.35)', 3);

  // The sleeping cat on the rug — present in one picture only.
  if (!alt('sleeping-cat')) {
    ellipse(ctx, 330, 472, 44, 17, '#e0a458');
    circle(ctx, 366, 462, 16, '#e0a458');
    poly(ctx, [[356, 452], [360, 438], [368, 450]], '#c9853e');
    poly(ctx, [[370, 450], [378, 438], [380, 452]], '#c9853e');
    ctx.strokeStyle = '#c9853e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(290, 474);
    ctx.quadraticCurveTo(262, 462, 276, 442);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122,74,46,.6)';
    ctx.lineWidth = 4;
    for (const sx of [312, 330, 348]) { ctx.beginPath(); ctx.moveTo(sx, 458); ctx.lineTo(sx, 484); ctx.stroke(); }
    ctx.strokeStyle = '#5d4030';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(362, 462, 5, 0.2, Math.PI - 0.6); ctx.stroke();
    text(ctx, 'z', 392, 436 + Math.sin(t * 2) * 3, 17, 'rgba(255,233,200,.85)');
    text(ctx, 'z', 404, 420 + Math.sin(t * 2 + 1) * 3, 13, 'rgba(255,233,200,.6)');
  }
}

export function paintMountainCamp(ctx, alt, t) {
  // Night sky, moon and a field of stars.
  ctx.fillStyle = vGrad(ctx, 0, 520, [[0, '#141c3a'], [0.55, '#2c3a63'], [1, '#3c4a73']]);
  ctx.fillRect(0, 0, 604, 520);
  const rnd = seeded(1234);
  for (let i = 0; i < 110; i++) {
    const sx = rnd() * 604;
    const sy = rnd() * 300;
    circle(ctx, sx, sy, 0.8 + rnd() * 1.8, `rgba(255,255,255,${0.4 + rnd() * 0.6})`);
  }
  circle(ctx, 88, 78, 34, '#f7ead0');
  circle(ctx, 76, 68, 7, 'rgba(200,180,150,.6)');
  circle(ctx, 98, 90, 5, 'rgba(200,180,150,.6)');
  circle(ctx, 88, 78, 52, 'rgba(247,234,208,.14)');
  if (alt('shooting-star')) {
    const grad = ctx.createLinearGradient(420, 118, 506, 66);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, '#ffffff');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(420, 118); ctx.lineTo(506, 66); ctx.stroke();
    star(ctx, 508, 64, 9, '#ffffff');
  }
  // Peaks with snow, then the pine ridge.
  poly(ctx, [[-20, 330], [120, 150], [260, 330]], '#3a4a73');
  poly(ctx, [[92, 190], [120, 150], [150, 192], [134, 202], [120, 192], [106, 202]], '#eef4fb');
  poly(ctx, [[330, 330], [486, 138], [624, 330]], '#33436b');
  poly(ctx, [[456, 180], [486, 138], [518, 182], [500, 192], [486, 182], [472, 192]], '#eef4fb');
  poly(ctx, [[150, 340], [302, 196], [454, 340]], '#2c3a63');
  poly(ctx, [[274, 232], [302, 196], [332, 234], [316, 244], [302, 234], [288, 244]], '#eef4fb');

  const pine = (x, y, s, col) => {
    ctx.fillStyle = '#5d4030';
    ctx.fillRect(x - 4 * s, y - 18 * s, 8 * s, 20 * s);
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * s;
      const ty = y - 16 * s - i * 30 * s;
      poly(ctx, [[x - w, ty], [x + w, ty], [x, ty - 44 * s]], col);
    }
  };
  pine(40, 392, 1.15, '#1f4a3a');
  pine(96, 372, 0.9, '#27604a');
  pine(520, 386, 1.0, '#1f4a3a');
  pine(574, 402, 1.25, '#27604a');
  // The pine that grows taller in the right picture.
  pine(532, 404, alt('pine') ? 1.55 : 1.05, '#2c7052');

  // The owl in the left pine.
  if (alt('owl')) {
    ellipse(ctx, 96, 266, 17, 21, '#a8793f');
    circle(ctx, 89, 258, 8, '#f7ead0');
    circle(ctx, 103, 258, 8, '#f7ead0');
    circle(ctx, 89, 258, 3.4, '#26202e');
    circle(ctx, 103, 258, 3.4, '#26202e');
    poly(ctx, [[92, 266], [100, 266], [96, 273]], '#e0a458');
    poly(ctx, [[82, 248], [88, 236], [92, 248]], '#8a6238');
    poly(ctx, [[100, 248], [106, 236], [110, 248]], '#8a6238');
    ellipse(ctx, 96, 280, 10, 8, '#c9a86a');
  }

  // Meadow and the lake at the left.
  ctx.fillStyle = vGrad(ctx, 380, 520, [[0, '#2c5a44'], [1, '#1d4030']]);
  ctx.fillRect(0, 380, 604, 140);
  ellipse(ctx, 118, 430, 128, 40, '#2e5f73');
  ellipse(ctx, 118, 426, 116, 34, '#3a7591');
  const rnd2 = seeded(55);
  for (let i = 0; i < 26; i++) {
    const wx = 30 + rnd2() * 180;
    const wy = 404 + rnd2() * 44;
    line(ctx, wx, wy, wx + 12 + rnd2() * 18, wy, 'rgba(220,240,255,.35)', 2.2);
  }
  circle(ctx, 70, 414, 12, 'rgba(247,234,208,.5)');
  if (alt('lake-boat')) {
    poly(ctx, [[76, 408], [160, 408], [146, 428], [90, 428]], '#b5524a');
    ctx.fillStyle = '#96504a';
    ctx.fillRect(76, 402, 84, 8);
    line(ctx, 118, 402, 118, 366, '#5d4030', 4);
    poly(ctx, [[122, 368], [122, 400], [148, 400]], '#fdf3e3');
    ellipse(ctx, 118, 438, 52, 6, 'rgba(220,240,255,.3)');
  }
  // Grass tufts and tiny night flowers.
  const rnd3 = seeded(31);
  for (let i = 0; i < 40; i++) {
    const gx = rnd3() * 604;
    const gy = 420 + rnd3() * 92;
    line(ctx, gx, gy, gx - 3, gy - 9, '#3e8e5a', 2.2);
    line(ctx, gx + 4, gy, gx + 7, gy - 8, '#57a773', 2.2);
  }
  flower(ctx, 404, 492, 0.7, '#c9a2ff', '#ffe98a');
  flower(ctx, 96, 496, 0.7, '#ff8fa3', '#fff6e0');
  flower(ctx, 556, 478, 0.7, '#fdf3e3', '#ffb454');

  // The tent, centre.
  poly(ctx, [[196, 420], [300, 262], [404, 420]], '#e07840');
  poly(ctx, [[300, 262], [404, 420], [340, 420]], '#c95f2e');
  poly(ctx, [[262, 420], [300, 330], [338, 420]], '#8a4a2b');
  poly(ctx, [[276, 420], [300, 352], [324, 420]], alt('tent-window') ? '#ffe98a' : '#5d3a20');
  if (alt('tent-window')) circle(ctx, 300, 398, 30, 'rgba(255,233,138,.30)');
  line(ctx, 300, 262, 300, 226, '#5d4030', 4);
  poly(ctx, [[300, 226], [300, 248], [334, 237]], alt('tent-flag') ? '#2a9d8f' : '#e4574d');
  line(ctx, 196, 420, 158, 452, 'rgba(253,243,227,.7)', 2.4);
  line(ctx, 404, 420, 442, 452, 'rgba(253,243,227,.7)', 2.4);
  circle(ctx, 158, 452, 4, '#8fa5b3');
  circle(ctx, 442, 452, 4, '#8fa5b3');
  // String of small lights from the tent to a pole.
  line(ctx, 470, 452, 470, 356, '#5d4030', 6);
  ctx.strokeStyle = 'rgba(253,243,227,.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(356, 316); ctx.quadraticCurveTo(414, 366, 470, 358); ctx.stroke();
  const bulbCols = ['#ffb454', '#ff8fa3', '#7ed491', '#6fc3df', '#ffd166'];
  for (let i = 0; i < 5; i++) {
    const u = 0.12 + i * 0.19;
    const bx = (1 - u) * (1 - u) * 356 + 2 * (1 - u) * u * 414 + u * u * 470;
    const by = (1 - u) * (1 - u) * 316 + 2 * (1 - u) * u * 366 + u * u * 358;
    circle(ctx, bx, by + 7, 6, bulbCols[i]);
    circle(ctx, bx, by + 7, 12, 'rgba(255,214,140,.18)');
  }

  // Campfire with logs; one more log in the right picture.
  ellipse(ctx, 302, 470, 74, 18, 'rgba(255,150,70,.22)');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI;
    ellipse(ctx, 302 + Math.cos(a) * 46, 464 - Math.sin(a) * 8, 11, 8, '#6b6257');
  }
  const log = (x, y, a) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    fillRR(ctx, -30, -7, 60, 14, 7, '#7a4a2e');
    circle(ctx, -30, 0, 7, '#c9a86a');
    ctx.restore();
  };
  log(286, 458, 0.35);
  log(318, 458, -0.35);
  if (alt('campfire')) log(302, 448, 0.05);
  const flick = Math.sin(t * 11) * 3 + Math.sin(t * 23) * 2;
  poly(ctx, [[278, 456], [302, 398 + flick], [326, 456]], '#e4572e');
  poly(ctx, [[288, 456], [302, 416 + flick], [316, 456]], '#ffb454');
  poly(ctx, [[295, 456], [302, 432 + flick * 0.6], [309, 456]], '#ffe98a');
  const rnd4 = seeded(77);
  for (let i = 0; i < 12; i++) {
    const ex = 282 + rnd4() * 42;
    const ey = 448 - ((rnd4() * 70 + t * 26) % 78);
    circle(ctx, ex, ey, 2.2, 'rgba(255,190,90,.85)');
  }
  // Log seats, mugs and the backpack.
  fillRR(ctx, 196, 462, 76, 18, 9, '#7a4a2e');
  circle(ctx, 196, 471, 9, '#c9a86a');
  fillRR(ctx, 340, 462, 76, 18, 9, '#7a4a2e');
  circle(ctx, 416, 471, 9, '#c9a86a');
  const mug = (x, y, col) => {
    fillRR(ctx, x - 10, y - 14, 20, 16, 4, col);
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + 13, y - 6, 6, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ellipse(ctx, x, y - 14, 10, 3.4, '#5d3a20');
  };
  mug(196, 462, '#e4574d');
  if (alt('mug')) mug(226, 462, '#2a9d8f');
  mug(392, 462, '#6fc3df');
  const packCol = alt('backpack') ? '#8e5bb5' : '#2a7d5d';
  fillRR(ctx, 426, 420, 52, 62, 16, packCol);
  fillRR(ctx, 438, 444, 28, 30, 9, 'rgba(0,0,0,.22)');
  fillRR(ctx, 434, 406, 36, 20, 9, packCol);
  line(ctx, 434, 452, 470, 452, 'rgba(255,255,255,.5)', 4);
  circle(ctx, 452, 436, 6, '#ffd166');
  // A guitar leaning on the log seat.
  ctx.save();
  ctx.translate(492, 448);
  ctx.rotate(0.5);
  ellipse(ctx, 0, 18, 22, 18, '#c9853e');
  ellipse(ctx, 0, -2, 16, 14, '#d99a55');
  circle(ctx, 0, 6, 8, '#5d3a20');
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(-4, -52, 8, 44);
  ctx.restore();
}

export function paintAquariumHall(ctx, alt, t) {
  // Deep blue tank water with light rays from the surface.
  ctx.fillStyle = vGrad(ctx, 0, 520, [[0, '#2a7d9d'], [0.5, '#1d5f7d'], [1, '#14455e']]);
  ctx.fillRect(0, 0, 604, 520);
  for (let i = 0; i < 5; i++) {
    const rx = 60 + i * 124 + Math.sin(t * 0.7 + i) * 8;
    poly(ctx, [[rx, 0], [rx + 42, 0], [rx + 96, 420], [rx + 30, 420]], 'rgba(190,240,255,.10)');
  }
  // Sandy floor.
  ctx.fillStyle = vGrad(ctx, 448, 520, [[0, '#e8d9a8'], [1, '#cbb27e']]);
  ctx.beginPath();
  ctx.moveTo(0, 466);
  ctx.quadraticCurveTo(160, 444, 320, 462);
  ctx.quadraticCurveTo(470, 478, 604, 458);
  ctx.lineTo(604, 520);
  ctx.lineTo(0, 520);
  ctx.closePath();
  ctx.fill();
  dots(ctx, 20, 472, 570, 42, 30, 2.4, 'rgba(150,120,70,.5)');
  // Rocks and shells.
  ellipse(ctx, 150, 466, 62, 22, '#5d7d8c');
  ellipse(ctx, 420, 472, 76, 24, '#52707f');
  ellipse(ctx, 330, 482, 44, 15, '#688a99');
  for (const [sx, sy, sc] of [[96, 494, '#ffcfd8'], [238, 500, '#ffe9c8'], [540, 496, '#ffcfd8']]) {
    ctx.fillStyle = sc;
    ctx.beginPath(); ctx.arc(sx, sy, 11, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(180,120,110,.7)';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + i * 5, sy - 10); ctx.stroke(); }
  }

  const fish = (x, y, s, body, fin, flip = 1, stripes = null) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip, 1);
    poly(ctx, [[-22 * s, 0], [-40 * s, -15 * s], [-40 * s, 15 * s]], fin);
    ellipse(ctx, 0, 0, 27 * s, 16 * s, body);
    if (stripes) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 27 * s, 16 * s, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = stripes;
      for (const off of [-12, 2, 15]) ctx.fillRect(off * s - 4 * s, -17 * s, 8 * s, 34 * s);
      ctx.restore();
    }
    poly(ctx, [[-4 * s, -14 * s], [8 * s, -24 * s], [14 * s, -12 * s]], fin);
    ellipse(ctx, 2 * s, 4 * s, 11 * s, 6 * s, fin, 0.5);
    circle(ctx, 16 * s, -4 * s, 3.6 * s, '#ffffff');
    circle(ctx, 17 * s, -4 * s, 2 * s, '#16222e');
    ctx.restore();
  };
  const sway = Math.sin(t * 1.6) * 6;
  fish(120 + sway, 262, 0.95, '#ffb454', '#e07840');
  fish(210 - sway, 316, 0.8, '#ff8fa3', '#e4577d', -1);
  fish(520 + sway * 0.7, 262, 0.9, '#c9a2ff', '#8e5bb5', -1);
  fish(96, 372, 0.7, '#7ed491', '#3e8e5a');
  fish(548, 368, 0.75, '#6fc3df', '#2a7d9d', -1);
  // A little school crossing the middle.
  for (let i = 0; i < 5; i++) {
    fish(238 + i * 34 + sway, 176 + (i % 2) * 22, 0.42, '#d9f2ff', '#8fd0dd');
  }
  // The clownfish by its anemone; its stripes change.
  ellipse(ctx, 420, 252, 40, 15, '#7a5aa8');
  for (let i = 0; i < 9; i++) {
    const ax = 388 + i * 8;
    ctx.strokeStyle = '#c9a2ff';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, 250);
    ctx.quadraticCurveTo(ax + Math.sin(t * 2 + i) * 5, 232, ax + Math.sin(t * 2 + i + 1) * 8, 220);
    ctx.stroke();
    circle(ctx, ax + Math.sin(t * 2 + i + 1) * 8, 218, 4, '#ffcfd8');
  }
  fish(420, 210, 1.0, '#ff8c42', '#e06a1e', 1, alt('clownfish') ? '#26303e' : '#ffffff');

  // The turtle, present in one picture only.
  if (!alt('turtle')) {
    const tx = 170 + Math.sin(t * 0.8) * 8;
    const ty = 150 + Math.cos(t * 1.1) * 5;
    ellipse(ctx, tx - 34, ty + 22, 20, 9, '#57a773', 0.6);
    ellipse(ctx, tx + 36, ty + 22, 20, 9, '#57a773', -0.6);
    ellipse(ctx, tx - 40, ty - 16, 18, 8, '#57a773', -0.5);
    ellipse(ctx, tx, ty, 52, 34, '#3e8e5a');
    ellipse(ctx, tx, ty - 4, 42, 26, '#57a773');
    ctx.strokeStyle = 'rgba(20,70,40,.55)';
    ctx.lineWidth = 3;
    for (const off of [-26, 0, 26]) { ctx.beginPath(); ctx.arc(tx + off, ty - 4, 15, 0, Math.PI * 2); ctx.stroke(); }
    circle(ctx, tx + 60, ty - 8, 15, '#7ed491');
    circle(ctx, tx + 66, ty - 12, 3, '#16222e');
    ctx.strokeStyle = '#2f7d4f';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(tx + 64, ty - 2, 6, 0.2, Math.PI * 0.8); ctx.stroke();
  }
  // A shark shadow overhead in the right picture.
  if (alt('shark')) {
    ctx.save();
    ctx.translate(500, 96);
    ctx.globalAlpha = 0.55;
    ellipse(ctx, 0, 0, 74, 20, '#0e2c3e');
    poly(ctx, [[-66, 0], [-104, -26], [-100, 4], [-104, 28]], '#0e2c3e');
    poly(ctx, [[-6, -16], [16, -44], [30, -14]], '#0e2c3e');
    poly(ctx, [[16, 14], [36, 38], [44, 12]], '#0e2c3e');
    ctx.restore();
  }
  // The seahorse that drifts in.
  if (alt('seahorse')) {
    const hx = 356;
    const hy = 338 + Math.sin(t * 1.8) * 5;
    ctx.strokeStyle = '#ffb454';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx, hy - 34);
    ctx.quadraticCurveTo(hx + 22, hy - 6, hx + 4, hy + 20);
    ctx.quadraticCurveTo(hx - 12, hy + 42, hx + 8, hy + 48);
    ctx.stroke();
    circle(ctx, hx + 2, hy - 38, 12, '#ffb454');
    poly(ctx, [[hx + 10, hy - 42], [hx + 30, hy - 36], [hx + 10, hy - 30]], '#e07840');
    circle(ctx, hx + 4, hy - 42, 2.8, '#16222e');
    poly(ctx, [[hx - 8, hy - 52], [hx - 2, hy - 64], [hx + 4, hy - 52]], '#e07840');
    ellipse(ctx, hx - 14, hy - 8, 13, 7, 'rgba(255,214,140,.8)', -0.6);
    ctx.strokeStyle = 'rgba(190,110,40,.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(hx - 4, hy - 22 + i * 15); ctx.lineTo(hx + 12, hy - 20 + i * 15); ctx.stroke(); }
  }
  // Bubble column in the right picture; a few stray bubbles in both.
  const bubble = (x, y, r) => {
    ring(ctx, x, y, r, 'rgba(220,245,255,.8)', 2);
    circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,.85)');
  };
  bubble(150, 330 - (t * 22 % 60), 6);
  bubble(462, 330 - (t * 17 % 70), 5);
  if (alt('bubbles')) {
    for (let i = 0; i < 7; i++) {
      bubble(306 + Math.sin(i * 2.1) * 13, 196 - i * 24 - (t * 14 % 24), 5 + (i % 3) * 2.4);
    }
  }
  // Kelp forest, left; it grows taller in the right picture.
  const kelpH = alt('kelp') ? 300 : 208;
  for (let i = 0; i < 4; i++) {
    const kx = 34 + i * 22;
    const kh = kelpH - i * 26;
    ctx.strokeStyle = i % 2 ? '#2f9d6e' : '#3eb57e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx, 478);
    ctx.quadraticCurveTo(kx + Math.sin(t * 1.4 + i) * 16, 478 - kh * 0.55, kx + Math.sin(t * 1.4 + i + 1) * 12, 478 - kh);
    ctx.stroke();
    for (let j = 1; j < 5; j++) {
      leaf(ctx, kx + (j % 2 ? 13 : -13), 478 - (kh / 5) * j, 0.8, '#57c98a', j % 2 ? 0.3 : 2.8);
    }
  }
  // Coral garden, centre; its colour changes.
  const coralCol = alt('coral') ? '#c96fd8' : '#ff7d6b';
  const coralDark = alt('coral') ? '#a04bb5' : '#e4574d';
  ctx.strokeStyle = coralCol;
  ctx.lineCap = 'round';
  const branch = (x, y, len, ang, w, depth) => {
    if (depth === 0 || len < 8) { circle(ctx, x, y, w * 0.75, coralDark); return; }
    const nx = x + Math.cos(ang) * len;
    const ny = y + Math.sin(ang) * len;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
    branch(nx, ny, len * 0.72, ang - 0.45, w * 0.72, depth - 1);
    branch(nx, ny, len * 0.72, ang + 0.4, w * 0.72, depth - 1);
  };
  branch(250, 486, 40, -Math.PI / 2, 13, 4);
  branch(206, 490, 30, -Math.PI / 2 - 0.3, 10, 3);
  branch(296, 490, 30, -Math.PI / 2 + 0.3, 10, 3);
  // Tube sponges and a clam.
  for (const [sx, sh] of [[352, 52], [374, 38], [332, 34]]) {
    fillRR(ctx, sx - 10, 492 - sh, 20, sh, 9, '#ffd166');
    ellipse(ctx, sx, 492 - sh, 10, 5, '#e0a458');
  }
  ellipse(ctx, 150, 492, 30, 13, '#c9a2ff');
  ellipse(ctx, 150, 486, 30, 12, '#e3ccff');
  circle(ctx, 150, 484, 8, '#ffffff');
  // Starfish on the sand; a second one climbs the glass.
  const starfish = (x, y, s, col) => {
    star(ctx, x, y, 20 * s, col, -Math.PI / 2);
    dots(ctx, x - 10 * s, y - 10 * s, 20 * s, 20 * s, 9 * s, 1.8 * s, 'rgba(255,255,255,.7)');
  };
  starfish(66, 492, 0.9, '#ffb454');
  if (alt('starfish')) starfish(112, 468, 1.05, '#ff8fa3');
  // Treasure chest, right; it opens in the right picture.
  fillRR(ctx, 424, 442, 96, 52, 8, '#7a4a2e');
  ctx.fillStyle = '#5d3a20';
  ctx.fillRect(424, 464, 96, 7);
  for (const bx of [442, 492]) { ctx.fillStyle = '#a8793f'; ctx.fillRect(bx, 442, 10, 52); }
  if (alt('chest')) {
    ctx.save();
    ctx.translate(424, 442);
    ctx.rotate(-0.62);
    fillRR(ctx, 0, -34, 96, 36, 14, '#8a5a3a');
    ctx.restore();
    for (let i = 0; i < 12; i++) circle(ctx, 440 + (i * 29) % 66, 436 - (i * 13) % 16, 8, '#ffd166');
    circle(ctx, 472, 424, 9, '#ffe98a');
    star(ctx, 458, 414, 8, '#fff3c8');
    star(ctx, 492, 406, 6, '#fff3c8');
  } else {
    ctx.fillStyle = '#8a5a3a';
    ctx.beginPath(); ctx.arc(472, 442, 48, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(424, 430, 96, 14);
  }
  fillRR(ctx, 460, 452, 24, 28, 5, '#ffd166');
  circle(ctx, 472, 464, 5, '#7a4a2e');
  // The little brass sign on the sand.
  fillRR(ctx, 240, 470, 124, 32, 6, '#26303e');
  text(ctx, alt('sign') ? 'MIND THE GLASS' : 'DEEP BLUE HALL', 302, 487, 12.5, '#ffd166');
  line(ctx, 272, 502, 272, 516, '#26303e', 5);
  line(ctx, 332, 502, 332, 516, '#26303e', 5);
  // Glass reflections.
  poly(ctx, [[40, 0], [120, 0], [40, 300], [0, 300], [0, 60]], 'rgba(255,255,255,.06)');
}

export function paintNightMarket(ctx, alt, t) {
  // Indigo night over the market lane.
  ctx.fillStyle = vGrad(ctx, 0, 520, [[0, '#1c1a3e'], [0.55, '#33255c'], [1, '#4a2c5c']]);
  ctx.fillRect(0, 0, 604, 520);
  const rnd = seeded(2024);
  for (let i = 0; i < 70; i++) circle(ctx, rnd() * 604, rnd() * 210, 0.8 + rnd() * 1.6, `rgba(255,255,255,${0.35 + rnd() * 0.6})`);
  // Moon, top right; a crater shadow appears in one picture.
  circle(ctx, 540, 70, 32, '#f7ead0');
  circle(ctx, 540, 70, 48, 'rgba(247,234,208,.13)');
  circle(ctx, 528, 60, 6, 'rgba(200,180,150,.65)');
  if (alt('moon-market')) {
    circle(ctx, 552, 82, 11, 'rgba(190,168,138,.8)');
    circle(ctx, 546, 54, 5, 'rgba(190,168,138,.8)');
  }
  // Rooftop silhouettes.
  poly(ctx, [[0, 210], [0, 150], [70, 118], [140, 150], [140, 210]], '#241d47');
  poly(ctx, [[430, 200], [430, 140], [510, 106], [590, 140], [604, 152], [604, 200]], '#241d47');
  for (const [wx, wy] of [[34, 168], [86, 160], [472, 156], [536, 148]]) {
    fillRR(ctx, wx, wy, 18, 24, 3, '#ffd98a');
    line(ctx, wx + 9, wy, wx + 9, wy + 24, '#241d47', 3);
  }

  // Two swags of string lights; one bulb goes out.
  const swag = (x0, y0, x1, y1, sag, count, outIndex) => {
    ctx.strokeStyle = 'rgba(20,16,40,.9)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    ctx.stroke();
    const cols = ['#ffd166', '#ff8fa3', '#7ed491', '#6fc3df', '#ffb454'];
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
      const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (Math.max(y0, y1) + sag) + u * u * y1;
      const isOut = alt('string-light') && i === outIndex;
      line(ctx, bx, by, bx, by + 9, 'rgba(20,16,40,.9)', 2.4);
      circle(ctx, bx, by + 16, 7, isOut ? '#4a4460' : cols[i % cols.length]);
      if (!isOut) circle(ctx, bx, by + 16, 14, 'rgba(255,214,140,.16)');
    }
  };
  swag(6, 44, 604, 36, 74, 11, 5);
  swag(6, 128, 604, 120, 56, 9, -1);
  // Paper stars hanging among the lights; one changes colour.
  const paperStar = (x, y, s, col) => {
    line(ctx, x, y - 34 * s, x, y - 12 * s, 'rgba(20,16,40,.8)', 2);
    star(ctx, x, y, 19 * s, col);
    star(ctx, x, y, 11 * s, 'rgba(255,255,255,.45)');
    circle(ctx, x, y, 4 * s, '#fff3c8');
  };
  paperStar(210, 108, 1, alt('paper-star') ? '#4db6a2' : '#ff8fa3');
  paperStar(96, 84, 0.8, '#ffd166');
  paperStar(404, 92, 0.85, '#c9a2ff');
  paperStar(500, 150, 0.7, '#ffb454');

  // Lane floor with warm pools of light.
  ctx.fillStyle = vGrad(ctx, 428, 520, [[0, '#3c2a52'], [1, '#2a1e40']]);
  ctx.fillRect(0, 428, 604, 92);
  for (const lx of [130, 302, 474]) ellipse(ctx, lx, 472, 108, 24, 'rgba(255,190,110,.14)');
  ctx.strokeStyle = 'rgba(255,220,180,.16)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 604; x += 76) { ctx.beginPath(); ctx.moveTo(x, 428); ctx.lineTo(x - 18, 520); ctx.stroke(); }

  // A market stall: striped canopy, counter, goods.
  const stall = (x, canopyA, canopyB, sign, signCol) => {
    line(ctx, x + 8, 428, x + 8, 252, '#5d4030', 8);
    line(ctx, x + 172, 428, x + 172, 252, '#5d4030', 8);
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[x - 6 + i * 32, 252], [x + 26 + i * 32, 252], [x + 34 + i * 32, 214], [x + 2 + i * 32, 214]],
        i % 2 ? canopyB : canopyA);
      ellipse(ctx, x + 10 + i * 32, 252, 16, 7, i % 2 ? canopyB : canopyA);
    }
    fillRR(ctx, x + 22, 262, 136, 34, 7, '#fff6e0');
    text(ctx, sign, x + 90, 280, 18, signCol);
    ctx.fillStyle = '#7a4a2e';
    ctx.fillRect(x, 372, 180, 14);
    ctx.fillStyle = '#5d3a20';
    ctx.fillRect(x + 6, 386, 168, 44);
    for (let i = 0; i < 5; i++) line(ctx, x + 24 + i * 34, 390, x + 24 + i * 34, 426, 'rgba(255,220,180,.18)', 4);
    circle(ctx, x + 24, 316, 16, 'rgba(255,214,140,.28)');
    circle(ctx, x + 156, 316, 16, 'rgba(255,214,140,.28)');
    circle(ctx, x + 24, 316, 7, '#ffd166');
    circle(ctx, x + 156, 316, 7, '#ffd166');
  };
  // Noodle stall, left; its sign changes.
  stall(20, '#e4574d', '#fdf3e3', alt('noodle-sign') ? 'DUMPLINGS' : 'NOODLES', '#b5524a');
  // Steaming bowls on its counter.
  for (const bx of [64, 116, 164]) {
    poly(ctx, [[bx - 20, 356], [bx + 20, 356], [bx + 13, 374], [bx - 13, 374]], '#fdf3e3');
    ellipse(ctx, bx, 356, 20, 6, '#e0a458');
    line(ctx, bx + 6, 352, bx + 22, 332, '#8a6238', 3.4);
    line(ctx, bx + 12, 354, bx + 28, 336, '#8a6238', 3.4);
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(bx - 6, 344);
    ctx.quadraticCurveTo(bx - 6 + Math.sin(t * 3 + bx) * 4, 332, bx - 6, 320);
    ctx.stroke();
  }
  // Skewers stall, centre; one skewer is eaten.
  stall(212, '#2a9d8f', '#fdf3e3', 'SKEWERS', '#1d6e63');
  fillRR(ctx, 232, 344, 140, 30, 8, '#33304a');
  ellipse(ctx, 302, 352, 62, 10, 'rgba(255,120,60,.55)');
  const skewerCols = ['#e4574d', '#ffb454', '#7ed491', '#ff8fa3'];
  for (let i = 0; i < 5; i++) {
    if (alt('skewers') && i === 2) continue;
    const sx = 252 + i * 26;
    line(ctx, sx, 368, sx + 8, 316, '#d9c8a8', 3.4);
    for (let j = 0; j < 3; j++) {
      circle(ctx, sx + 3 + j * 2.6, 350 - j * 13, 8.5, skewerCols[(i + j) % 4]);
    }
  }
  // The price board leaning between the stalls, drawn over both.
  fillRR(ctx, 166, 304, 60, 52, 6, '#26303e');
  ctx.strokeStyle = 'rgba(255,214,150,.5)';
  ctx.lineWidth = 2;
  rr(ctx, 166, 304, 60, 52, 6);
  ctx.stroke();
  text(ctx, alt('price-board') ? '2 for 9' : '2 for 7', 196, 328, 16, '#ffd166');
  text(ctx, 'tonight', 196, 346, 11, '#cfe4ee', 'center', 400);
  // Fruit stall, right, under its umbrella.
  stall(404, '#8e5bb5', '#fdf3e3', 'FRUIT', '#6d4396');
  const fruitPile = (x, y, col, hi) => {
    for (const [ox, oy] of [[-26, 0], [0, 0], [26, 0], [-13, -16], [13, -16], [0, -30]]) {
      circle(ctx, x + ox, y + oy, 14, col);
      circle(ctx, x + ox - 4, y + oy - 5, 4, hi);
    }
  };
  fruitPile(452, 356, '#ffb454', 'rgba(255,255,255,.5)');
  fruitPile(532, 356, '#e4574d', 'rgba(255,255,255,.45)');
  // An orange that rolled off the pile, on the lane.
  if (alt('fruit-pile')) {
    circle(ctx, 404, 462, 15, '#ffb454');
    circle(ctx, 399, 457, 4.4, 'rgba(255,255,255,.55)');
    leaf(ctx, 410, 446, 0.6, '#57a773', -0.5);
    ellipse(ctx, 404, 480, 20, 5, 'rgba(0,0,0,.3)');
  }
  // The big umbrella over the fruit stall changes colour.
  const umbCol = alt('umbrella') ? '#e4574d' : '#2a9d8f';
  line(ctx, 452, 428, 452, 300, '#5d4030', 6);
  ctx.fillStyle = umbCol;
  ctx.beginPath();
  ctx.arc(452, 306, 78, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    ellipse(ctx, 452 + Math.cos(a) * 66, 306 + Math.sin(a) * 10, 15, 8, umbCol);
    line(ctx, 452, 296, 452 + Math.cos(a) * 76, 306 + Math.sin(a) * 22, 'rgba(255,255,255,.4)', 3);
  }
  circle(ctx, 452, 224, 6, '#ffd166');

  // Balloon seller's bunch at the right edge; one balloon escapes.
  line(ctx, 512, 330, 500, 238, 'rgba(253,243,227,.7)', 2);
  line(ctx, 512, 330, 528, 226, 'rgba(253,243,227,.7)', 2);
  line(ctx, 512, 330, 548, 252, 'rgba(253,243,227,.7)', 2);
  const balloon = (x, y, col) => {
    ellipse(ctx, x, y, 21, 26, col);
    poly(ctx, [[x - 5, y + 26], [x + 5, y + 26], [x, y + 34]], col);
    ellipse(ctx, x - 7, y - 9, 6, 10, 'rgba(255,255,255,.5)', -0.4);
  };
  balloon(500, 212, '#e4574d');
  balloon(532, 198, '#6fc3df');
  if (!alt('balloons')) balloon(554, 226, '#ffd166');
  person(ctx, 512, 452, 1.0, '#c96f7b', '#f2c49b', '#ffd166');

  // Shoppers in the lane and the market cat.
  person(ctx, 262, 486, 0.92, '#4a7d8c', '#e8a87c', null);
  fillRR(ctx, 282, 448, 24, 28, 5, '#ffb454');
  person(ctx, 356, 490, 0.88, '#7a9e7e', '#c9853e', '#e4574d');
  if (alt('market-cat')) cat(ctx, 96, 470, 1.05, '#e0a458', '#c9853e');
  // Crates and jars between stalls.
  fillRR(ctx, 186, 452, 42, 36, 5, '#8a6238');
  line(ctx, 186, 470, 228, 470, 'rgba(60,38,20,.55)', 3);
  circle(ctx, 198, 448, 10, '#e4574d');
  circle(ctx, 216, 448, 10, '#ffb454');
  fillRR(ctx, 576, 440, 26, 44, 8, '#4db6a2');
  ellipse(ctx, 589, 440, 13, 6, '#2a7d6e');
}
