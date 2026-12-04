import { createBattle, elfAttack, playerAttack, runAway } from "./battle.js?v=3";
import { createElves, createSanta, drawElf, drawSanta } from "./entities.js?v=3";
import { COLS, ROWS, TILE, drawFind, drawWorld, isBlocked, parseMap } from "./map.js?v=3";

const VIEW_COLS = 14;
const VIEW_ROWS = 8;
const GIFT_HEAL = 8;
const VIEW_W = VIEW_COLS * TILE;
const VIEW_H = VIEW_ROWS * TILE;
const DIRS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

export function createGame(canvas, ui) {
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slideMs = reduceMotion ? 0 : 140;
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  canvas.style.aspectRatio = `${VIEW_W} / ${VIEW_H}`;

  const game = {
    held: [],
    queuedDir: null,
    inputLock: 0,
    timers: [],
    flakes: createFlakes(),
    last: 0,
  };

  function makeWorld() {
    const parsed = parseMap();
    game.tiles = parsed.tiles;
    game.start = parsed.start;
    game.santa = createSanta(parsed.start);
    game.elves = createElves(parsed.elves);
    game.gifts = parsed.gifts.map((gift) => ({ ...gift, taken: false }));
    game.presents = 0;
    game.mode = "explore";
    game.battle = null;
    game.move = null;
    game.queuedDir = null;
  }

  function later(fn, ms) {
    const id = setTimeout(() => {
      game.timers = game.timers.filter((timer) => timer !== id);
      fn();
    }, ms);
    game.timers.push(id);
  }

  function clearTimers() {
    for (const id of game.timers) clearTimeout(id);
    game.timers = [];
    clearTimeout(game.noteTimer);
  }

  function currentDir() {
    return game.held[game.held.length - 1] ?? null;
  }

  function tryMove(dir) {
    if (game.mode !== "explore") return;
    if (game.move || performance.now() < game.inputLock) {
      game.queuedDir = dir;
      return;
    }
    const [dx, dy] = DIRS[dir];
    const santa = game.santa;
    const nx = santa.x + dx;
    const ny = santa.y + dy;
    santa.facing = dir;
    if (isBlocked(game.tiles, nx, ny)) return;

    const encounter = game.elves.find((elf) => elf.alive && elf.x === nx && elf.y === ny) ?? null;
    game.move = {
      fromX: santa.x,
      fromY: santa.y,
      toX: nx,
      toY: ny,
      elapsed: 0,
      encounter,
    };
  }

  function beginBattle(elf, fromTile) {
    game.mode = "battle";
    game.queuedDir = null;
    game.battle = createBattle(elf, fromTile);
    hideNote();
    syncUi();
    ui.battle.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  }

  function finishBattle() {
    const battle = game.battle;
    if (!battle) return;
    const { result, fromTile } = battle;

    if (result === "win") {
      battle.elf.alive = false;
      game.presents += 1;
      if (game.elves.every((elf) => !elf.alive)) {
        game.mode = "victory";
      } else {
        game.mode = "explore";
        game.inputLock = performance.now() + 220;
      }
    } else if (result === "lose") {
      const santa = game.santa;
      santa.x = game.start.x;
      santa.y = game.start.y;
      santa.px = game.start.x;
      santa.py = game.start.y;
      santa.facing = "down";
      santa.hp = santa.maxHp;
      game.mode = "explore";
      game.inputLock = performance.now() + 220;
    } else if (result === "run") {
      const santa = game.santa;
      santa.x = fromTile.x;
      santa.y = fromTile.y;
      santa.px = fromTile.x;
      santa.py = fromTile.y;
      game.mode = "explore";
      game.inputLock = performance.now() + 220;
    }

    game.battle = null;
    syncUi();
  }

  function throwSnowball() {
    if (game.mode !== "battle" || game.battle?.phase !== "choose") return;
    const defeated = playerAttack(game.battle).defeated;
    syncUi();
    if (defeated) {
      later(finishBattle, 700);
      return;
    }
    later(() => {
      if (game.mode !== "battle" || !game.battle) return;
      const santaDown = elfAttack(game.battle, game.santa).defeated;
      syncUi();
      if (santaDown) later(finishBattle, 700);
    }, 650);
  }

  function flee() {
    if (game.mode !== "battle" || game.battle?.phase !== "choose") return;
    runAway(game.battle);
    syncUi();
    later(finishBattle, 420);
  }

  function restart() {
    clearTimers();
    makeWorld();
    hideNote();
    game.inputLock = performance.now() + 220;
    syncUi();
  }

  function takeGiftAt(x, y) {
    const gift = game.gifts.find((item) => !item.taken && item.x === x && item.y === y);
    if (!gift) return;
    gift.taken = true;
    const santa = game.santa;
    const before = santa.hp;
    santa.hp = Math.min(santa.maxHp, santa.hp + GIFT_HEAL);
    const gained = santa.hp - before;
    const item = gift.kind === "invoice" ? "En faktura" : "Et rødt T";
    showNote(
      gained > 0
        ? `${item} i snøen. Nissen får tilbake ${gained} helse.`
        : `${item} i snøen, lagt i sekken.`,
    );
    syncUi();
  }

  function showNote(text) {
    clearTimeout(game.noteTimer);
    ui.note.hidden = false;
    ui.note.textContent = text;
    game.noteTimer = setTimeout(() => {
      ui.note.hidden = true;
    }, 2400);
  }

  function hideNote() {
    clearTimeout(game.noteTimer);
    ui.note.hidden = true;
  }

  function foundText(kind) {
    const items = game.gifts.filter((item) => item.kind === kind);
    const taken = items.filter((item) => item.taken).length;
    return `${taken}/${items.length}`;
  }

  function pct(hp, max) {
    return `${Math.max(0, Math.min(100, (hp / max) * 100))}%`;
  }

  function syncUi() {
    const santa = game.santa;
    const total = game.elves.length;
    ui.presents.textContent = `${game.presents}/${total}`;
    ui.invoices.textContent = foundText("invoice");
    ui.marks.textContent = foundText("mark");
    ui.santaHp.textContent = `${santa.hp}/${santa.maxHp}`;
    ui.santaBar.style.width = pct(santa.hp, santa.maxHp);
    ui.battle.hidden = game.mode !== "battle";
    ui.victory.hidden = game.mode !== "victory";

    if (game.mode === "battle" && game.battle) {
      const elf = game.battle.elf;
      ui.elfName.textContent = elf.name;
      ui.battleSantaHp.textContent = `${santa.hp}/${santa.maxHp}`;
      ui.battleSantaBar.style.width = pct(santa.hp, santa.maxHp);
      ui.battleElfHp.textContent = `${elf.hp}/${elf.maxHp}`;
      ui.battleElfBar.style.width = pct(elf.hp, elf.maxHp);
      ui.battleLog.textContent = game.battle.log.join("\n");
      const choosing = game.battle.phase === "choose";
      ui.throwBtn.disabled = !choosing;
      ui.runBtn.disabled = !choosing;
    }
  }

  function camera() {
    const santa = game.santa;
    const x = clamp(santa.px + 0.5 - VIEW_COLS / 2, 0, COLS - VIEW_COLS);
    const y = clamp(santa.py + 0.5 - VIEW_ROWS / 2, 0, ROWS - VIEW_ROWS);
    return { x, y };
  }

  function update(dt, now) {
    const move = game.move;
    if (move) {
      move.elapsed += dt;
      const t = slideMs <= 0 ? 1 : Math.min(1, move.elapsed / slideMs);
      const eased = t * t * (3 - 2 * t);
      game.santa.px = move.fromX + (move.toX - move.fromX) * eased;
      game.santa.py = move.fromY + (move.toY - move.fromY) * eased;
      if (t >= 1) {
        game.santa.x = move.toX;
        game.santa.y = move.toY;
        game.santa.px = move.toX;
        game.santa.py = move.toY;
        const { encounter, fromX, fromY } = move;
        game.move = null;
        if (encounter) beginBattle(encounter, { x: fromX, y: fromY });
        else takeGiftAt(move.toX, move.toY);
      }
    }

    if (game.mode === "explore" && !game.move && now >= game.inputLock) {
      const dir = game.queuedDir ?? currentDir();
      game.queuedDir = null;
      if (dir) tryMove(dir);
    }

    if (!reduceMotion) {
      for (const flake of game.flakes) {
        flake.y += (flake.v * dt) / 1000;
        flake.x += Math.sin(now / 500 + flake.drift) * 0.25;
        if (flake.y > VIEW_H) {
          flake.y = -4;
          flake.x = Math.random() * VIEW_W;
        }
        if (flake.x > VIEW_W) flake.x = 0;
        if (flake.x < 0) flake.x = VIEW_W;
      }
    }
  }

  function actorPosition(tileX, tileY, shift) {
    if (!game.battle) return { x: tileX, y: tileY };
    const dx = game.battle.elf.x - game.battle.fromTile.x;
    const dy = game.battle.elf.y - game.battle.fromTile.y;
    return { x: tileX + dx * shift, y: tileY + dy * shift };
  }

  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    const cam = camera();
    const actors = [];
    for (const gift of game.gifts) {
      if (gift.taken) continue;
      actors.push({ y: gift.y, draw: () => drawFind(ctx, gift.x, gift.y, gift.kind, now) });
    }
    for (const elf of game.elves) {
      if (!elf.alive) continue;
      const pos =
        game.battle?.elf === elf ? actorPosition(elf.x, elf.y, 0.34) : { x: elf.x, y: elf.y };
      actors.push({ y: pos.y, draw: () => drawElf(ctx, pos.x, pos.y, now) });
    }
    const santa = game.santa;
    const santaPos = game.battle
      ? actorPosition(santa.x, santa.y, -0.34)
      : { x: santa.px, y: santa.py };
    actors.push({
      y: santaPos.y,
      draw: () => drawSanta(ctx, santaPos.x, santaPos.y, santa.facing, now, Boolean(game.move)),
    });
    actors.sort((a, b) => a.y - b.y);

    ctx.save();
    ctx.translate(-cam.x * TILE, -cam.y * TILE);
    drawWorld(ctx, game.tiles, now, (row) => {
      for (const actor of actors) {
        if (Math.floor(actor.y) === row) actor.draw();
      }
    });
    ctx.restore();

    for (const flake of game.flakes) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame(now) {
    const dt = game.last ? Math.min(48, now - game.last) : 16;
    game.last = now;
    update(dt, now);
    draw(now);
    game.frame = requestAnimationFrame(frame);
  }

  makeWorld();
  syncUi();
  game.frame = requestAnimationFrame(frame);

  return {
    onKeyDown(event) {
      const dir = dirFromKey(event.key);
      if (dir) {
        event.preventDefault();
        game.held = game.held.filter((held) => held !== dir);
        game.held.push(dir);
        tryMove(dir);
        return;
      }
      if ((event.key === " " || event.key === "Enter") && game.mode === "battle") {
        event.preventDefault();
        throwSnowball();
      } else if (event.key === "Escape" && game.mode === "battle") {
        event.preventDefault();
        flee();
      }
    },
    onKeyUp(event) {
      const dir = dirFromKey(event.key);
      if (!dir) return;
      game.held = game.held.filter((held) => held !== dir);
    },
    throwSnowball,
    runAway: flee,
    restart,
  };
}

function dirFromKey(key) {
  const map = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    a: "left",
    s: "down",
    d: "right",
    W: "up",
    A: "left",
    S: "down",
    D: "right",
  };
  return map[key] ?? null;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function createFlakes() {
  const flakes = [];
  for (let i = 0; i < 70; i += 1) {
    flakes.push({
      x: Math.random() * VIEW_W,
      y: Math.random() * VIEW_H,
      r: 1 + Math.random() * 1.7,
      v: 18 + Math.random() * 30,
      drift: Math.random() * Math.PI * 2,
    });
  }
  return flakes;
}
