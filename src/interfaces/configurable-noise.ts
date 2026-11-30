/**
 * Switches the noise of a system at any time: the positions created after `deterministic()` have no random digits
 * until `noisy()` is called. `LexicalList` uses it to space positions again (`set`, `sort`, `rebalance`, `repair`)
 * always with the same positions.
 */
export default interface IConfigurableNoise {
  /** Creates the positions with the noise of the system again (no effect on a system without noise). */
  noisy(): void;
  /** Creates the positions without random digits. */
  deterministic(): void;
}
