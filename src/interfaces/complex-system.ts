// Interfaces
import IAlgorithms from "./algorithms.js";
import IComposer from "./composer.js";
import ICrafter from "./crafter.js";
import IForger from "./forger.js";
import ILexicon from "./lexicon.js";
import INumberSystem from "./number-system.js";
import IUnicodes from "./unicodes.js";
import INoiser from "./noiser.js";
import ISpacer from "./spacer.js";
import IConfigurableNoise from "./configurable-noise.js";
import IStaquiaOptions from "./options.js";
// Unions
import Noise from "../unions/noise.js";

/**
 * Internal: the complete number system behind a `Staquia` instance, with every capability
 * (configuration, algorithms, characters, classes, conversions and positions).
 */
export default interface IComplexSystem
  extends INumberSystem, IAlgorithms, ILexicon, IUnicodes, ICrafter, IComposer, IForger, INoiser, ISpacer, IConfigurableNoise {
  useCrafter(crafter: ICrafter): IComplexSystem;
  useNoise(noise: Noise): IComplexSystem;
  useOptions(options?: IStaquiaOptions): IComplexSystem;
}
