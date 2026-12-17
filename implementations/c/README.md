# hrvatska-osobni-identifikacijski-broj-with-c

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in C.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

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

Copy `include/hrvatska_osobni_identifikacijski_broj.h` and `src/hrvatska_osobni_identifikacijski_broj.c` into your project, or build the static library:

```sh
make            # build/libhrvatska_osobni_identifikacijski_broj.a
make test       # unit tests, worked examples, README examples, and a sanitizer run
```

or with CMake:

```sh
cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
```

The library needs a C11 compiler and nothing else: no allocation in the common case, no global state, no locale. Include it as `#include "hrvatska_osobni_identifikacijski_broj.h"`.

## Quick start

```c
#include "hrvatska_osobni_identifikacijski_broj.h"

/* A well-formed value passes. */
hrvatska_osobni_identifikacijski_broj_validate("69435151530"); /* HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK */
hrvatska_osobni_identifikacijski_broj_is_valid("69435151530"); /* true */

/* A malformed value fails with the rule it broke. */
hrvatska_osobni_identifikacijski_broj_validate("§9435151530"); /* HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS */
```

## Tutorial

### 1. Validate what the user typed

```c
#include <assert.h>
#include "hrvatska_osobni_identifikacijski_broj.h"

void example_validate(void) {
    const char *typed = "69435151530";
    if (hrvatska_osobni_identifikacijski_broj_validate(typed) == HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK) {
        /* Accept the value. */
    }
    assert(hrvatska_osobni_identifikacijski_broj_is_valid(typed));
}
```

### 2. Tell the user what is wrong

```c
#include <assert.h>
#include <string.h>
#include "hrvatska_osobni_identifikacijski_broj.h"

static const char *message(hrvatska_osobni_identifikacijski_broj_result result) {
    switch (result) {
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK:
        return "";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS:
        return "This number contains characters that are not allowed.";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH:
        return "This number has the wrong number of characters.";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM:
        return "This number looks mistyped: its check digit does not match.";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_DATE:
        return "The date of birth in this number is not a real date.";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_STRUCTURE:
        return "This number does not follow the issuing rules.";
    }
    return "This number is not valid.";
}

void example_message(void) {
    assert(strcmp(message(hrvatska_osobni_identifikacijski_broj_validate("§9435151530")), "This number contains characters that are not allowed.") == 0);
}
```

### 3. Keep the validated value

```c
#include <assert.h>
#include <string.h>
#include "hrvatska_osobni_identifikacijski_broj.h"

void example_parse(void) {
    hrvatska_osobni_identifikacijski_broj_value id;
    if (hrvatska_osobni_identifikacijski_broj_parse("69435151530", &id) == HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK) {
        /* id.compact holds the compact form, ready to store. */
        assert(strcmp(id.compact, "69435151530") == 0);
    }
}
```

### 4. Normalize before storing

```c
#include <assert.h>
#include <string.h>
#include "hrvatska_osobni_identifikacijski_broj.h"

void example_compact(void) {
    char out[64];
    /* Returns the length the compact form needs, like snprintf. */
    size_t needed = hrvatska_osobni_identifikacijski_broj_compact("69435151530", out, sizeof out);
    assert(needed < sizeof out);
    assert(strcmp(out, "69435151530") == 0);
}
```

### 5. Check many values at once

```c
#include <assert.h>
#include "hrvatska_osobni_identifikacijski_broj.h"

void example_many(void) {
    const char *inputs[] = {"69435151530", "§9435151530", ""};
    size_t accepted = 0;
    size_t problems = 0;
    for (size_t i = 0; i < sizeof inputs / sizeof inputs[0]; i++) {
        if (hrvatska_osobni_identifikacijski_broj_is_valid(inputs[i])) {
            accepted++;
        } else {
            problems++;
        }
    }
    assert(accepted == 1 && problems == 2);
}
```

### 6. Describe an invalid value

```c
#include <assert.h>
#include <string.h>
#include "hrvatska_osobni_identifikacijski_broj.h"

void example_describe(void) {
    hrvatska_osobni_identifikacijski_broj_result result = hrvatska_osobni_identifikacijski_broj_validate("§9435151530");
    assert(result == HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS);
    /* The description names the rule; it never contains any part of the input. */
    assert(strcmp(hrvatska_osobni_identifikacijski_broj_describe(result), "characters that cannot appear in this identifier") == 0);
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK` |
| `69435151531` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM` |
| `6943515153` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH` |
| `10000000000` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK` |
| `§9435151530` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS` |

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Validation rules

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§9435151530` |
| `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH` | too few or too many characters once separators are removed | `6943515153` |
| `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `69435151531` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `hrvatska_osobni_identifikacijski_broj_result hrvatska_osobni_identifikacijski_broj_validate(const char *value)` | Check a value: `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK`, or the kind of the first rule it broke. |
| `bool hrvatska_osobni_identifikacijski_broj_is_valid(const char *value)` | Check a value when only yes or no matters. |
| `size_t hrvatska_osobni_identifikacijski_broj_compact(const char *value, char *out, size_t out_size)` | Write the normalized form that is validated and stored; returns the length it needs, like `snprintf`. |
| `hrvatska_osobni_identifikacijski_broj_validate_n`, `hrvatska_osobni_identifikacijski_broj_is_valid_n`, `hrvatska_osobni_identifikacijski_broj_compact_n` | The same, for a string given by pointer and length (which may hold NUL bytes). |
| `hrvatska_osobni_identifikacijski_broj_result hrvatska_osobni_identifikacijski_broj_parse(const char *value, hrvatska_osobni_identifikacijski_broj_value *out)` | Validate and keep the compact form in a `hrvatska_osobni_identifikacijski_broj_value`. |
| `const char *hrvatska_osobni_identifikacijski_broj_describe(hrvatska_osobni_identifikacijski_broj_result result)` | A short description of the rule, which never contains any part of the input. |
| `hrvatska_osobni_identifikacijski_broj_result` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK` (0), `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS`, `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH`, `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM`, `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_DATE`, `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_STRUCTURE`. |

Every function is total over NUL-terminated strings, of any length and any bytes, and never reads or writes out of bounds. A `NULL` value is rejected as `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS` (and compacts to the empty string). Every public symbol starts with `hrvatska_osobni_identifikacijski_broj_` or `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_`, so this library links together with the other libraries of its family. Full documentation is in the Doxygen comments of `include/hrvatska_osobni_identifikacijski_broj.h`.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Doxygen comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Built with `-std=c11 -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion`, and tested under AddressSanitizer and UndefinedBehaviorSanitizer; byte-level ASCII tests, as the Rust crate's.
- **No allocation in the common case.** The compact form is built in a 256-byte stack buffer; only a compact form longer than that (far beyond any identifier) is built on the heap, so even a very long string gets exactly the Rust crate's answer.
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
make test    # unit tests, worked examples, README examples, sanitizer run
make clean
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
