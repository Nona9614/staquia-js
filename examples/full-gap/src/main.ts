import Staquia, { LexicalList } from "staquia";
import "./style.css";

/** A row of your table. */
interface Product {
  id: number;
  name: string;
  position: string;
}

const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const list = new LexicalList<number, Product>(Staquia.alphabet());
// Every operation returns a Result: these ids are new, so a failure can only be a bug
["Apples", "Bread", "Cheese", "Dates"].forEach((name, index) => list.push({ id: index + 1, name, position: "" }).expect("a new id"));
let moves = 0;

function log(text: string, kind: "ok" | "err") {
  const line = document.createElement("div");
  line.className = kind;
  line.textContent = text;
  element("log").prepend(line);
}

function render() {
  const items = list.toArray();
  if (!items.ok) return;
  element("rows").replaceChildren(
    ...items.value.map((item) => {
      const row = document.createElement("li");
      const position = item.position.toString();
      row.innerHTML = `<span>${item.value.name}</span><span class="position">${position} (${position.length})</span>`;
      return row;
    }),
  );
}

/** Moves the third item between the first two: the same gap every time. `true` when the move was saved. */
function moveIntoTheGap(): boolean {
  const items = list.toArray();
  if (!items.ok) return false;
  const [first, second, third] = items.value;
  const moved = list.move(third!.id, first!.id, second!.id);
  if (!moved.ok) {
    // Nothing changed: the list and every position are exactly as before
    log(`move failed (${moved.error.type}): ${moved.error.message} Nothing changed: repair the gap.`, "err");
    return false;
  }
  moves++;
  log(`Move ${moves}: ${moved.value.value.name} → "${moved.value.position}", 1 row to save`, "ok");
  return true;
}

element("move").addEventListener("click", () => {
  moveIntoTheGap();
  render();
});

element("fill").addEventListener("click", () => {
  while (moveIntoTheGap());
  render();
});

element("repair").addEventListener("click", () => {
  const first = list.first();
  if (!first) return;
  // Spaces again only the positions around the gap (8 items on each side by default), all or nothing
  const repaired = list.repair(first.id);
  if (!repaired.ok) {
    log(`repair failed: ${repaired.error.message}`, "err");
    return;
  }
  const rows = repaired.value.map((item) => `${item.value.name} "${item.position}"`).join(", ");
  log(`Repaired: ${repaired.value.length} rows to save in one transaction: ${rows}`, "ok");
  moves = 0;
  render();
});

render();
