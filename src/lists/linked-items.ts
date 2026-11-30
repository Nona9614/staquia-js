// Entities
import type Staquia from "../entities/staquia.js";
// Interfaces
import ILinkedItems from "../interfaces/linked-items.js";
import LexicalItem, { Item } from "./lexical-item.js";

/** The state of a `LexicalList`, see `ILinkedItems`. Internal: a list keeps it in a private field. */
export default class LinkedItems<K, T extends Item<K>> implements ILinkedItems<K, T> {
  system!: Staquia;
  items: Map<K, LexicalItem<K, T>> = new Map();
  first: LexicalItem<K, T> | undefined = undefined;
  last: LexicalItem<K, T> | undefined = undefined;
  selected: LexicalItem<K, T> | undefined = undefined;

  /** The system that creates the positions of the list. */
  useSystem(system: Staquia) {
    this.system = system;
    return this;
  }
}
