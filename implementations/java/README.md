# hrvatska-osobni-identifikacijski-broj-with-java

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in Java.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Java twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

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

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>hrvatska-osobni-identifikacijski-broj-with-java</artifactId>
  <version>0.1.1</version>
</dependency>
```

Gradle:

```kotlin
implementation("io.publicprojects:hrvatska-osobni-identifikacijski-broj-with-java:0.1.1")
```

The package needs Java 17 or later. Its Java package is `io.publicprojects.hrvatska_osobni_identifikacijski_broj` (the JPMS module has the same name), so it can be used alongside the other identifier packages of this family.

## Quick start

```java
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj;

// A well-formed value passes.
HrvatskaOsobniIdentifikacijskiBroj.validate("69435151530"); // Optional.empty
HrvatskaOsobniIdentifikacijskiBroj.isValid("69435151530"); // true

// A malformed value fails with the rule it broke.
HrvatskaOsobniIdentifikacijskiBroj.validate("\u00a79435151530"); // Optional[CHARACTERS]
```

## Tutorial

### 1. Validate what the user typed

```java
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

String typed = "69435151530";
if (HrvatskaOsobniIdentifikacijskiBroj.validate(typed).isEmpty()) {
    // Accept the value.
}
assertTrue(HrvatskaOsobniIdentifikacijskiBroj.isValid(typed));
```

### 2. Tell the user what is wrong

```java
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
        case CHARACTERS -> "This number contains characters that are not allowed.";
        case LENGTH -> "This number has the wrong number of characters.";
        case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
        case DATE -> "The date of birth in this number is not a real date.";
        case STRUCTURE -> "This number does not follow the issuing rules.";
};

Optional<ErrorKind> error = HrvatskaOsobniIdentifikacijskiBroj.validate("\u00a79435151530");
assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
```

### 3. Keep the validated value

```java
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

HrvatskaOsobniIdentifikacijskiBroj id = HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530");
assertEquals("69435151530", id.value());
assertEquals("stored 11 characters", "stored " + id.value().length() + " characters");
```

### 4. Normalize before storing

```java
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

assertEquals("69435151530", HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530"));
```

### 5. Check many values at once

```java
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

List<String> inputs = List.of("69435151530", "\u00a79435151530", "");
List<String> accepted = inputs.stream().filter(HrvatskaOsobniIdentifikacijskiBroj::isValid).toList();
assertEquals(List.of("69435151530"), accepted);

long problems = inputs.stream().map(HrvatskaOsobniIdentifikacijskiBroj::validate).filter(Optional::isPresent).count();
assertEquals(2, problems);
```

### 6. Catch an invalid value

```java
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.HrvatskaOsobniIdentifikacijskiBroj;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.ErrorKind;
import io.publicprojects.hrvatska_osobni_identifikacijski_broj.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

IdentifierException thrown = assertThrows(IdentifierException.class, () -> HrvatskaOsobniIdentifikacijskiBroj.parse("\u00a79435151530"));
assertEquals(ErrorKind.CHARACTERS, thrown.kind());
assertTrue(HrvatskaOsobniIdentifikacijskiBroj.tryParse("\u00a79435151530").isEmpty());
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `Optional.empty()` |
| `69435151531` | `Optional.of(ErrorKind.CHECKSUM)` |
| `6943515153` | `Optional.of(ErrorKind.LENGTH)` |
| `10000000000` | `Optional.empty()` |
| `§9435151530` | `Optional.of(ErrorKind.CHARACTERS)` |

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
| `HrvatskaOsobniIdentifikacijskiBroj.validate(String) : Optional<ErrorKind>` | Check a value; on failure, name the rule it broke. |
| `HrvatskaOsobniIdentifikacijskiBroj.isValid(String) : boolean` | Check a value when only yes or no matters. |
| `HrvatskaOsobniIdentifikacijskiBroj.compact(String) : String` | The normalized form that is validated and stored. |
| `HrvatskaOsobniIdentifikacijskiBroj` | A validated value: `parse` (throws), `tryParse` (returns `Optional`), `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `IllegalArgumentException`. |

A null string is a programming error, not invalid data: every method throws `NullPointerException` for it. Full documentation is in the Javadoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Javadoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with `-Xlint:all -Werror`; the class is final and immutable.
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
mvn verify        # compile with all lint warnings as errors, then run the tests
mvn javadoc:javadoc
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
