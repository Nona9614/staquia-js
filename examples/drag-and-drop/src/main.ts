import Sortable from "sortablejs";
import Staquia, { LexicalList, type LexicalItem } from "staquia";
import "./style.css";

/** A row of the `tasks` table. */
interface Task {
  id: number;
  title: string;
  position: string;
}

/** The table, as the database stores it. Only `save` changes it, one row at a time. */
const database = new Map<number, Task>();
let writes = 0;

const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** `UPDATE tasks SET position = $1 WHERE id = $2`, and a line in the log. */
function save(item: LexicalItem<number, Task>) {
  database.set(item.id, { ...item.value, position: item.position.toString() });
  writes++;
  const line = document.createElement("div");
  line.className = "ok";
  line.textContent = `UPDATE tasks SET position = '${item.position}' WHERE id = ${item.id}; -- ${item.value.title}`;
  element("log").prepend(line);
  renderDatabase();
}

function renderDatabase() {
  element("writes").textContent = String(writes);
  const rows = [...database.values()].sort((a, b) => (a.position < b.position ? -1 : a.position > b.position ? 1 : 0));
  element("database").replaceChildren(
    ...rows.map((row) => {
      const item = document.createElement("li");
      item.innerHTML = `<span>${row.title}</span><span class="position">${row.position}</span>`;
      return item;
    }),
  );
}

// The list keeps the order and the positions in sync; push gives each task its position
const list = new LexicalList<number, Task>(Staquia.alphabet());
const titles = ["Write the draft", "Review it", "Add the examples", "Publish", "Share the link", "Celebrate"];
titles.forEach((title, index) => {
  const pushed = list.push({ id: index + 1, title, position: "" });
  if (pushed.ok) save(pushed.value);
});

const tasks = element<HTMLUListElement>("tasks");
const all = list.toArray();
if (all.ok) {
  for (const item of all.value) {
    const row = document.createElement("li");
    row.dataset.id = String(item.id);
    row.innerHTML = `<span>${item.value.title}</span><span class="position">⠿</span>`;
    tasks.append(row);
  }
}

/** Puts the elements back in the order of the list, to undo a drop that can't be saved. */
function restore() {
  const items = list.toArray();
  if (!items.ok) return;
  for (const item of items.value) {
    const child = tasks.querySelector(`[data-id="${item.id}"]`);
    if (child) tasks.append(child);
  }
}

Sortable.create(tasks, {
  animation: 150,
  onEnd({ item, oldIndex, newIndex }) {
    // Dropped where it was: nothing moved, nothing to save
    if (oldIndex === newIndex) return;

    const before = item.previousElementSibling as HTMLElement | null;
    const after = item.nextElementSibling as HTMLElement | null;
    const id = Number(item.dataset.id);
    const previous = before ? Number(before.dataset.id) : undefined; // undefined at the top
    const next = after ? Number(after.dataset.id) : undefined; // undefined at the bottom

    let moved = list.move(id, previous, next);
    if (!moved.ok && moved.error.type === "position") {
      // The gap is full (rare): space the positions around it again, save them, and retry
      const repaired = list.repair(previous ?? next);
      if (repaired.ok) repaired.value.forEach(save);
      moved = list.move(id, previous, next);
    }
    if (moved.ok) save(moved.value); // One row
    else restore(); // SortableJS already moved it on screen: put it back
  },
});
