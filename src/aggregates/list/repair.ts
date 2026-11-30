// Errors
import LexicalError from "../../errors/lexical-error.js";
// Results
import { Err, Ok, Result } from "../../result.js";
// Aggregates
import around from "./around.js";
import positionsBetween from "./positions-between.js";
import sort from "./sort.js";
// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import LexicalItem, { Item } from "../../lists/lexical-item.js";

/** Spaces again the positions around an item, doubling the reach until they fit. */
export default function repair<K, T extends Item<K>>(this: ILinkedItems<K, T>, id: K | undefined | null, reach: number): Result<LexicalItem<K, T>[], LexicalError> {
  const item = this.items.get(id!);
  if (!item) return new Err(LexicalError.notFound(id));
  let current = Number.isFinite(reach) && reach > 0 ? Math.floor(reach) : 0;
  for (;;) {
    const window = (around<K, T>).call(this, item, current);
    const left = this.items.get(window[0]!.previous!);
    const right = this.items.get(window[window.length - 1]!.next!);
    if (!left && !right) {
      // Like `rebalance`, already without noise
      const rebalanced = (sort<K, T>).call(this, () => 0);
      return rebalanced.ok ? new Ok(rebalanced.value[0]) : new Err(rebalanced.error);
    }
    const positions = (positionsBetween<K, T>).call(this, left?.position, right?.position, window.length);
    if (positions) {
      const affected: LexicalItem<K, T>[] = [];
      window.forEach((entry, k) => {
        const position = positions[k]!;
        if (entry.position.compare(position) !== "equal") {
          entry.position = position;
          affected.push(entry);
        }
      });
      return new Ok(affected);
    }
    current = Math.max(current * 2, 1);
  }
}
