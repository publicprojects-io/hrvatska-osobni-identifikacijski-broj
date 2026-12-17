# hrvatska-osobni-identifikacijski-broj-with-swift

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in Swift.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Swift twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

## Introduction

Eleven-digit code: ten randomly assigned digits with no information about the holder, followed by an ISO 7064 MOD 11,10 check digit. OIB is unique, unchangeable, and unrepeatable, and is the permanent identification code of every Croatian citizen and every legal person headquartered in Croatia.

**Where to find it:** Croatian national identity card (Osobna iskaznica), passport, driving licence, tax records (Porezna uprava lookup), and most personal documents.

| | |
|---|---|
| Country | Croatia (Hrvatska), ISO 3166 code `HR` |
| Identifier | Personal Identification Number (OIB) |
| Native name | Osobni identifikacijski broj (OIB) |
| Check digit | yes, verified by this package |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

Swift Package Manager, in `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj.git", from: "0.1.0"),
],
targets: [
    .target(name: "MyApp", dependencies: [
        .product(name: "PublicProjectsHrvatskaOsobniIdentifikacijskiBroj", package: "hrvatska-osobni-identifikacijski-broj-with-swift"),
    ]),
]
```

The package needs Swift 5.9 or later and imports nothing, not even Foundation, so it builds on macOS 10.15+, iOS 13+, tvOS 13+, watchOS 6+, Linux and Windows. Import it as `import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj`; the module is named `PublicProjectsHrvatskaOsobniIdentifikacijskiBroj` and the type `HrvatskaOsobniIdentifikacijskiBroj`, so they never shadow each other, and it can be used alongside the other identifier packages of this family.

## Quick start

```swift
import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj

// A well-formed value passes.
HrvatskaOsobniIdentifikacijskiBroj.validate("69435151530") // nil
HrvatskaOsobniIdentifikacijskiBroj.isValid("69435151530") // true

// A malformed value fails with the rule it broke.
HrvatskaOsobniIdentifikacijskiBroj.validate("§9435151530") == .characters // true
```

## Tutorial

### 1. Validate what the user typed

```swift
import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj

let typed = "69435151530"
if HrvatskaOsobniIdentifikacijskiBroj.validate(typed) == nil {
    // Accept the value.
    print("accepted")
}
// Prints:
// accepted
```

### 2. Tell the user what is wrong

```swift
import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj

func message(_ error: ErrorKind) -> String {
    switch error {
    case .characters:
        return "This number contains characters that are not allowed."
    case .length:
        return "This number has the wrong number of characters."
    case .checksum:
        return "This number looks mistyped: its check digit does not match."
    case .date:
        return "The date of birth in this number is not a real date."
    case .structure:
        return "This number does not follow the issuing rules."
    }
}

if let error = HrvatskaOsobniIdentifikacijskiBroj.validate("§9435151530") {
    print(message(error))
}
// Prints:
// This number contains characters that are not allowed.
```

### 3. Keep the validated value

```swift
import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj

let id = try HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530")
print(id)
print("stored \(id.value.count) characters")
// Prints:
// 69435151530
// stored 11 characters
```

### 4. Normalize before storing

```swift
import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj

print(HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530"))
// Prints:
// 69435151530
```

### 5. Check many values at once

```swift
import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj

let inputs = ["69435151530", "§9435151530", ""]
let accepted = inputs.filter { HrvatskaOsobniIdentifikacijskiBroj.isValid($0) }
print(accepted.count, inputs.count - accepted.count)
// Prints:
// 1 2
```

### 6. Catch an invalid value

```swift
import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj

do {
    _ = try HrvatskaOsobniIdentifikacijskiBroj.parse("§9435151530")
} catch {
    print(error as? ErrorKind == .characters)
    print(error)
}
// Prints:
// true
// characters that cannot appear in this identifier
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `nil` |
| `69435151531` | `.checksum` |
| `6943515153` | `.length` |
| `10000000000` | `nil` |
| `§9435151530` | `.characters` |

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Validation rules

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `.characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§9435151530` |
| `.length` | too few or too many characters once separators are removed | `6943515153` |
| `.checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `69435151531` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `HrvatskaOsobniIdentifikacijskiBroj.validate(_ value: String) -> ErrorKind?` | Check a value; `nil` when valid, otherwise the rule it broke. |
| `HrvatskaOsobniIdentifikacijskiBroj.isValid(_ value: String) -> Bool` | Check a value when only yes or no matters. |
| `HrvatskaOsobniIdentifikacijskiBroj.compact(_ value: String) -> String` | The normalized form that is validated and stored. |
| `HrvatskaOsobniIdentifikacijskiBroj.parse(_ value: String) throws -> HrvatskaOsobniIdentifikacijskiBroj` | Validate and keep the value; throws the `ErrorKind`. |
| `HrvatskaOsobniIdentifikacijskiBroj.init?(_ description: String)` | Validate and keep the value, or `nil` (`LosslessStringConvertible`). |
| `HrvatskaOsobniIdentifikacijskiBroj` | A validated value: `value` and `description` give the compact form; `Hashable`, `Comparable`, `Sendable`, `Codable` (a single string, validated when decoded). |
| `ErrorKind` | `.characters`, `.length`, `.checksum`, `.date`, `.structure`; an `Error`, `CaseIterable` and `Sendable` enum whose `rawValue` is the Rust variant name and whose `description` is the fixed message. |

Every function is total over strings: none traps or throws anything but an `ErrorKind`. Full documentation is in the Swift doc comments (Quick Help, DocC).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Swift doc comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Builds with `-warnings-as-errors`; no Foundation, no dependencies.
- **Bytes, not grapheme clusters.** Rules run on the UTF-8 bytes of the string, exactly as the Rust crate's do, so canonical equivalence and grapheme clustering never change a result; equality, hashing and ordering of values compare bytes too.
- **Same as Rust.** Results match the Rust crate `hrvatska-osobni-identifikacijski-broj` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. The check digit is verified.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
swift build -Xswiftc -warnings-as-errors
swift test   # unit tests, worked examples and the README examples
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
