// . snow  = trail  T spruce  B birch  R rock  M marked rock
// # cabin wall  D cabin door  S start  E elf  I invoice  t loose T-mark
export const MAP_ROWS = [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "T........................B.T",
  "T..###.........S........BB.T",
  "T..#D#......I......t....BB.T",
  "T..###....==========.......T",
  "T....E....==========..M....T",
  "T.........==========.......T",
  "T.........====I=====....E..T",
  "T....BBB..==========.......T",
  "T....BBB..==========.......T",
  "T.........======t===.......T",
  "T..M...E..==========..###..T",
  "T.........==========..#D#..T",
  "T.........==========..###..T",
  "T.........===I======.......T",
  "T..TTT.......E.............T",
  "T..TTT.............E.......T",
  "T.........==t==............T",
  "T.........=====....###.....T",
  "T.........=====....#D#.....T",
  "T..............E...###.....T",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTT",
];

export const TILE = 48;
export const COLS = MAP_ROWS[0].length;
export const ROWS = MAP_ROWS.length;

const DNT_RED = "#D82D20";
const BLOCKED = new Set(["T", "B", "R", "M", "#", "D"]);

export function parseMap(rows = MAP_ROWS) {
  const tiles = [];
  const elves = [];
  const gifts = [];
  let start = { x: 1, y: 1 };

  for (let y = 0; y < rows.length; y += 1) {
    const row = [];
    for (let x = 0; x < rows[y].length; x += 1) {
      const ch = rows[y][x];
      if (ch === "S") {
        start = { x, y };
        row.push(".");
      } else if (ch === "E") {
        elves.push({ x, y });
        row.push(".");
      } else if (ch === "I" || ch === "t") {
        gifts.push({ x, y, kind: ch === "I" ? "invoice" : "mark" });
        row.push(".");
      } else {
        row.push(ch);
      }
    }
    tiles.push(row);
  }

  return { tiles, elves, gifts, start };
}

export function isBlocked(tiles, x, y) {
  if (y < 0 || x < 0 || y >= tiles.length || x >= tiles[0].length) return true;
  return BLOCKED.has(tiles[y][x]);
}

function hash(x, y, n) {
  let h = (x * 374761393 + y * 668265263 + n * 1440662683) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return (h >>> 0) / 4294967295;
}

function isCabin(tiles, x, y) {
  if (y < 0 || x < 0 || y >= tiles.length || x >= tiles[0].length) return false;
  return tiles[y][x] === "#" || tiles[y][x] === "D";
}

export function drawWorld(ctx, tiles, now, drawActorsOnRow) {
  for (let y = 0; y < tiles.length; y += 1) {
    for (let x = 0; x < tiles[y].length; x += 1) {
      drawGround(ctx, tiles[y][x], x, y, now);
    }
  }

  for (let y = 0; y < tiles.length; y += 1) {
    for (let x = 0; x < tiles[y].length; x += 1) {
      const tile = tiles[y][x];
      const left = x * TILE;
      const top = y * TILE;
      if (tile === "#" || tile === "D") drawCabin(ctx, tiles, x, y, left, top);
      else if (tile === "R" || tile === "M") drawRock(ctx, left, top, x, y, tile === "M");
      else if (tile === "T") drawSpruce(ctx, left, top, x, y);
      else if (tile === "B") drawBirch(ctx, left, top, x, y);
    }
    drawActorsOnRow?.(y);
  }
}

export function drawFind(ctx, tileX, tileY, kind, now) {
  const left = tileX * TILE;
  const top = tileY * TILE;
  const bob = Math.sin(now / 420 + tileX) * 0.6;
  if (kind === "invoice") drawInvoice(ctx, left, top, bob);
  else drawLooseT(ctx, left, top, bob);
}

