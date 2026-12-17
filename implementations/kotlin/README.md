# hrvatska-osobni-identifikacijski-broj-with-kotlin

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in Kotlin.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Kotlin twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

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

Gradle (Kotlin DSL):

```kotlin
implementation("io.publicprojects:hrvatska-osobni-identifikacijski-broj-with-kotlin:0.1.1")
```

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>hrvatska-osobni-identifikacijski-broj-with-kotlin</artifactId>
  <version>0.1.1</version>
</dependency>
```

The package targets the JVM, Java 17 or later, and its only runtime dependency is the Kotlin standard library. Its Kotlin package is `io.publicprojects.hrvatska_osobni_identifikacijski_broj`, so it can be used alongside the other identifier packages of this family. It is usable from Java too: the companion functions are `@JvmStatic`.

## Quick start

```kotlin
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj

// A well-formed value passes.
HrvatskaOsobniIdentifikacijskiBroj.validate("69435151530") // null
HrvatskaOsobniIdentifikacijskiBroj.isValid("69435151530") // true

// A malformed value fails with the rule it broke.
HrvatskaOsobniIdentifikacijskiBroj.validate("\u00a79435151530") // ErrorKind.CHARACTERS
```

## Tutorial

### 1. Validate what the user typed

```kotlin
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException
import kotlin.test.*

val typed = "69435151530"
if (HrvatskaOsobniIdentifikacijskiBroj.validate(typed) == null) {
    // Accept the value.
}
assertTrue(HrvatskaOsobniIdentifikacijskiBroj.isValid(typed))
```

### 2. Tell the user what is wrong

```kotlin
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException
import kotlin.test.*

fun message(error: ErrorKind): String = when (error) {
    ErrorKind.CHARACTERS -> "This number contains characters that are not allowed."
    ErrorKind.LENGTH -> "This number has the wrong number of characters."
    ErrorKind.CHECKSUM -> "This number looks mistyped: its check digit does not match."
    ErrorKind.DATE -> "The date of birth in this number is not a real date."
    ErrorKind.STRUCTURE -> "This number does not follow the issuing rules."
}

val error = HrvatskaOsobniIdentifikacijskiBroj.validate("\u00a79435151530")
assertEquals("This number contains characters that are not allowed.", error?.let { message(it) })
```

### 3. Keep the validated value

```kotlin
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException
import kotlin.test.*

val id = HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530")
assertEquals("69435151530", id.value)
assertEquals("stored 11 characters", "stored ${id.value.length} characters")
```

### 4. Normalize before storing

```kotlin
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException
import kotlin.test.*

assertEquals("69435151530", HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530"))
```

### 5. Check many values at once

```kotlin
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException
import kotlin.test.*

val inputs = listOf("69435151530", "\u00a79435151530", "")
val accepted = inputs.filter { HrvatskaOsobniIdentifikacijskiBroj.isValid(it) }
assertEquals(listOf("69435151530"), accepted)

val problems = inputs.mapNotNull { HrvatskaOsobniIdentifikacijskiBroj.validate(it) }
assertEquals(2, problems.size)
```

### 6. Catch an invalid value

```kotlin
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException
import kotlin.test.*

val thrown = assertFailsWith<IdentifierException> { HrvatskaOsobniIdentifikacijskiBroj.parse("\u00a79435151530") }
assertEquals(ErrorKind.CHARACTERS, thrown.kind)
assertNull(HrvatskaOsobniIdentifikacijskiBroj.parseOrNull("\u00a79435151530"))
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `null` |
| `69435151531` | `ErrorKind.CHECKSUM` |
| `6943515153` | `ErrorKind.LENGTH` |
| `10000000000` | `null` |
| `§9435151530` | `ErrorKind.CHARACTERS` |

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Validation rules

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind.CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§9435151530` |
| `ErrorKind.LENGTH` | too few or too many characters once separators are removed | `6943515153` |
| `ErrorKind.CHECKSUM` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `69435151531` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `HrvatskaOsobniIdentifikacijskiBroj.validate(value: String): ErrorKind?` | Check a value; on failure, name the rule it broke (`null` means valid). |
| `HrvatskaOsobniIdentifikacijskiBroj.isValid(value: String): Boolean` | Check a value when only yes or no matters. |
| `HrvatskaOsobniIdentifikacijskiBroj.compact(value: String): String` | The normalized form that is validated and stored. |
| `HrvatskaOsobniIdentifikacijskiBroj` | A validated value: `parse` (throws), `parseOrNull`, `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind` names the rule. Extends `IllegalArgumentException`. |

Parameters are non-null `String`s; a Java caller passing null gets a `NullPointerException`, a programming error rather than invalid data. Full documentation is in the KDoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the KDoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with all warnings as errors; `HrvatskaOsobniIdentifikacijskiBroj` is a final, immutable class (a plain class rather than a value class, so that Java callers see ordinary, unmangled method names).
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
mvn verify        # compile with all warnings (and -Wextra checks) as errors, then run the tests
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
