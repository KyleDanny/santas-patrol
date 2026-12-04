// Santa's throws average 6 and elves have 12 health, so a fight
// usually lasts two throws and sometimes a third. Elves hit softer,
// so three fights fit inside Santa's health unless the rolls run long.

function roll(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function createBattle(elf, fromTile) {
  return {
    elf,
    fromTile,
    log: [`${elf.name} hopper opp av snøen og gliser.`],
    phase: "choose",
    result: null,
  };
}

export function playerAttack(battle) {
  const damage = roll(5, 7);
  battle.elf.hp = Math.max(0, battle.elf.hp - damage);
  battle.log = [`Julenissen kaster en snøball og treffer for ${damage}.`];
  if (battle.elf.hp <= 0) {
    battle.log.push("Alven slipper en pakke og stikker av.");
    battle.result = "win";
    battle.phase = "done";
    return { defeated: true };
  }
  battle.phase = "resolving";
  return { defeated: false };
}

export function elfAttack(battle, santa) {
  const damage = roll(3, 5);
  santa.hp = Math.max(0, santa.hp - damage);
  battle.log = [...battle.log, `${battle.elf.name} kaster en snøball og treffer for ${damage}.`];
  if (santa.hp <= 0) {
    battle.log.push("Julenissen blir slått ned i en fonn.");
    battle.result = "lose";
    battle.phase = "done";
    return { defeated: true };
  }
  battle.phase = "choose";
  return { defeated: false };
}

export function runAway(battle) {
  battle.result = "run";
  battle.phase = "done";
  battle.log = ["Julenissen dukker bak en gran og smetter unna."];
}