function drawInvoice(ctx, left, top, bob) {
  ctx.save();
  ctx.translate(left + 24, top + 30 + bob);
  ctx.rotate(-0.18);
  ctx.fillStyle = "rgba(20, 40, 50, 0.22)";
  ctx.fillRect(-7, -4, 20, 16);
  ctx.fillStyle = "#fffdf8";
  ctx.strokeStyle = "#3e1010";
  ctx.lineWidth = 1.5;
  ctx.fillRect(-13, -14, 26, 22);
  ctx.strokeRect(-13, -14, 26, 22);
  ctx.fillStyle = DNT_RED;
  ctx.fillRect(-13, -14, 26, 6);
  ctx.fillStyle = "#5d7382";
  ctx.fillRect(-9, -5, 16, 1.6);
  ctx.fillRect(-9, -1.2, 12, 1.6);
  ctx.fillRect(-9, 2.6, 14, 1.6);
  ctx.restore();
}

function drawLooseT(ctx, left, top, bob) {
  ctx.fillStyle = "rgba(20, 40, 50, 0.22)";
  ctx.beginPath();
  ctx.ellipse(left + 24, top + 36, 9, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  drawRedT(ctx, left + 24, top + 12 + bob, 20);
}

function drawGround(ctx, tile, x, y, now) {
  const left = x * TILE;
  const top = y * TILE;
  const snow = hash(x, y, 1) > 0.5;
  ctx.fillStyle = tile === "=" ? "#d5e3ee" : snow ? "#e7f2f8" : "#dceaf3";
  ctx.fillRect(left, top, TILE, TILE);

  if (tile === "=") {
    ctx.fillStyle = "rgba(96, 124, 140, 0.2)";
    ctx.fillRect(left + 10, top + 18, TILE - 20, 14);
    return;
  }

  for (let i = 0; i < 4; i += 1) {
    const px = left + 6 + hash(x, y, 10 + i) * (TILE - 12);
    const py = top + 6 + hash(x, y, 20 + i) * (TILE - 12);
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.fillRect(px, py, 2, 2);
  }

  if (hash(x, y, 3) > 0.93) {
    const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now / 320 + x + y));
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(left + 20, top + 16, 3, 3);
  }
}

function drawSpruce(ctx, left, top, x, y) {
  const cx = left + TILE / 2 + (hash(x, y, 4) - 0.5) * 4;
  ctx.fillStyle = "#5c4030";
  ctx.fillRect(cx - 3, top + 32, 6, 14);
  drawPine(ctx, cx, top + 38, 40, 26, "#1c4a34");
  snowCap(ctx, cx, top + 16, 16);
  drawPine(ctx, cx, top + 28, 30, 18, "#245c40");
  snowCap(ctx, cx, top + 12, 12);
  drawPine(ctx, cx, top + 18, 18, 14, "#2f6b4c");
  snowCap(ctx, cx, top + 6, 8);
}

function snowCap(ctx, cx, top, width) {
  ctx.fillStyle = "rgba(247, 251, 255, 0.92)";
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.lineTo(cx - width / 2, top + 7);
  ctx.lineTo(cx + width / 2, top + 7);
  ctx.closePath();
  ctx.fill();
}

function drawPine(ctx, cx, base, width, height, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, base - height);
  ctx.lineTo(cx - width / 2, base);
  ctx.lineTo(cx + width / 2, base);
  ctx.closePath();
  ctx.fill();
}

