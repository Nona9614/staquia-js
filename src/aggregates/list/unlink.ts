// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";

/** Takes an item out of the links of the list (it stays in the map). */
export default function unlink<K, T extends Item<K>>(this: ILinkedItems<K, T>, item: LexicalItem<K, T>): void {
  const previous = this.items.get(item.previous!);
  const next = this.items.get(item.next!);

  if (previous) previous.next = item.next;
  else this.first = next;

  if (next) next.previous = item.previous;
  else this.last = previous;
}
