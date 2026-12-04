export const SANTA_MAX_HP = 26;
export const ELF_MAX_HP = 12;

const ELF_NAMES = ["Nipp", "Kvist", "Sot", "Puck", "Kongle", "Lerk"];

export function createSanta(start) {
  return {
    x: start.x,
    y: start.y,
    px: start.x,
    py: start.y,
    facing: "down",
    hp: SANTA_MAX_HP,
    maxHp: SANTA_MAX_HP,
  };
}

export function createElves(spawns) {
  return spawns.map((spawn, index) => ({
    id: index,
    name: ELF_NAMES[index] ?? `Alv ${index + 1}`,
    x: spawn.x,
    y: spawn.y,
    hp: ELF_MAX_HP,
    maxHp: ELF_MAX_HP,
    alive: true,
  }));
}

export function drawSanta(ctx, tileX, tileY, facing, now, moving) {
  const bob = Math.sin(now / 200) * (moving ? 2 : 0.7);
  const left = tileX * 48;
  const top = tileY * 48;
  const cx = left + 24;
  const y = top + 48 - 3 + bob;

  ctx.save();
  ctx.fillStyle = "rgba(20, 40, 60, 0.28)";
  ctx.beginPath();
  ctx.ellipse(cx, top + 43, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2a241f";
  ctx.fillRect(cx - 9, y - 8, 7, 6);
  ctx.fillRect(cx + 2, y - 8, 7, 6);

  ctx.fillStyle = "#c42332";
  roundRect(ctx, cx - 12, y - 28, 24, 22, 7);
  ctx.fill();
  ctx.fillStyle = "#f4f7fb";
  ctx.fillRect(cx - 12, y - 28, 24, 4);

  ctx.fillStyle = "#241c18";
  ctx.fillRect(cx - 12, y - 18, 24, 5);
  ctx.fillStyle = "#e6c15a";
  ctx.fillRect(cx - 3, y - 19, 6, 7);

  if (facing === "up") {
    ctx.fillStyle = "#f6f3ee";
    ctx.beginPath();
    ctx.arc(cx, y - 34, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d7263d";
    ctx.beginPath();
    ctx.arc(cx, y - 40, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#f6f3ee";
    ctx.fillRect(cx - 9, y - 41, 18, 4);
    ctx.beginPath();
    ctx.arc(cx, y - 50, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#f6f3ee";
    ctx.beginPath();
    ctx.ellipse(cx, y - 30, 9, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f3c7a5";
    ctx.beginPath();
    ctx.arc(cx, y - 37, 7, 0, Math.PI * 2);
    ctx.fill();

    const look = facing === "left" ? -2 : facing === "right" ? 2 : 0;
    ctx.fillStyle = "#2b211c";
    ctx.beginPath();
    ctx.arc(cx - 2.6 + look, y - 37, 1.15, 0, Math.PI * 2);
    ctx.arc(cx + 2.6 + look, y - 37, 1.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d7263d";
    ctx.beginPath();
    ctx.moveTo(cx - 8, y - 41);
    ctx.lineTo(cx + 9, y - 43);
    ctx.lineTo(cx + 3, y - 54);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f6f3ee";
    ctx.fillRect(cx - 9, y - 43, 18, 4);
    ctx.beginPath();
    ctx.arc(cx + 3, y - 54, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const sack = facing === "left" ? 1 : -1;
  ctx.fillStyle = "#c4a574";
  ctx.beginPath();
  ctx.ellipse(cx + sack * 14, y - 16, 7, 8, sack * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8c6a3e";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx + sack * 14, y - 23);
  ctx.quadraticCurveTo(cx + sack * 8, y - 28, cx + sack * 6, y - 22);
  ctx.stroke();

  ctx.restore();
}

export function drawElf(ctx, tileX, tileY, now) {
  const left = tileX * 48;
  const top = tileY * 48;
  const bob = Math.sin(now / 160 + tileX * 2) * 1.2;
  const cx = left + 26;
  const y = top + 48 - 2 + bob;

  ctx.save();
  ctx.fillStyle = "rgba(20, 40, 60, 0.25)";
  ctx.beginPath();
  ctx.ellipse(cx - 1, top + 43, 10, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#3a2a22";
  ctx.fillRect(cx - 7, y - 8, 5, 6);
  ctx.fillRect(cx + 2, y - 7, 5, 5);

  ctx.fillStyle = "#246b32";
  roundRect(ctx, cx - 10, y - 24, 18, 18, 6);
  ctx.fill();
  ctx.fillStyle = "#3e8f46";
  ctx.fillRect(cx - 10, y - 24, 18, 5);

  ctx.fillStyle = "#f3c7a5";
  ctx.beginPath();
  ctx.ellipse(cx - 9, y - 28, 3, 5, -0.7, 0, Math.PI * 2);
  ctx.ellipse(cx + 8, y - 28, 3, 5, 0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, y - 32, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#3a2a22";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(cx - 4.5, y - 35);
  ctx.lineTo(cx - 1.5, y - 33.5);
  ctx.moveTo(cx + 1.5, y - 33.5);
  ctx.lineTo(cx + 4.5, y - 35);
  ctx.stroke();

  ctx.fillStyle = "#2b211c";
  ctx.beginPath();
  ctx.arc(cx - 2.2, y - 32, 1, 0, Math.PI * 2);
  ctx.arc(cx + 2.2, y - 32, 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#8a3b3b";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, y - 29.5, 2.2, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.fillStyle = "#c42332";
  ctx.beginPath();
  ctx.moveTo(cx - 7, y - 36);
  ctx.quadraticCurveTo(cx + 2, y - 48, cx + 14, y - 34);
  ctx.lineTo(cx + 8, y - 33);
  ctx.quadraticCurveTo(cx + 2, y - 42, cx - 5, y - 35);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f6f3ee";
  ctx.beginPath();
  ctx.arc(cx + 14, y - 34, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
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
