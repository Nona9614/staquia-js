// Interfaces
import IPosition from "./position.js";
// Errors
import { IPositionError } from "../errors/position-error.js";

/** Internal: spacing many positions at once (`LexicalList.repair`, `sort` and `rebalance`). */
export default interface ISpacer {
  /**
   * `count` positions spread evenly between `left` and `right`, as short as possible but never longer than `ln + 2`
   * digits (nor reaching the threshold), or `undefined` if they don't fit in that length.
   */
  spread(left: IPosition, right: IPosition, count: number): IPosition[] | undefined;
  /**
   * Verifies that `count` positions can be stacked from `start` with `next` (all or nothing `sort` and `rebalance`).
   * @returns The error the last `next` would return when there is no room, otherwise `undefined`.
   */
  stackRoom(count: number): IPositionError | undefined;
}
