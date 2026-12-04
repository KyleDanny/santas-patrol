import { createGame } from "./game.js?v=3";

const canvas = document.querySelector("#world");
const ui = {
  presents: document.querySelector("#presents"),
  invoices: document.querySelector("#invoices"),
  marks: document.querySelector("#marks"),
  note: document.querySelector("#note"),
  santaHp: document.querySelector("#santa-hp"),
  santaBar: document.querySelector("#santa-bar"),
  battle: document.querySelector("#battle"),
  elfName: document.querySelector("#elf-name"),
  battleSantaHp: document.querySelector("#battle-santa-hp"),
  battleSantaBar: document.querySelector("#battle-santa-bar"),
  battleElfHp: document.querySelector("#battle-elf-hp"),
  battleElfBar: document.querySelector("#battle-elf-bar"),
  battleLog: document.querySelector("#battle-log"),
  throwBtn: document.querySelector("#throw"),
  runBtn: document.querySelector("#run"),
  victory: document.querySelector("#victory"),
  againBtn: document.querySelector("#again"),
};

const game = createGame(canvas, ui);

document.addEventListener("keydown", (event) => game.onKeyDown(event));
document.addEventListener("keyup", (event) => game.onKeyUp(event));
ui.throwBtn.addEventListener("click", () => game.throwSnowball());
ui.runBtn.addEventListener("click", () => game.runAway());
ui.againBtn.addEventListener("click", () => game.restart());