function drawBirch(ctx, left, top, x, y) {
  const cx = left + TILE / 2 + (hash(x, y, 4) - 0.5) * 6;
  ctx.fillStyle = "#f4f7f2";
  ctx.fillRect(cx - 3, top + 14, 6, 30);
  ctx.fillStyle = "#2c2824";
  for (let i = 0; i < 4; i += 1) ctx.fillRect(cx - 2, top + 18 + i * 6, 4, 1.4);
  ctx.strokeStyle = "#3a342c";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, top + 18);
  ctx.lineTo(cx - 14, top + 8);
  ctx.moveTo(cx, top + 20);
  ctx.lineTo(cx + 14, top + 7);
  ctx.stroke();
  ctx.fillStyle = "#f7fbff";
  ctx.beginPath();
  ctx.ellipse(cx - 12, top + 8, 6, 2.4, -0.4, 0, Math.PI * 2);
  ctx.ellipse(cx + 12, top + 7, 6, 2.4, 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function drawRock(ctx, left, top, x, y, marked) {
  const cx = left + TILE / 2;
  const cy = top + 28;
  ctx.fillStyle = "rgba(20, 40, 60, 0.2)";
  ctx.beginPath();
  ctx.ellipse(cx, top + 38, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7d8b99";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b7c3ce";
  ctx.beginPath();
  ctx.ellipse(cx - 4, cy - 3, 5, 3, -0.4, 0, Math.PI * 2);
  ctx.fill();
  if (marked) drawRedT(ctx, cx, cy - 8, 12);
  else if (hash(x, y, 8) > 0.4) {
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillRect(cx + 4, cy - 6, 3, 2);
  }
}

function drawCabin(ctx, tiles, x, y, left, top) {
  const roof = !isCabin(tiles, x, y - 1);
  const wallTop = roof ? 18 : 2;
  ctx.fillStyle = "#c4271c";
  ctx.fillRect(left + 3, top + wallTop, TILE - 6, TILE - wallTop - 2);
  ctx.fillStyle = "rgba(62, 16, 16, 0.35)";
  for (let line = wallTop + 6; line < TILE - 4; line += 6) {
    ctx.fillRect(left + 3, top + line, TILE - 6, 1.5);
  }
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(left + 3, top + wallTop, 3, TILE - wallTop - 2);
  ctx.fillRect(left + TILE - 6, top + wallTop, 3, TILE - wallTop - 2);

  if (roof) {
    ctx.fillStyle = "#2a4a28";
    ctx.beginPath();
    ctx.moveTo(left - 3, top + 22);
    ctx.lineTo(left - 3, top + 10);
    ctx.lineTo(left + TILE + 3, top + 6);
    ctx.lineTo(left + TILE + 3, top + 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3f7040";
    ctx.fillRect(left - 3, top + 10, TILE + 6, 8);
    ctx.fillStyle = "#f4f8fb";
    ctx.fillRect(left - 3, top + 8, TILE + 6, 5);

    if (isCabin(tiles, x - 1, y) && !isCabin(tiles, x + 1, y)) {
      ctx.fillStyle = "#6e5b52";
      ctx.fillRect(left + 8, top - 6, 8, 16);
      ctx.fillStyle = DNT_RED;
      ctx.fillRect(left + 6, top - 10, 12, 4);
    }
  }

  if (tiles[y][x] === "D") {
    ctx.fillStyle = "#3e2a22";
    roundRect(ctx, left + 15, top + 22, 18, 24, 2);
    ctx.fill();
    ctx.fillStyle = "#f7f4ee";
    roundRect(ctx, left + 16, top + 12, 16, 12, 2);
    ctx.fill();
    drawRedT(ctx, left + 24, top + 14, 8);
    return;
  }

  if (!roof) {
    const wx = left + 16;
    const wy = top + 16;
    ctx.fillStyle = "rgba(246, 213, 106, 0.38)";
    ctx.beginPath();
    ctx.arc(wx + 8, wy + 7, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4f1ea";
    ctx.fillRect(wx - 2, wy - 2, 20, 16);
    ctx.fillStyle = "#f6d56a";
    ctx.fillRect(wx, wy, 16, 12);
    ctx.strokeStyle = "#6a2e24";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wx + 8, wy);
    ctx.lineTo(wx + 8, wy + 12);
    ctx.moveTo(wx, wy + 6);
    ctx.lineTo(wx + 16, wy + 6);
    ctx.stroke();
  }
}

function drawRedT(ctx, cx, top, width) {
  ctx.fillStyle = DNT_RED;
  const bar = Math.max(2, width * 0.28);
  ctx.fillRect(cx - width / 2, top, width, bar);
  ctx.fillRect(cx - bar / 2, top, bar, width);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
