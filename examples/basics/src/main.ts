import Staquia, { type IPositionResult } from "staquia";
import "./style.css";

/** The alphabet preset: readable positions like "mmmmm" with one random letter at the end (low noise). */
const system = Staquia.alphabet();

/** A row of your table: the position is a plain string column. */
interface Row {
  id: number;
  name: string;
  position: string;
}

const names = ["Milk", "Bread", "Cheese", "Dates", "Eggs", "Flour", "Grapes", "Honey"];
let rows: Row[] = [];
let ids = 0;

const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** The rows like a database returns them: `ORDER BY position`, a plain string order. */
const ordered = () => [...rows].sort((a, b) => (a.position < b.position ? -1 : a.position > b.position ? 1 : 0));

function log(text: string, kind: "ok" | "err") {
  const line = document.createElement("div");
  line.className = kind;
  line.textContent = text;
  element("log").prepend(line);
}

function render() {
  element("rows").replaceChildren(
    ...ordered().map((row) => {
      const item = document.createElement("li");
      item.innerHTML = `<span>${row.name}</span><span class="position">${row.position}</span>`;
      return item;
    }),
  );
}

/**
 * Saves a new row when the position was created. Nothing is thrown: a failure is a value with the reason, so you
 * decide what to do with it (here, show it).
 */
function add(call: string, result: IPositionResult) {
  if (!result.ok) {
    log(`${call} → ${result.error.message}`, "err");
    return;
  }
  const position = result.value.toString();
  rows.push({ id: ++ids, name: names[(ids - 1) % names.length]!, position });
  log(`${call} → "${position}"`, "ok");
  render();
}

element("end").addEventListener("click", () => {
  const last = ordered().at(-1);
  // An empty list starts with start(); after that, next() of the last stored position
  if (!last) add("start()", system.start());
  // forge() reads a stored string back as a position; next() accepts its result directly
  else add(`next("${last.position}")`, system.next(system.forge(last.position)));
});

element("start").addEventListener("click", () => {
  const first = ordered()[0];
  if (!first) add("start()", system.start());
  else add(`previous("${first.position}")`, system.previous(system.forge(first.position)));
});

element("between").addEventListener("click", () => {
  const [first, second] = ordered();
  if (!first || !second) {
    log("Add two rows first: core() needs the two positions around the new one.", "err");
    return;
  }
  add(`core("${first.position}", "${second.position}")`, system.core(system.forge(first.position), system.forge(second.position)));
});

element("reset").addEventListener("click", () => {
  rows = [];
  ids = 0;
  element("log").replaceChildren();
  render();
});

render();
