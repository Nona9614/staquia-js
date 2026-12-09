<img src="https://nona9614.github.io/staquia/brand/staquia.svg" alt="" width="72" align="right" />

# Staquia

[![npm](https://img.shields.io/npm/v/staquia.svg)](https://www.npmjs.com/package/staquia)
[![CI](https://github.com/Nona9614/staquia-js/actions/workflows/ci.yml/badge.svg)](https://github.com/Nona9614/staquia-js/actions/workflows/ci.yml)
[![bundle size](https://img.shields.io/bundlephobia/minzip/staquia)](https://bundlephobia.com/package/staquia)
![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)
![types](https://img.shields.io/badge/types-included-blue.svg)
[![license](https://img.shields.io/npm/l/staquia.svg)](LICENCE)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/Nona9614/staquia-js/tree/master/examples/basics?file=src%2Fmain.ts)

Staquia is a configurable, zero dependency, lexicographic **position** algorithm. It solves the reinsertion and sorting problem of long lists: every item stores a short `string` position, and sorting those strings gives the order of the list.

When an item is moved, only **its own** position changes, the surrounding items never need to be updated. This makes it ideal for lists and tables stored in a database, where reordering one row should mean writing one row.

To have a full detailed explanation you can go to the [documentation site](https://nona9614.github.io/staquia/#view=get-started&lang=javascript), and every class and function is in the [API reference](https://nona9614.github.io/staquia-js/api/index.html).

<!-- stq:begin libraries -->
This library is the JavaScript version of Staquia, which exists in seven languages. For the same system and operations all of them create **the same positions**, so a JavaScript app can share its rows with a server in any of the other languages. JavaScript is the reference: the other libraries replay more than 50,000 operations recorded with it and assert the same strings.

| Language | Package | Latest version |
| -------- | ------- | -------------- |
| JavaScript (this one) | [staquia on npm](https://www.npmjs.com/package/staquia) | [![latest JavaScript version](https://img.shields.io/npm/v/staquia?label=npm)](https://www.npmjs.com/package/staquia) |
| Rust | [staquia on crates.io](https://crates.io/crates/staquia) | [![latest Rust version](https://img.shields.io/crates/v/staquia?label=crates.io)](https://crates.io/crates/staquia) |
| Python | [staquia on PyPI](https://pypi.org/project/staquia/) | [![latest Python version](https://img.shields.io/pypi/v/staquia?label=PyPI)](https://pypi.org/project/staquia/) |
| C# | [Staquia on NuGet](https://www.nuget.org/packages/Staquia) | [![latest C# version](https://img.shields.io/nuget/v/Staquia?label=NuGet)](https://www.nuget.org/packages/Staquia) |
| Java | [io.github.nona9614:staquia on Maven Central](https://central.sonatype.com/artifact/io.github.nona9614/staquia) | [![latest Java version](https://img.shields.io/maven-metadata/v?metadataUrl=https%3A%2F%2Frepo1.maven.org%2Fmaven2%2Fio%2Fgithub%2Fnona9614%2Fstaquia%2Fmaven-metadata.xml&label=Maven%20Central)](https://central.sonatype.com/artifact/io.github.nona9614/staquia) |
| Swift | [staquia-swift (Swift Package Manager)](https://github.com/Nona9614/staquia-swift) | [![latest Swift version](https://img.shields.io/github/v/tag/Nona9614/staquia-swift?sort=semver&label=tag)](https://github.com/Nona9614/staquia-swift) |
| Go | [github.com/Nona9614/staquia-go](https://pkg.go.dev/github.com/Nona9614/staquia-go) | [![latest Go version](https://img.shields.io/github/v/tag/Nona9614/staquia-go?sort=semver&label=tag)](https://pkg.go.dev/github.com/Nona9614/staquia-go) |
<!-- stq:end libraries -->

- [Installation](#installation)
- [Quick start](#quick-start) (and [examples to try in the browser](#try-it-in-the-browser))
- [How positions work](#how-positions-work)
- [Creating a system](#creating-a-system) (and [presets](#presets))
- [Positions](#positions)
- [Results and errors](#results-and-errors)
- [Lexical list](#lexical-list)
- [Storing positions in a database](#storing-positions-in-a-database)
- [Running the tests](#running-the-tests)

## Installation

```bash
npm install staquia
```

The library is shipped only as an ES module.

```js
import Staquia, { LexicalList } from "staquia";
```

`Staquia` is also a named export, so `import { Staquia, LexicalList } from "staquia"` and `import { type Staquia } from "staquia"` work too.

Or import it directly from a CDN in the browser:

```html
<script type="module">
  import Staquia, { LexicalList } from "https://cdn.jsdelivr.net/npm/staquia@{version}/+esm";
</script>
```

## Quick start

```js
import Staquia, { LexicalList } from "staquia";

// The number system that generates the positions (see "Presets")
const system = Staquia.alphabet();

// Any object with an `id` and a `position` field can be stored
const list = new LexicalList(system);
const tasks = [
  { id: 1, title: "Write", position: "" },
  { id: 2, title: "Review", position: "" },
  { id: 3, title: "Publish", position: "" },
];
// Every operation returns a Result: `expect` what can only fail by a bug (here, a repeated id)
for (const task of tasks) list.push(task).expect("a new id");
// tasks positions: "mmmmm", "mmmmn", "mmmmo", each with a random letter, like "mmmmmg", "mmmmnl", "mmmmod"

// Moves the task 3 between the tasks 1 and 2
const moved = list.move(3, 1, 2);
if (moved.ok) {
  // Only the task 3 changed, like "mmmmmwz": save only this row
  console.log(moved.value.position.toString());
} else {
  // A move can fail when its gap has no room left: handle it (see "Repairing a gap")
  console.error(moved.error.message);
}
```

The `position` field of your objects is always kept in sync, so after any operation the object itself can be saved. The presets end every new position with a random digit (the low noise), so two users moving an item into the same place at the same time don't get the same position (see [Concurrent edits](#concurrent-edits-noise)). `Staquia.alphabet({ noise: "off" })` (a `Result`, as it has options) gives the same positions every time: `"mmmmm!"`, `"mmmmn!"`, `"mmmmo!"` and `"mmmmmn"` above.

### Try it in the browser

Three small examples run in StackBlitz, nothing to install (they use the latest `staquia` from npm, sources in [`examples/`](https://github.com/Nona9614/staquia-js/tree/master/examples)):

- [Positions in five minutes](https://stackblitz.com/github/Nona9614/staquia-js/tree/master/examples/basics?file=src%2Fmain.ts): positions as plain strings, at either end and between two rows.
- [Drag and drop](https://stackblitz.com/github/Nona9614/staquia-js/tree/master/examples/drag-and-drop?file=src%2Fmain.ts): a SortableJS list that saves one row per move.
- [A full gap](https://stackblitz.com/github/Nona9614/staquia-js/tree/master/examples/full-gap?file=src%2Fmain.ts): moves into the same gap until `move` returns an `Err`, then `repair`.

## How positions work

A position is a string with two sections:

```
 mmmmm  n
└──N──┘ └Z┘
```

- **`N`** has a **fixed size** (`ln` characters). It works like a short integer, so `next` and `previous` simply add or remove one, which is fast and keeps positions short.
- **`Z`** has a **flexible size** (up to `lz` characters). It works like the decimals of a number: when there is no room left between two positions, `core` calculates a new character and extends `Z`, giving the position a new life without touching its neighbors.

Repeated reinsertions in the same gap make `Z` longer. To avoid running out of room the system has two limits:

| Limit                 | When                                                                                 | Meaning                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| **Threshold reached** | The position length reaches `lϰ`, calculated from the factor `fϰ`                    | The positions in that area are getting long, it is time to space them again.                  |
| **Overflow**          | The position length is bigger than `ln + lz`, or `N` has no `next`/`previous` value  | There is no valid position, the positions must be spaced again before inserting.              |

Spacing the positions again is done repairing the area around the item (see [`repair`](#repairing-a-gap)), or rebalancing the whole list (see [`rebalance`](#sorting-and-rebalancing)).

## Creating a system

```js
import Staquia from "staquia";

const system = Staquia.create(
  "!", // zero: the character used as the zero digit
  "a", // first: the first character of the digits
  "z", // last: the last character of the digits
  5, // ln: the fixed length of the N section
  15, // lz: the maximum length of the Z section
  0.15, // fϰ: from 0 to 1, how close to the maximum length the threshold is reached
).expect("a valid system");

// Or use the default system: Staquia.create("!", "°", "ұ", 5, 20, 0.15, { noise: "low" })
const defaults = Staquia.default();
```

`create` returns a `Result`: a `CreateError` when the configuration breaks a rule. A configuration written by hand can only fail by a bug, so `expect` it with the reason it is valid; one that comes from your settings or your users, check it:

```js
const result = Staquia.create("!", "a", "z", settings.ln, settings.lz, 0.15);
if (!result.ok) console.error(result.error.message); // "The lengths must be ln >= 1, lz >= 1 and ln + lz <= 32 (got ln = 0, lz = 15)."
```

The digits are every character from `first` to `last` (in unicode order) plus the `zero`, so the example above is a 27th base number system. The characters must follow these rules:

- `zero` must be smaller than `first`, and `first` smaller than or equal to `last`, by their unicode value.
- Use characters from the [Basic Multilingual Plane](https://en.wikipedia.org/wiki/Plane_(Unicode)#Basic_Multilingual_Plane) (up to `U+FFFF`), so JavaScript, UTF-8 and UTF-16 compare them in the same order.
- `ln` and `lz` are whole numbers of at least `1`, with `ln + lz` at most `32`, and `fϰ` is from `0` to `1`.
- With noise, `lz` must leave 2 digits for the order: at least `3` with `"low"` and `4` with `"high"`.

The same rules as the Rust and Python libraries, with the same `CreateError` messages.

### Presets

Ready to use systems, no parameters to choose: `Staquia.urlSafe()` returns the system and never fails. Each one takes optional lengths and noise, and then returns a `Result`, as the options may break a rule: `Staquia.urlSafe({ ln: 6 }).expect("a valid system")`. Every preset has **low noise** by default (one random digit at the end of every new position, see [Concurrent edits](#concurrent-edits-noise)); `{ noise: "off" }` gives the start positions of the table every time. `Staquia.create` and `Staquia.fromCharacters` have no noise unless it is passed.

| Preset | Characters | Base | Start (`noise: "off"`) | Pick it when |
| ------ | ---------- | ---- | ----- | ------------ |
| `Staquia.ascii()` | `!` + printable ASCII from `#` to `~` without `'`, `\` and `` ` `` | 90 | `PPPPP!` | you want plain ASCII: the most compact per byte, nothing to escape in JSON, SQL or logs |
| `Staquia.urlSafe()` | `-`, `0`-`9`, `A`-`Z`, `_`, `a`-`z` | 64 | `VVVVV-` | positions go in URLs, file names or HTML ids |
| `Staquia.base36()` | `0`-`9`, `a`-`z` | 36 | `iiiii0` | the column is case insensitive (MySQL's default) or keys must be alphanumeric |
| `Staquia.alphabet()` | `!` + `a`-`z` | 27 | `mmmmm!` | you want to read them in logs and docs (every example here uses it) |
| `Staquia.default()` | `!` + `°` to `ұ` | 1027 | `ʰʰʰʰʰ!` | the shortest in characters (PostgreSQL `varchar(n)` counts characters) |

The characters of `urlSafe` are the ones of URL safe base64, but sorted by their code instead of the base64 order: positions are sort keys, not encoded data, so they keep the order a database compares them in.

Any other set of characters works too, not only a range: `Staquia.fromCharacters(characters, ln, lz, fϰ)` takes the zero followed by every digit, sorted by their code.

```js
// The digits without the vowels: "0" is the zero, base 22
const system = Staquia.fromCharacters("0bcdfghjklmnpqrstvwxyz", 5, 15, 0.15).expect("a valid system");
```

### Using several systems

An application can create as many systems as it needs, for example one with ASCII characters for keys used in URLs and the default one for a database, or the old and the new configuration while migrating the positions. Each system prints its positions with its own characters, creating a new system never affects the existing ones.

Positions can only be used by systems with the same configuration (the same `zero`, `first`, `last` and `ln`), as only then their digits have the same meaning. Passing a position from another system to `next`, `previous` or `core` fails with a `SystemMismatchError`:

```js
const alphabet = Staquia.alphabet();
const digits = Staquia.create("#", "0", "9", 5, 15, 0.15).expect("a valid system");

alphabet.next(digits.start()); // Fails with a SystemMismatchError

// Systems with the same configuration share their positions
const copy = Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system");
copy.next(alphabet.start()); // "mmmmn!"
```

### Custom classes

The classes used to create the positions and their numbers can be replaced passing them as options, for example to add your own methods to the positions:

```js
import Staquia, { Position } from "staquia";

class JsonPosition extends Position {
  // Serializes the position as its string instead of its internal digits
  toJSON() {
    return this.toString();
  }
}

const system = Staquia.create("!", "a", "z", 5, 15, 0.15, { position: JsonPosition }).expect("a valid system");
const start = system.start().value;

start instanceof JsonPosition; // true
JSON.stringify({ id: 1, position: start }); // '{"id":1,"position":"mmmmm!"}'
```

| Option     | Default    | Requirements                                                                                     |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------ |
| `position` | `Position` | A class implementing `IPosition`, extending `Position` is the simplest way.                      |
| `number`   | `Digits`   | A class implementing `IDigits`, it stores the digits of the `N` and `Z` sections of a position. Extending `Digits` is the simplest way (it already has every method and the `length` getter). |

The class passed is never modified: each system creates its own subclass of it, where the string representation of its positions is defined. Because of this the `constructor` of a position is that subclass (`instanceof` works as usual), and the same class can be passed to many systems.

### Migrating to a new configuration

To migrate the positions to a new configuration, read the rows sorted by their old position, clear their positions and load them in a list of the new system with the `untrusted` option. Every row is given a new position keeping the same order:

```js
// rows: SELECT * FROM tasks ORDER BY position
const list = new LexicalList(newSystem);
const result = list.set(
  rows.map((row) => ({ ...row, position: "" })),
  { untrusted: true },
);
// result.value[0] contains every row with its new position, save all of them
```

> **_Note:_** All of the following examples use the `system` from the beginning of this section.

## Positions

Every function that creates a position returns a [`Result`](#results-and-errors).

```js
const start = system.start(); // "mmmmm!" the middle of N, with room on both sides
const next = system.next(start); // "mmmmn!"
const previous = system.previous(start); // "mmmml!"
const core = system.core(start, next); // "mmmmmn" a position between both

// Creates a position from its string, N is padded with zeroes to the right
const xy = system.forge("xy"); // "xy!!!!"

// Every character must be a digit of the system (the zero or from first to last)
const invalid = system.forge("abC"); // Fails with an InvalidCharacterError at the index 2
```

The functions `next`, `previous` and `core` accept either a position or a result, so calls can be chained without unwrapping them. Once a result fails, the error is passed along and no new positions are created.

```js
const result = system.next(system.next(system.start()));
if (result.ok) console.log(result.value.toString()); // "mmmmo!"
```

Positions are compared with explicit functions, which always agree with the order of their strings:

```js
const a = system.forge("mmmmm!m").value;
const b = system.forge("mmmmn").value;

a.compare(b); // "less" (also "equal" or "greater")
a.less(b); // also: lessOrEqual, greater, greaterOrEqual, equal
a.toString(); // "mmmmm!m"
```

A position is an object, so it never equals a string (`a === "mmmmm!m"` is `false`): compare `a.toString() === "mmmmm!m"`.

## Results and errors

The library does not throw, every operation that may fail returns a `Result` (only `expect` and `unwrap` throw, when you call them on an error):

```js
const result = system.next(system.forge("zzzzz"));
if (result.ok) {
  result.value; // The position
} else {
  result.error; // The error
}
```

| Error                   | Returned by                         | Meaning                                                                                  |
| ----------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| `ThresholdReachedError` | Position functions                  | The position is valid but long, `error.position` contains it. Space the positions again. |
| `CollisionRiskError`    | Position functions                  | The random digits of the noise didn't fit whole: the position is valid but more likely to collide, `error.random` tells how many fit. |
| `OverflowError`         | Position functions                  | There is no valid position, `error.position` contains the position that failed.         |
| `SystemMismatchError`   | `next`, `previous` and `core`       | The position was created by a system with a different configuration.                    |
| `InvalidCharacterError` | `forge`                             | The string contains a character that is not a digit, `error.index` tells which one.      |
| `LexicalError`          | `LexicalList` and `LexicalItem`     | An operation over the list failed, `error.type` tells the reason (see below).            |
| `CreateError`           | `create`, `fromCharacters`, presets with options | The configuration breaks a rule (see [Creating a system](#creating-a-system)), `error.type` tells which. |

```js
import { OverflowError } from "staquia";

const result = system.next(system.forge("zzzzz"));
if (!result.ok && result.error instanceof OverflowError) {
  // N is already the last value, the positions must be spaced again
}
```

#### `expect` and `unwrap`

When a failure can only be a bug in your code, like a configuration written by hand, `result.expect("why it can't fail")` returns the value or throws an `Error` with your message, followed by the message of the error, and the error as its `cause`. `result.unwrap()` throws the error itself without saying why it was not expected: a last resort for scripts and tests. In an app, check `ok` and handle the error: the errors tell what failed and how to fix it, which is lost when every result is unwrapped.

```js
const system = Staquia.create("!", "a", "z", 5, 15, 0.15).expect("a valid system"); // the quick path, for what is certain

const next = system.next(position); // a position can run out of room: handle it
if (!next.ok) repair();
```

#### Helpers

`Ok` and `Err` have the same helpers, named like Rust's, so they can be called on a `Result` without checking `ok` first. Each one runs on its own side and returns the result as it is on the other:

| Helper                           | On `Ok`                             | On `Err`                                      |
| -------------------------------- | ----------------------------------- | --------------------------------------------- |
| `map(fn)`                        | changes the value                   | returns the same error                        |
| `mapErr(fn)`                     | returns the same value              | changes the error, like into one of your app  |
| `andThen(fn)`                    | calls the next operation that can fail | returns the same error, `fn` is not called |
| `orElse(fn)`                     | returns the same value              | recovers with an operation that can fail      |
| `unwrapOr(fallback)`             | the value                           | `fallback`, without throwing                  |
| `unwrapOrElse(fn)`               | the value                           | what `fn` makes from the error                |
| `isOkAnd(fn)`, `isErrAnd(fn)`    | `fn(value)`, `false`                | `false`, `fn(error)`                          |
| `inspect(fn)`, `inspectErr(fn)`  | calls `fn` with the value, returns the same result | calls `fn` with the error, returns the same result |

```js
import Staquia, { OverflowError } from "staquia";

const text = system.next(position).map((next) => next.toString()).unwrapOr(""); // the string, or "" on an error
const second = system.start().andThen((first) => system.next(first)); // stops at the first error
if (system.next(position).isErrAnd((error) => error instanceof OverflowError)) repair();
const settings = Staquia.create(...options).mapErr((error) => new SettingsError(error.message));
```

TypeScript keeps both types through the chain: `andThen` returns the errors of both steps, `mapErr` the new error type.

#### Your own `Result`

`Result` is a shape, the interfaces `IOk` and `IErr`, which the `Ok` and `Err` classes implement. So an app with its own `Result` classes uses staquia's results without converting them:

- `andThen` and `orElse` accept any result with an `ok` property, like your own `Ok` and `Err`.
- A staquia result fits your `Result` type when that type is also a shape: interfaces like `IOk` and `IErr` (they may list only the members you use), implemented by your classes. A type made of the classes themselves doesn't work, as a class with private fields only accepts its own instances.

```ts
// your app: the type is a shape, the classes keep their private fields
interface IOk<T> { readonly ok: true; readonly value: T; inspectErr(fn: (error: never) => void): this }
interface IErr<E> { readonly ok: false; readonly error: E; inspectErr(fn: (error: E) => void): this }
type Result<T, E> = IOk<T> | IErr<E>;

const tail: Result<IPosition, LexicalError> = list.tail(); // a staquia result, as it is
```

Check a result with `ok`, not with `instanceof`: `ok` works on every result, `instanceof Ok` only on the ones created by that same class.

There are no event handlers for the overflow or the threshold: every failure is returned and checked synchronously, in the same place it happens. To check a position you already have, the system also exposes the same conditions:

```js
system.isThresholdReached(position); // Its length reached the threshold lϰ
system.hasOverflow(position); // Its length is bigger than ln + lz
```

Both compare `position.length`, the length measured when the position was created, the same one the errors use. It doesn't count the zeroes that complete the string: the start position `"mmmmm!"` has a length of `5`.

## Lexical list

`LexicalList` is a doubly linked list that keeps the order of your objects and their positions in sync. Each object must have an `id` (never `null` or `undefined`) and a `position` string.

```ts
import Staquia, { LexicalList } from "staquia";

interface Task {
  id: number;
  title: string;
  position: string;
}

const list = new LexicalList<number, Task>(system);
```

### Adding, moving and deleting

```js
list.push(task); // Adds the item at the end
list.unshift(task); // Adds the item at the start
list.move(id, previousId, nextId); // Moves the item between two adjacent items
list.move(id, undefined, firstId); // Moves the item to the start
list.move(id, lastId, undefined); // Moves the item to the end
list.delete(id); // Removes the item
```

- `push`, `unshift` and `move` return the affected item, which is the **only** one that needs to be saved.
- `move` verifies that `previousId` and `nextId` are adjacent (ignoring the moved item), moving an item to its current place does nothing.
- If a position can't be generated (threshold or overflow), the operation fails with a `"position"` error and the list is not changed.

### Reading

```js
list.size; // Number of items
list.first(); // First item
list.last(); // Last item
list.find(id); // Item by id
list.at(index); // Result with the item at the index
list.toArray(); // Result with all the items in order
list.head(); // Result with the position before the first item
list.tail(); // Result with the position after the last item
list.select(id); // Marks an item as selected
list.selected(); // The selected item (cleared when it is deleted)
```

Each item exposes its `id`, its `position`, and the ids of its `previous` and `next` items.

### Loading items

`set` replaces the content of the list, it is meant to load the items from a database. It returns the items whose position changed (only these need to be saved) and the list itself.

```js
// Trusted (default): the rows are already sorted by position
const result = list.set(rows);
if (result.ok) {
  const [affected, list] = result.value; // affected is always empty
}
```

By default the rows are **trusted**: they are linked in the same order they come and no position is changed. The order is still verified (one comparison per item), so if the rows are not sorted it fails with a `"not-ordered"` error instead of building a broken list. An empty or invalid position (e.g. with characters that are not digits of the system, or too long) fails with a `"position"` error.

When the data can't be trusted use the `untrusted` option, the rows are sorted by position and the invalid ones repaired:

```js
const rows = [
  { id: 1, position: "ccccc" },
  { id: 2, position: "aaaaa" },
  { id: 3, position: "aaaaa" }, // Repeated position
  { id: 4, position: "" }, // Missing position
];

const result = list.set(rows, { untrusted: true });
if (result.ok) {
  const [affected] = result.value;
  // Order: 2, 3, 1, 4
  // Affected: 3 ("bbbbb!") and 4 ("ccccd!"), save only these rows
}
```

- Sorting never changes a valid position, it only changes the order of the items.
- Repeated positions keep the first one, the others are given new positions right after it.
- Empty or invalid positions (e.g. with characters of another system) are given new positions at the end, in the incoming order.
- If there is no room to repair them, every position is spaced again from the start.

In both modes `null`, `undefined` or repeated ids fail with an error, and when any error is returned neither the list nor your objects are changed.

### Sorting and rebalancing

`sort` orders the items with a compare function and spaces every position again from the start. `rebalance` does the same keeping the current order, useful after a threshold or overflow error. Both return the affected items (the ones whose position changed) and the items in their new order.

```js
// Sorts by any criteria of the items (id, position, previous or next)
list.sort((a, b) => a.id - b.id);

// Spaces the positions again keeping the current order
const result = list.rebalance();
if (result.ok) {
  const [affected] = result.value; // Save these rows
}
```

Both are all or nothing: the room for every position is verified before anything changes, so when the system has no room for every item a `"position"` error is returned and neither the list nor your objects are changed.

### Repairing a gap

`rebalance` changes almost every position of the list. When a `move` fails with a `"position"` error, `repair` spaces again only the positions around that item, keeping the order: the item and `reach` items on each side of it (`LexicalList.DEFAULT_REACH`, `8`, by default) get new positions spread evenly between the two items around them, which don't change.

```js
const moved = list.move(id, previous, next);
if (!moved.ok && moved.error.type === "position") {
  const repaired = list.repair(previous);
  if (repaired.ok) {
    const affected = repaired.value; // Save these rows, usually 17 or fewer
    list.move(id, previous, next); // Fits again
  }
}

// Starts with 32 items on each side
list.repair(previous, 32);
```

`repair` takes any item next to the full gap: the item before it, or the one after it when the move goes to the top and there is no item before it (`list.repair(previous ?? next)`).

- The new positions are as short as possible, at most two digits longer than `N`. When the items don't fit in that length the reach is doubled and it tries again, so a crowded area takes a few more items.
- A window that reaches the start or the end of the list stacks its positions from the other side, and one that covers the whole list is a `rebalance`.
- It returns only the items whose position changed. Like `rebalance` it is all or nothing: the positions are computed before anything changes, and `"not-found"` is returned when there is no item with the id.

### List errors

Every `LexicalError` contains a `type` field:

| Type             | Reason                                                                               |
| ---------------- | ------------------------------------------------------------------------------------ |
| `"not-found"`    | The item, or a neighbor passed to `move`, does not exist in the list.                |
| `"not-adjacent"` | The neighbors passed to `move` are not adjacent, or the item is its own neighbor.    |
| `"position"`     | A position could not be generated (threshold or overflow), or is empty or invalid.   |
| `"invalid-id"`   | An item with a `null` or `undefined` id.                                             |
| `"duplicate-id"` | An item with an id that already exists in the list.                                  |
| `"not-ordered"`  | `set` received rows that are not sorted by position, use the `untrusted` option.     |
| `"map-overflow"` | The list structure is corrupted.                                                     |

## Concurrent edits (noise)

When two clients move an item into the same gap at the same time, without noise both get the **same** position and the unique constraint of the database rejects one of the writes. With `noise` every new position ends with random digits, so both writes succeed. The presets have `"low"` noise by default; `Staquia.create` and `Staquia.fromCharacters` have none unless it is passed:

```js
import Staquia from "staquia";

const system = Staquia.default({ noise: "high" }).expect("a valid system");
```

| Noise              | Random digits | Collision odds of two clients (default system) | Moves into one gap (default system) |
| ------------------ | ------------- | ---------------------------------------------- | ----------------------------------- |
| `"off"` (`create`) | 0             | always the same position                       | 160 to 176                          |
| `"low"` (presets)  | 1             | 1 in 1,026                                     | about 100 to 158                    |
| `"high"`           | 2             | 1 in about a million                           | about 98 to 150                     |

- The two items keep an arbitrary but **stable** order: the strings never change, so every client and every `ORDER BY` sees the same one.
- Positions still sort as **plain strings** (`COLLATE "C"`): the random digits never make a position pass its neighbor, and a position never ends with the zero.
- A collision needs the same gap, the same moment (before the clients see each other's writes) and the same random digits: with `k` clients about `k(k-1)/2 / (base^(r-1) * (base-1))`. Systems with a small base have higher odds (`alphabet` with `"high"`: 1 in 702), and the unique constraint catches the rest: that client retries.
- The digits are taken from `lz`, so fewer moves fit into the same gap (measured above, depending on the direction of the moves). When they don't fit whole a `CollisionRiskError` is returned with the valid position (after the threshold, before the overflow): `repair` the list.
- Only `start`, `next`, `previous` and `core` (and so `push`, `unshift` and `move`) are noisy. `rebalance`, `sort`, `set` and `repair` stay deterministic.
- `system.isCollisionRisk(position)` tells whether a stored position is too long for the random digits to fit whole after it.

### The randomizer

The random digits come from **SplitMix64**, built into the library (no option to replace it, no dependency), the same generator as the Rust library:

- **Enough for the noise, not for secrets.** It is not a cryptographic generator and doesn't need to be: positions are not secrets, the noise only has to make two clients draw different digits. SplitMix64 has 64 bits of state, passes the BigCrush statistical tests and needs a few integer operations per digit.
- **Seeded once per page, worker or process** from `crypto.getRandomValues`, which also works on plain HTTP (it is not limited to secure contexts like `crypto.subtle`), or from `Math.random` where there is no crypto API. You never need to seed it.
- **The same in both languages:** `noiseSeed(42)` gives the same digits on every run, and the same positions in JavaScript and Rust, for tests. `noiseSeed()` takes a new seed from the platform.
- Never give every client the same seed (a constant or the clock), or they all draw the same digits and collide again.

## Storing positions in a database

<!-- stq:begin database -->
Store the position in a text column and always read the rows `ORDER BY position`. The database **must compare the positions byte by byte** (a binary collation), otherwise its order won't match the library order: many collations ignore symbols like the `!` zero, or the letter case.

| Database   | Binary collation                                            |
| ---------- | ----------------------------------------------------------- |
| PostgreSQL | `COLLATE "C"` or `COLLATE "POSIX"`                          |
| MySQL      | `utf8mb4_bin`                                               |
| SQL Server | `Latin1_General_100_BIN2_UTF8` (or any `_BIN2` collation)   |
| SQLite     | `BINARY` (the default)                                      |
| MongoDB    | The default string comparison, without a `collation` option |

```sql
-- PostgreSQL
CREATE TABLE tasks (
  id       serial PRIMARY KEY,
  list_id  integer NOT NULL,
  title    text NOT NULL,
  position varchar(25) COLLATE "C" NOT NULL,
  -- One position per list, checked at the end of the transaction
  CONSTRAINT tasks_position UNIQUE (list_id, position) DEFERRABLE INITIALLY DEFERRED
);
```

`varchar(25)` holds every position of the presets. Check the collation once when you create the table: `SELECT collation_name FROM information_schema.columns WHERE table_name = 'tasks' AND column_name = 'position'` must name a binary collation (empty means the database default, which is rarely binary). A wrong collation fails late, at the first position with a `!`: loading the rows returns a `"not-ordered"` error that shows both positions. the `untrusted` option would hide it and rewrite positions on every load, so fix the collation instead.

Only PostgreSQL can defer the unique check to the end of the transaction. SQLite (drop `COLLATE` and `DEFERRABLE`, keep a plain `UNIQUE (list_id, position)`), MySQL and SQL Server check it row by row or statement by statement, so a `repair` or `rebalance` saved row by row can fail: a new position may still belong to a row saved a moment later. Save those rows in two steps in the same transaction: first `UPDATE tasks SET position = CONCAT(' ', id) WHERE id IN (...)` (on SQLite write `' ' || id`: `CONCAT` only exists since SQLite 3.44), then the new positions.

Two users who move items into the same gap at the same time can get the same position (noise makes it rare). The unique constraint rejects the second write: roll back, read the rows again and repeat the move with the new neighbors.

Read the rows `ORDER BY position` into a list with `set(rows)`, and save only the rows each operation returns. A new row has no id until the `INSERT`, so take its position first, `list.tail()` for the end or `list.head()` for the top, and let the database give the id: `INSERT INTO tasks (list_id, title, position) VALUES (...) RETURNING id`. The [Database chapter](https://nona9614.github.io/staquia/#view=database&lang=javascript) has the tables for SQLite, MySQL and SQL Server, the ORM recipes and how to migrate an integer order column.
<!-- stq:end database -->

## Running the tests

The project is developed with **pnpm only** (for its supply-chain checks, and because it doesn't run the install scripts of dependencies unless they are allowed in `pnpm-workspace.yaml`). Install the dependencies from the lockfile:

```bash
pnpm install --frozen-lockfile
```

The project uses its own test framework with a web report, served on the port `5681`. Set it in a `.env` file at the root of the project (add `VERBOSE=true` to log the errors in the console):

```bash
# .env
PORT=5681
```

Then run:

```bash
pnpm run tests
```

And open `http://localhost:5681` to see the report, where the tests are grouped by spec and by group.
