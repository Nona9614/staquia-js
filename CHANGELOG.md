# Staquia Changelog

Select a Staquia version below to view the changelog history:

- [Staquia 0.11.0](#V0.11.0) **Current**
- [Staquia 0.10.0](#V0.10.0)
- [Staquia 0.9.0](#V0.9.0)
- [Staquia 0.8.0](#V0.8.0)
- [Staquia 0.7.0](#V0.7.0)
- [Staquia 0.6.0](#V0.6.0)
- [Staquia 0.5.1](#V0.5.1)
- [Staquia 0.5.0](#V0.5.0)
- [Staquia 0.4.0](#V0.4.0) **Unstable, do not use**
- [Staquia 0.3.4](#V0.3.4)

## V0.11.0

The same positions as 0.10.0. Results work with the `Result` of an app, without converting them.

- `Result<T, E>` is the shape `IOk<T> | IErr<E>`, two new exported interfaces with the helpers of `Ok` and `Err`, which implement them. The classes keep their private fields, and the JavaScript is the same: only the types change. An app whose `Result` type is also a shape (its own interfaces, implemented by its own classes) takes staquia's results as they are, with no adapter.
- `andThen` and `orElse` accept any result with an `ok` property, like the `Ok` and `Err` classes of an app. Before they only accepted staquia's classes, so a callback returning the app's result failed to compile.
- **Breaking, types only:** a variable typed with the class gets an `IOk` or `IErr` now, so `const ok: Ok<T> = result` after checking `result.ok` becomes `const ok: IOk<T> = result`.
- README: "Your own `Result`", and checking results with `ok` rather than `instanceof`.
- CI type-checks the tests too.

## V0.10.0

The same positions as 0.9.0, the Rust crate 0.6.0, the Python package 0.2.0, the C# library 0.4.0, the Java library 0.3.0, the Swift package 0.2.0 and the Go module 0.1.0.

- `Ok` and `Err` get the helpers of Rust's `Result`: `map`, `mapErr`, `andThen`, `orElse`, `unwrapOr`, `unwrapOrElse`, `isOkAnd`, `isErrAnd`, `inspect` and `inspectErr`. Each has the same name on both classes, so it works on a `Result` without checking `ok`, and TypeScript keeps the value and error types through a chain. They add about 140 bytes gzipped to an app (bundlers keep the methods of a class they keep).
- `Ok` and `Err` live in `src/results/ok.ts` and `src/results/err.ts`; the imports from `staquia` don't change.

## V0.9.0

The same positions as 0.8.0, the Rust crate 0.5.0, the Python package 0.1.2, the C# library 0.3.0, the Java library 0.2.0, the Swift package 0.2.0 and the Go module 0.1.0.

- `Staquia` is also a named export: `import { Staquia }` and `import { type Staquia }` work, besides the default import.
- README: the shared blocks of every library (the seven packages and versions; the database section with the collation check, the two-step save of a repair and the new-row recipe), and which id `repair` takes when the move goes to the top.
- The not-ordered error of `set` names the two positions as they were received, and tells first to check that the database compares positions byte by byte (Postgres: `COLLATE "C"`): rows read with `ORDER BY position` come out of order with a wrong collation, and the `untrusted` option would hide that. Before, it only suggested `untrusted`.
- The README and the API reference show the Staquia icon (the reference uses it as its favicon).
- README: the retry when two users move into the same gap (roll back, read again, move again); a position never equals a string, compare `toString()`.
- README: the "CommonJS projects" section is gone. The library is an ES module only, with no dependencies, and CommonJS is not supported.

## V0.8.0

Configurations are checked when a system is created, with the same rules and messages as the Rust and Python libraries, and results get `expect` and `unwrap`. The same positions as 0.7.0, the Rust library 0.3.1 and the Python package 0.1.0.

- **Breaking: `Staquia.create` and `Staquia.fromCharacters` return a `Result<Staquia, CreateError>`**, and check the configuration like the Rust and Python libraries, with the same rules and messages. Until now any configuration was accepted and an invalid one only showed later as wrong positions. Write `Staquia.create(...).expect("a valid system")` for a configuration written by hand, or check `ok` for one that comes from settings or users.
- **Breaking: the presets with options return a `Result`.** `Staquia.urlSafe()` still returns the system (it can't fail); `Staquia.urlSafe({ ln: 6 })` returns a `Result`, as the options may break a rule. TypeScript gives each call its type.
- New `CreateError` (`type`: `CreateErrorType`): `"order"` (not `zero < first <= last`), `"character"` (not a single character, above `U+FFFF`, or a range over the surrogates), `"length"` (`ln` or `lz` below `1`, not whole, or `ln + lz` above `32`), `"threshold"` (`fϰ` outside `0` to `1`), `"few-characters"` and `"unsorted"` (character sets), and `"noise"` (an unknown level, or one that doesn't leave 2 digits of `lz`).
- **`expect(message)` and `unwrap()`** on `Ok` and `Err`, like Rust: `expect` returns the value or throws an `Error` with the message, followed by the message of the error, and the error as its `cause`; `unwrap` throws the error itself, a last resort for scripts and tests. They are the only functions that throw, and only when you call them on an error.
- **Breaking for custom implementations:** `Result<T, E>` is now `Ok<T> | Err<E>` (it was the shape `{ ok, value }` or `{ ok, error }`), so a custom `IForger` must return `new Ok(...)` and `new Err(...)`, as the library does.
- The documentation site moved to its own repository and address: [nona9614.github.io/staquia](https://nona9614.github.io/staquia/). The README, the package homepage and the API reference link it; the old `staquia-js` address redirects there and keeps the API reference at `/api/`.
- The README links the Rust crate and the new Python package (`pip install staquia`), which create the same positions.
- The documentation handles every result in its examples: `expect` with the reason for what can only fail by a bug, and `ok` checks for the rest.

## V0.7.0

Noise for concurrent edits, partial repairs, `lz = 20` and runnable examples. The same positions as the Rust library 0.3.0.

- **Examples:** `examples/` has three small projects that open in StackBlitz (positions as strings, drag and drop saving one row per move, a full gap and its repair), linked from the README and the documentation site.
- Internal: `LexicalList` keeps its state in one private `LinkedItems` entity and its operations are aggregates (`aggregates/list/`), like `NumberSystem`; its documentation lives in the `IListReader`, `IListEditor` and `IListSpacer` interfaces it implements. Same API, same positions (the cross-language fixtures are byte-identical) and the same speed (`move` measured at about 40 µs on a 10,000-item list before and after).
- Internal: the presets are aggregates (`aggregates/presets/`) mounted as statics, so `Staquia.alphabet()` and the others call them with `this`: call them on the class (`Staquia.alphabet()`), not detached (`const make = Staquia.alphabet; make()` fails).
- **Breaking: the presets have `lz = 20`** (was `15`): positions up to 25 characters, so `varchar(25)` columns. A gap takes 160 to 176 moves instead of 110 to 121 on the default system. `lz` is not part of the signature, so stored positions stay valid; check `hasOverflow` only if a column is still `varchar(20)`. `Staquia.create` keeps the lengths you pass.
- **Breaking: the presets have low noise by default.** `Staquia.default()`, `alphabet()`, `ascii()`, `urlSafe()` and `base36()` end every new position with one random digit, so two clients moving into the same gap at the same time rarely collide (1 in 1,026 on the default system). For the previous positions (`"mmmmm!"`...), pass `{ noise: "off" }`. `Staquia.create` and `Staquia.fromCharacters` have no noise unless it is passed, and `set`, `sort`, `rebalance` and `repair` stay deterministic.
- **Partial rebalance:** `LexicalList.repair(id, reach?)` spaces again only the positions around an item, keeping the order, to retry after a `"position"` error. The item and `reach` items on each side of it (`LexicalList.DEFAULT_REACH`, `8`) get positions spread evenly between the two items around them, at most two digits longer than `N`; when they don't fit the reach is doubled. A window that reaches an end stacks its positions from the other side, one that covers the whole list is a `rebalance()`. All or nothing, and it returns only the affected items (a `"not-found"` error for an unknown id). The same positions as the Rust `repair`.
- **Noise (concurrent edits):** the `noise` option (`NoiseLevel`: `"off"`, `"low"` or `"high"`, 0, 1 or 2 random digits at the end of every new position, always in `Z`) in `Staquia.create` and every preset. The number system computes `lr` (the random digits) and `lu = lz - lr` when it is built. Two clients moving an item into the same gap at the same time get different positions (1 in about a million to collide with `"high"` on the default system), and positions still sort as plain strings. Only `start`, `next`, `previous` and `core` are noisy; `rebalance`, `sort`, `set` and `repair` stay deterministic. `Staquia.create` and `Staquia.fromCharacters` have none unless it is passed; the presets have `"low"` (see above).
- The random digits come from SplitMix64, the same generator as the Rust library, seeded from `crypto.getRandomValues` (also on plain HTTP; `Math.random` where there is no crypto API). `noiseSeed(seed?)` replaces the seed: the same seed gives the same digits in both languages, for tests.
- New `CollisionRiskError` (`isCollisionRisk`, `position`, `random`): the random digits didn't fit whole, the position is valid but more likely to collide. `system.noise` tells the noise of a system and `system.isCollisionRisk(position)` checks a stored position.
- `IConfigurableNoise`: `system.deterministic()` creates positions without random digits until `system.noisy()`; `LexicalList` uses it to space positions again (`set`, `sort`, `rebalance`, `repair`) always with the same positions. `Staquia` also exposes `spread` and `stackRoom` (`ISpacer`).
- Internal modules: `NumberSystem` delegates `IForger` to its forger: a `DeterministicForger` or a `NoisyForger` (both only use the aggregates, neither holds the other). `INoiser` (`pollute`, `jitter`, `jitterBetween`, `isCollisionRisk`) and `ISpacer` (`spread`, used by `repair`), both on `IDigits`; new algorithms `add` and `divide`, `IComposer.floor` and `IComposer.ceil` (a position as an integer of a given width, rounded down or up), `IDigits.shrink` (the opposite of `extend`) and the `IDigits.length` getter (the digits between both bounds, mounted on the class from a property descriptor). A custom number class that implements `IDigits` from scratch (instead of extending `Digits`) needs `shrink` and `length`.

## V0.6.0

- **Presets:** `Staquia.alphabet()` (`!` + `a`-`z`, base 27, readable), `Staquia.ascii()` (printable ASCII without `'`, `\` and `` ` ``, base 90, nothing to escape), `Staquia.urlSafe()` (the URL safe base64 characters in code order, base 64) and `Staquia.base36()` (`0`-`9` + `a`-`z`, for case insensitive collations). Every preset, `Staquia.default()` included, takes optional `IPresetOptions` to change the lengths: `Staquia.urlSafe({ ln: 6 })`.
- **Character sets:** `Staquia.fromCharacters("0bcd...", ln, lz, fϰ)` creates a system from any set of characters sorted by their code, not only a range. A set whose digits are consecutive is the same system as that range, and its positions are compatible.
- **Fix:** the `ThresholdReachedError` message said "thereshold" and "character's length", and measured the length with the zeroes that complete the position. It now reads "reached the threshold" and uses `position.length`, like the checks.
- The documentation links of the README and the API reference open the site in JavaScript (`#view=get-started&lang=javascript`): the site keeps the page and the code language in its address.
- CI on GitHub Actions (types, tests and bundle) with `pnpm run tests:ci`, a terminal runner of every spec; the README has its badge and the npm, size, dependencies, types and license badges.

## V0.5.1

- **Fix:** `LexicalList.sort` changed the positions and the links one item at a time, so when the system ran out of room in the middle (a `"position"` error) the list was left half sorted with broken links (even `toArray` failed) and some of your objects already had new positions. Now the room for every position is verified first, with one addition of `ln` digits and no copy of the positions, and when there is none nothing is changed.
- Added `LexicalList.rebalance()`: spaces every position again keeping the current order, the same as `sort((a, b) => (a.position.less(b.position) ? -1 : 1))`. All or nothing like `sort`.
- **Fix:** `hasOverflow` and `isThresholdReached` measured the length of a position with the zeroes that complete it, while the functions that create positions don't count them. With a threshold close to `ln` they disagreed: `start()` returned `"mmmmm!"` without a `ThresholdReachedError` but `isThresholdReached` reported it. Now both use `position.length`, the length measured when the position was created.
- Added the `module` field to the `package.json` (pointing to the same `index.js`), so tools that don't read `exports` (like Bundlephobia) recognize the package as an ES module. Nothing changes for Node or modern bundlers.
- The README states the test port (`5681`).

## V0.5.0

> **_Warning:_** The `0.4.0` version published on npm was an unverified, unstable build and must **never** be used in production. Upgrade from `0.3.x` or `0.4.0` directly to `0.5.0`, everything below describes the changes from `0.3.4`.

- **Very important:** Now the library creates instances of objects that will never live inside this library avoiding any kind of possible dangling reference helping the garbage collector.
  Because of this many functions were affected as the `Position` object is now a simple data object that does not contain any logic but compare itself with other positions.

### Positions

- Now there is an explicit function to create the positions from strings called `forge`.
- Each system creates its own subclass of the position class (`Position` or the custom one passed in the options) holding the `string` representation of its positions. The positions still contain only data and keep no reference to the system.
- The `Position` instance needs the instance of the generated system from `Staquia` to get the `next`, `previous` or `core` values.
- A `Result` object (`Ok` or `Err`) is returned each time a position is created to control failures synchronously, the library does not throw.
- Once an instance of any kind is created in this library is up to the user when to stop using it or control when is out of scope.
- As a `Result` object is returned, the `next`, `previous` and `core` functions accept it as input to not clutter the user code unwrapping it many times. Once a result failed, the error will be dragged to each call and will not generate new `Position` instances.
- The main default export is the `Staquia` class and contains a `default` function that creates a staquia object with the default values.
- Increased the default `N` length from `4` to `5` and the default `Z` length from `12` to `15`.
- Now the positions instead of using the `valueOf` function contain better functions to compare like: `equal`, `less`, `lessOrEqual`, `greater`, `greaterOrEqual` and `compare`. This way making comparisons explicit.
- The `onThresholdReached` and `onOverflow` event handlers were removed in favor of synchronous checks: the failed `Result` contains a `ThresholdReachedError` or an `OverflowError`. The `IStaquiaOptions` no longer accepts them, and the `IOverflowHandler`, `OverflowHandler` and `ThresholdReachedHandler` types were removed.
- The `hasOverflow` and `isThresholdReached` functions of `Staquia` check a position synchronously with the same conditions as the errors.
- **Fix:** `hasOverflow` considered a position with exactly the max length (`ln + lz`) an overflow, while creating it only returned a `ThresholdReachedError`. Now an overflow is only a position bigger than the max length, as in the `OverflowError`.
- `next` and `previous` now fail with an `OverflowError` when `N` is already its last or first value. Before, the position wrapped around silently (e.g. the next of `zzzz` was `a!!!`), breaking the order.
- **Fix:** `next` and `previous` now keep the leading zeroes of `N` (e.g. the next of `!!!a` is `!!!b` instead of `b!!!`).
- **Fix:** `forge` with strings 2 or more characters shorter than `N` lost characters (e.g. `xy` was forged as `!x!!`), now `N` is padded with zeroes to the right (`xy!!`).
- **Fix:** Comparing positions with different `Z` lengths now matches their string order. Before, a longer `Z` was considered bigger (e.g. `mmmm!m` was greater than `mmmma`).
- **Fix:** `core` returned the wrong result when its `next` argument was a failed result, now the error is returned.
- **Fix:** Creating a system overwrote the shared `Position.prototype.toString`, so the last created system changed how the positions of every other system were printed (e.g. after `Staquia.default()` the position `mmmmm!` of an alphabet system was printed and saved as `¼¼¼¼¼!`). Now every system has its own class and the `Position` class (or the custom one) is never modified.
- Added the `SystemMismatchError`, returned by `next`, `previous` and `core` when a position was created by a system with a different configuration (`zero`, `first`, `last` or `ln`). Positions can be shared between systems with the same configuration.
- Added the `InvalidCharacterError`, returned by `forge` when the string contains a character that is not a digit of the system (the zero or a character from `first` to `last`). Before, any character was accepted and generated digits out of the system base (e.g. `¼` in an `a`-`z` system), producing invalid positions. Because of this, `LexicalList.set` rejects these positions, or repairs them with the `untrusted` option.
- The `IPositionError` type now includes the `SystemMismatchError` and the `InvalidCharacterError`. The `position` field is only present in the errors with a position, the `InvalidCharacterError` has the forged `string` and the `index` of the invalid character instead.
- The `constructor` of a position is now its system class, a subclass of `Position` (or of the custom class). `instanceof Position` keeps working.
- **Breaking:** The `IPositionResponse` type was renamed to `IPositionResult`, an alias of `Result<IPosition, IPositionError>`.

### Lexical list

- Added the `LexicalList` class, a doubly linked list that keeps the order of objects with an `id` and a `position` field and their positions in sync. Only the moved or added item changes its position.
- Added the `LexicalItem` class that wraps each object of the list.
- `push` and `unshift` add items at the end or at the start of the list, `head` and `tail` return the positions before the first item and after the last one.
- `move` verifies in constant time that the neighbors are adjacent, fails if a passed neighbor does not exist, and does nothing when the item is already in the requested place.
- `delete` and `move` support any kind of id, including falsy ones like `0` or `""`. Items with a `null`, `undefined` or repeated id are rejected.
- The selection is cleared when the selected item is deleted, or when the list is cleared or replaced.
- `set` returns a `Result` with the affected items (the ones whose position changed, so only these need to be saved) and the list. By default the items are trusted to be sorted by position and the order is verified. With the `untrusted` option the items are sorted and repeated, empty or invalid positions are repaired. Nothing is changed when it fails.
- `sort` returns the affected items and the sorted items, it can be used to space the positions again after a threshold or overflow error.
- Added the `LexicalError` class with a `type` field: `not-found`, `not-adjacent`, `position`, `invalid-id`, `duplicate-id`, `not-ordered` and `map-overflow`.

### Exports

- **Breaking:** The library is shipped only as an ES module. The `CommonJS` and `UMD` builds and the `staquia/esm`, `staquia/cjs` and `staquia/umd` subpaths were removed, import the library from `staquia`.
  - CommonJS projects can still `require("staquia")` with Node `20.19` or newer (the default export is in the `default` field).
  - Browsers can import it from a CDN with `<script type="module">` (e.g. `https://cdn.jsdelivr.net/npm/staquia/+esm`).
  - Shipping a single format avoids loading two copies of the library, where `instanceof` checks of the errors would fail.
- The package requires Node `20.19` or newer.
- The `LexicalList`, `LexicalItem`, `LexicalError`, `OverflowError`, `ThresholdReachedError`, `SystemMismatchError`, `InvalidCharacterError`, `Ok` and `Err` classes and the `Result`, `Item`, `IPositionError` and `LexicalErrorType` types are now exported.

### Project

- A _Test Framework_ was built for this project removing the need to use `Mocha`.
- All dependencies from the library were removed and many others for development to make the library portable.
- Migrating all code to implement `interfaces` that can be shown in the documentation for more readability on how to use the project.
- The README was rewritten, including how to store the positions in a database with a binary collation (e.g. `COLLATE "POSIX"` in PostgreSQL).

## V0.4.0

- **Unstable:** an unverified build published by mistake. It must not be used in production, its changes are released and verified in [0.5.0](#V0.5.0).

## V0.3.4

- Naming `umd` to `staquia` removing special characters like `-` to be able to use the library with no need to use the global `this` as prefix.
- Fixing special imports to be able to import like `umd`, `esm` and `cjs`. Now any of the imports works with typescript.
- Mentionning in the readme the `guardex` dependency.
