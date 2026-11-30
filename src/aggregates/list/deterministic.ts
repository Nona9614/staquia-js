// Interfaces
import ILinkedItems from "../../interfaces/linked-items.js";
import { Item } from "../../lists/lexical-item.js";

/**
 * Runs `work` with the noise of the system turned off, and turns it back on after (also when `work` throws): spacing
 * the positions again always gives the same positions.
 */
export default function deterministic<K, T extends Item<K>, R>(this: ILinkedItems<K, T>, work: () => R): R {
  this.system.deterministic();
  try {
    return work();
  } finally {
    this.system.noisy();
  }
}
