// Interfaces
import IAlgorithms from "../../interfaces/algorithms.js";
import IComposer from "../../interfaces/composer.js";
import ICrafter from "../../interfaces/crafter.js";
import IForger from "../../interfaces/forger.js";
import INoiser from "../../interfaces/noiser.js";
import INumberSystem from "../../interfaces/number-system.js";

/** What the noise functions use of the number system. */
type INoisySystem = INumberSystem & ICrafter & IComposer & IAlgorithms & IForger & INoiser;

export default INoisySystem;
