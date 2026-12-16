// Small canvas drawing helpers shared by every scene painter.
// All coordinates are in panel space: a picture is 604 x 520 units.

export const PANEL_W = 604;
export const PANEL_H = 520;

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width, cap = 'round') {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 700, font = '"Trebuchet MS","Segoe UI",system-ui,sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function vGrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function cloud(ctx, x, y, s, color) {
  ellipse(ctx, x, y, 34 * s, 15 * s, color);
  ellipse(ctx, x - 24 * s, y + 5 * s, 24 * s, 12 * s, color);
  ellipse(ctx, x + 26 * s, y + 5 * s, 26 * s, 13 * s, color);
  ellipse(ctx, x + 2 * s, y - 9 * s, 24 * s, 14 * s, color);
}

export function star(ctx, x, y, r, color, rot = -Math.PI / 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function flower(ctx, x, y, s, petal, center) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5 * s, petal);
  }
  circle(ctx, x, y, 4 * s, center);
}

export function leaf(ctx, x, y, s, color, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ellipse(ctx, 0, 0, 16 * s, 6 * s, color);
  line(ctx, -14 * s, 0, 14 * s, 0, 'rgba(0,0,0,.18)', 1.6 * s);
  ctx.restore();
}

export function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

export function person(ctx, x, y, s, coat, skin, hat) {
  // y is the feet. A simple storybook figure.
  line(ctx, x - 6 * s, y - 26 * s, x - 8 * s, y, '#3a3348', 6 * s);
  line(ctx, x + 6 * s, y - 26 * s, x + 9 * s, y, '#3a3348', 6 * s);
  fillRR(ctx, x - 13 * s, y - 62 * s, 26 * s, 40 * s, 9 * s, coat);
  line(ctx, x - 12 * s, y - 54 * s, x - 22 * s, y - 30 * s, coat, 7 * s);
  line(ctx, x + 12 * s, y - 54 * s, x + 22 * s, y - 34 * s, coat, 7 * s);
  circle(ctx, x, y - 74 * s, 12 * s, skin);
  if (hat) {
    ellipse(ctx, x, y - 82 * s, 17 * s, 5 * s, hat);
    fillRR(ctx, x - 10 * s, y - 96 * s, 20 * s, 15 * s, 5 * s, hat);
  }
}

export function cat(ctx, x, y, s, body, ear) {
  ellipse(ctx, x, y, 20 * s, 12 * s, body);
  circle(ctx, x + 18 * s, y - 10 * s, 11 * s, body);
  poly(ctx, [[x + 10 * s, y - 18 * s], [x + 14 * s, y - 28 * s], [x + 19 * s, y - 19 * s]], ear);
  poly(ctx, [[x + 20 * s, y - 20 * s], [x + 26 * s, y - 28 * s], [x + 28 * s, y - 17 * s]], ear);
  ctx.strokeStyle = body;
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18 * s, y - 2 * s);
  ctx.quadraticCurveTo(x - 34 * s, y - 16 * s, x - 28 * s, y - 30 * s);
  ctx.stroke();
  circle(ctx, x + 22 * s, y - 11 * s, 1.8 * s, '#26202e');
}

export function planks(ctx, x, y, w, h, base, seam, step) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 2;
  for (let px = x + step; px < x + w; px += step) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
}

export function bricks(ctx, x, y, w, h, base, mortar) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = mortar;
  ctx.lineWidth = 2;
  const bh = 22;
  const bw = 52;
  for (let row = 0, py = y; py < y + h; row++, py += bh) {
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
    const off = row % 2 === 0 ? 0 : bw / 2;
    for (let px = x + off; px < x + w; px += bw) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, Math.min(py + bh, y + h));
      ctx.stroke();
    }
  }
}

export function dots(ctx, x, y, w, h, step, r, color, offset = 0) {
  ctx.fillStyle = color;
  let row = 0;
  for (let py = y; py < y + h; py += step, row++) {
    for (let px = x + (row % 2 ? step / 2 : 0) + offset; px < x + w; px += step) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Deterministic pseudo-random from a seed, for sparkle and grain that must
// land identically on both panels.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
