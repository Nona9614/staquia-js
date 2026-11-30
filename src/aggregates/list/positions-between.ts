// Interfaces
import IPosition from "../../interfaces/position.js";
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";

/** `count` positions between two walls, or stacked from the one wall when the other is an end of the list. */
export default function positionsBetween<K, T extends Item<K>>(this: ILinkedItems<K, T>, left: IPosition | undefined, right: IPosition | undefined, count: number): IPosition[] | undefined {
  if (left && right) return this.system.spread(left, right, count);
  const positions: IPosition[] = [];
  let reference = (left ?? right)!;
  for (let k = 0; k < count; k++) {
    const position = left ? this.system.next(reference) : this.system.previous(reference);
    if (!position.ok) return undefined;
    positions.push((reference = position.value));
  }
  return left ? positions : positions.reverse();
}
