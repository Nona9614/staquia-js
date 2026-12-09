// Types
import type { IPositionResult } from "./results/position-result.js";
// Interfaces
import IAlgorithms from "./interfaces/algorithms.js";
import IClonable from "./interfaces/clonable.js";
import IComplexSystem from "./interfaces/complex-system.js";
import IComposer from "./interfaces/composer.js";
import ICrafter from "./interfaces/crafter.js";
import IDigits from "./interfaces/digits.js";
import ISignedDigits from "./interfaces/signed-digits.js";
import IForger from "./interfaces/forger.js";
import ILexicon from "./interfaces/lexicon.js";
import INumberSystem from "./interfaces/number-system.js";
import IOrdinal from "./interfaces/ordinal.js";
import IOverflowVerifier from "./interfaces/overflow-verifier.js";
import IPosition from "./interfaces/position.js";
import IUnicodes from "./interfaces/unicodes.js";
import IStaquiaOptions, { IPresetOptions } from "./interfaces/options.js";
import IConfigurableNoise from "./interfaces/configurable-noise.js";
import ISpacer from "./interfaces/spacer.js";
import IListReader from "./interfaces/list-reader.js";
import IListEditor from "./interfaces/list-editor.js";
import IListSpacer from "./interfaces/list-spacer.js";
import type INoisySystem from "./aggregates/noise/system.js";
import INoiser from "./interfaces/noiser.js";
import IOk from "./interfaces/ok.js";
import IErr from "./interfaces/err.js";

export {
  IAlgorithms,
  IClonable,
  IComplexSystem,
  IComposer,
  ICrafter,
  IDigits,
  ISignedDigits,
  IForger,
  ILexicon,
  INumberSystem,
  IOrdinal,
  IOverflowVerifier,
  IPosition,
  IUnicodes,
  IPositionResult,
  IStaquiaOptions,
  IPresetOptions,
  IConfigurableNoise,
  ISpacer,
  IListReader,
  IListEditor,
  IListSpacer,
  INoisySystem,
  INoiser,
  IOk,
  IErr,
};

// Unions
import Ordering from "./unions/ordering.js";
import HalfMode from "./unions/half-mode.js";
import type Noise from "./unions/noise.js";
import type { NoiseLevel } from "./unions/noise.js";

export { Ordering, HalfMode, Noise, NoiseLevel };

// Errors
import OverflowError from "./errors/overflow-error.js";
import ThresholdReachedError from "./errors/threshold-reached-error.js";
import SystemMismatchError from "./errors/system-mismatch-error.js";
import InvalidCharacterError from "./errors/invalid-character-error.js";
import LexicalError from "./errors/lexical-error.js";
import type { LexicalErrorType } from "./errors/lexical-error.js";
import CreateError from "./errors/create-error.js";
import type { CreateErrorType } from "./errors/create-error.js";
import type { IPositionError } from "./errors/position-error.js";

export { OverflowError, ThresholdReachedError, SystemMismatchError, InvalidCharacterError, LexicalError, LexicalErrorType, CreateError, CreateErrorType, IPositionError };

// Results
import { Ok, Err } from "./result.js";
import type { Result } from "./result.js";

export { Ok, Err, Result };

// Lists
import LexicalList from "./lists/lexical-list.js";
import LexicalItem from "./lists/lexical-item.js";
import type { Item } from "./lists/lexical-item.js";

export { LexicalList, LexicalItem, Item };

// Entities
import Digits from "./entities/digits.js";
import NumberSystem from "./entities/number-system.js";
import Position from "./entities/position.js";
import Staquia from "./entities/staquia.js";

export { Staquia, Digits, Position, NumberSystem };
