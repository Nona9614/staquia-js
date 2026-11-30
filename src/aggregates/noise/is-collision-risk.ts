// Interfaces
import IPosition from "../../interfaces/position.js";
import INumberSystem from "../../interfaces/number-system.js";

/**
 * Whether the random digits can't fit whole after this position: its length (measured when it was created) is
 * above `ln + lu`, so a position created right after it in its gap has fewer random digits. Always `false` without
 * noise (`lu = lz`).
 */
export default function isCollisionRisk(this: INumberSystem, position: IPosition): boolean {
  return position.length > this.ln + this.lu;
}
