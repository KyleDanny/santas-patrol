// . snow  = path  T tree  R rock  # wall  D door  S start  E elf
export const MAP_ROWS = [
  "TTTTTTTTTTTTTTTT",
  "T..............T",
  "T.##....S....E.T",
  "T.D#...........T",
  "T.##...........T",
  "T....=======...T",
  "T.R..=======...T",
  "T....=======##.T",
  "TTT..=======D#.T",
  "T.E..=======##.T",
  "T....TT...E....T",
  "TTTTTTTTTTTTTTTT",
];

export const TILE = 48;
export const COLS = MAP_ROWS[0].length;
export const ROWS = MAP_ROWS.length;

const BLOCKED = new Set(["T", "R", "#", "D"]);

export function parseMap(rows = MAP_ROWS) {
  const tiles = [];
  const elves = [];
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
      } else {
        row.push(ch);
      }
    }
    tiles.push(row);
  }

  return { tiles, elves, start };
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

function isCottage(tiles, x, y) {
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
      if (tile === "#" || tile === "D") drawCottage(ctx, tiles, x, y, left, top);
      else if (tile === "R") drawRock(ctx, left, top, x, y);
      else if (tile === "T") drawTree(ctx, left, top, x, y);
    }
    drawActorsOnRow?.(y);
  }
}

function drawGround(ctx, tile, x, y, now) {
  const left = x * TILE;
  const top = y * TILE;
  const snow = hash(x, y, 1) > 0.5;
  ctx.fillStyle = tile === "=" ? "#c5dae8" : snow ? "#e7f2f8" : "#dceaf3";
  ctx.fillRect(left, top, TILE, TILE);

  if (tile === "=") {
    ctx.fillStyle = "rgba(244, 251, 255, 0.45)";
    ctx.beginPath();
    ctx.ellipse(left + TILE / 2, top + TILE / 2, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(104, 136, 158, 0.18)";
    ctx.fillRect(left, top, TILE, 3);
    ctx.fillRect(left, top + TILE - 3, TILE, 3);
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

function drawTree(ctx, left, top, x, y) {
  const cx = left + TILE / 2 + (hash(x, y, 4) - 0.5) * 4;
  const sway = (hash(x, y, 5) - 0.5) * 2;
  ctx.fillStyle = "#6b4428";
  ctx.fillRect(cx - 3, top + 30, 7, 16);
  drawPine(ctx, cx + sway, top + 36, 36, 24, "#1d6842");
  drawPine(ctx, cx - sway, top + 26, 28, 18, "#278454");
  drawPine(ctx, cx, top + 16, 18, 14, "#39a068");
  ctx.fillStyle = "rgba(247, 251, 255, 0.92)";
  ctx.beginPath();
  ctx.moveTo(cx, top + 4);
  ctx.lineTo(cx - 6, top + 12);
  ctx.lineTo(cx + 6, top + 12);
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

function drawRock(ctx, left, top, x, y) {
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
  if (hash(x, y, 8) > 0.4) {
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillRect(cx + 4, cy - 6, 3, 2);
  }
}

function drawCottage(ctx, tiles, x, y, left, top) {
  const roof = !isCottage(tiles, x, y - 1);
  ctx.fillStyle = "#8a4b32";
  ctx.fillRect(left + 4, top + (roof ? 16 : 2), TILE - 8, TILE - (roof ? 18 : 4));

  if (roof) {
    ctx.fillStyle = "#9e2b32";
    ctx.beginPath();
    ctx.moveTo(left - 2, top + 18);
    ctx.lineTo(left - 2, top + 10);
    ctx.lineTo(left + TILE + 2, top + 6);
    ctx.lineTo(left + TILE + 2, top + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f7fbff";
    ctx.fillRect(left - 2, top + 14, TILE + 4, 4);

    const rightEdge = isCottage(tiles, x - 1, y) && !isCottage(tiles, x + 1, y);
    if (rightEdge) {
      ctx.fillStyle = "#6d5648";
      ctx.fillRect(left + 8, top - 6, 8, 16);
      ctx.fillStyle = "#9e2b32";
      ctx.fillRect(left + 6, top - 10, 12, 5);
    }
  }

  if (tiles[y][x] === "D") {
    ctx.fillStyle = "#4a2c1c";
    roundRect(ctx, left + 16, top + 22, 16, 24, 3);
    ctx.fill();
    ctx.fillStyle = "#e6c15a";
    ctx.beginPath();
    ctx.arc(left + 28, top + 34, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1f6b45";
    ctx.beginPath();
    ctx.arc(left + 24, top + 20, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d7263d";
    ctx.beginPath();
    ctx.arc(left + 24, top + 20, 1.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const wx = left + 16;
  const wy = top + (roof ? 24 : 16);
  ctx.fillStyle = "rgba(246, 213, 106, 0.35)";
  ctx.beginPath();
  ctx.arc(wx + 8, wy + 6, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f6d56a";
  ctx.fillRect(wx, wy, 16, 12);
  ctx.strokeStyle = "#8a4b32";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(wx + 8, wy);
  ctx.lineTo(wx + 8, wy + 12);
  ctx.moveTo(wx, wy + 6);
  ctx.lineTo(wx + 16, wy + 6);
  ctx.stroke();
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
