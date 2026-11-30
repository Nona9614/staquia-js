// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";

/** The item and up to `reach` items on each side, in order. */
export default function around<K, T extends Item<K>>(this: ILinkedItems<K, T>, item: LexicalItem<K, T>, reach: number): LexicalItem<K, T>[] {
  const before: LexicalItem<K, T>[] = [];
  for (let walker = this.items.get(item.previous!); walker && before.length < reach; walker = this.items.get(walker.previous!)) {
    before.push(walker);
  }
  const after: LexicalItem<K, T>[] = [];
  for (let walker = this.items.get(item.next!); walker && after.length < reach; walker = this.items.get(walker.next!)) {
    after.push(walker);
  }
  return [...before.reverse(), item, ...after];
}
