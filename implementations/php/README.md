# hrvatska-osobni-identifikacijski-broj-with-php

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in PHP.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The PHP twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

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

```sh
composer require publicprojects/hrvatska-osobni-identifikacijski-broj-with-php
```

The package needs PHP 8.1 or later and no extension beyond the core. Its namespace is `PublicProjects\HrvatskaOsobniIdentifikacijskiBroj`, so it can be used alongside the other identifier packages of this family.

## Quick start

```php
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\HrvatskaOsobniIdentifikacijskiBroj;

// A well-formed value passes.
HrvatskaOsobniIdentifikacijskiBroj::validate('69435151530'); // null
HrvatskaOsobniIdentifikacijskiBroj::isValid('69435151530'); // true

// A malformed value fails with the rule it broke.
HrvatskaOsobniIdentifikacijskiBroj::validate('§9435151530'); // ErrorKind::Characters
```

## Tutorial

### 1. Validate what the user typed

```php
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\HrvatskaOsobniIdentifikacijskiBroj;

$typed = '69435151530';
if (HrvatskaOsobniIdentifikacijskiBroj::validate($typed) === null) {
    // Accept the value.
    echo "accepted\n";
}

// Prints:
// accepted
```

### 2. Tell the user what is wrong

```php
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\HrvatskaOsobniIdentifikacijskiBroj;
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\ErrorKind;

$message = fn (ErrorKind $error): string => match ($error) {
    ErrorKind::Characters => 'This number contains characters that are not allowed.',
    ErrorKind::Length => 'This number has the wrong number of characters.',
    ErrorKind::Checksum => 'This number looks mistyped: its check digit does not match.',
    ErrorKind::Date => 'The date of birth in this number is not a real date.',
    ErrorKind::Structure => 'This number does not follow the issuing rules.',
};

$error = HrvatskaOsobniIdentifikacijskiBroj::validate('§9435151530');
if ($error !== null) {
    echo $message($error), "\n";
}

// Prints:
// This number contains characters that are not allowed.
```

### 3. Keep the validated value

```php
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\HrvatskaOsobniIdentifikacijskiBroj;

$id = HrvatskaOsobniIdentifikacijskiBroj::parse('69435151530');
echo $id, "\n";
echo 'stored ', strlen($id->value()), " characters\n";

// Prints:
// 69435151530
// stored 11 characters
```

### 4. Normalize before storing

```php
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\HrvatskaOsobniIdentifikacijskiBroj;

echo HrvatskaOsobniIdentifikacijskiBroj::compact('69435151530'), "\n";

// Prints:
// 69435151530
```

### 5. Check many values at once

```php
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\HrvatskaOsobniIdentifikacijskiBroj;

$inputs = ['69435151530', '§9435151530', ''];
$accepted = array_values(array_filter($inputs, HrvatskaOsobniIdentifikacijskiBroj::isValid(...)));
$problems = count($inputs) - count($accepted);
echo count($accepted), ' ', $problems, "\n";

// Prints:
// 1 2
```

### 6. Catch an invalid value

```php
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\HrvatskaOsobniIdentifikacijskiBroj;
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\IdentifierException;

try {
    HrvatskaOsobniIdentifikacijskiBroj::parse('§9435151530');
} catch (IdentifierException $e) {
    echo $e->kind()->name, "\n";
    echo $e->getMessage(), "\n";
}
echo HrvatskaOsobniIdentifikacijskiBroj::tryParse('§9435151530') === null ? 'null' : 'parsed', "\n";

// Prints:
// Characters
// characters that cannot appear in this identifier
// null
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `null` |
| `69435151531` | `ErrorKind::Checksum` |
| `6943515153` | `ErrorKind::Length` |
| `10000000000` | `null` |
| `§9435151530` | `ErrorKind::Characters` |

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Validation rules

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind::Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§9435151530` |
| `ErrorKind::Length` | too few or too many characters once separators are removed | `6943515153` |
| `ErrorKind::Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `69435151531` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `HrvatskaOsobniIdentifikacijskiBroj::validate(string $value): ?ErrorKind` | Check a value; on failure, name the rule it broke. |
| `HrvatskaOsobniIdentifikacijskiBroj::isValid(string $value): bool` | Check a value when only yes or no matters. |
| `HrvatskaOsobniIdentifikacijskiBroj::compact(string $value): string` | The normalized form that is validated and stored. |
| `HrvatskaOsobniIdentifikacijskiBroj` | A validated value: `parse` (throws), `tryParse` (returns `null`), `value`, `__toString`, `equals`, `jsonSerialize`. |
| `ErrorKind` | A string-backed enum: `Characters`, `Length`, `Checksum`, `Date`, `Structure`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `InvalidArgumentException`. |

Every method takes a `string` under `declare(strict_types=1)`; a non-string is a `TypeError`, not invalid data. Full documentation is in the PHPDoc comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the PHPDoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `declare(strict_types=1)` in every file; checked by PHPStan at its highest level; the class is final and immutable.
- **Bytes, like Rust.** PHP strings are bytes, as Rust's are, so the validator reads them byte by byte with ASCII-only tests; no `mbstring` needed.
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
composer install
vendor/bin/phpunit   # unit tests, worked examples and the README examples
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
