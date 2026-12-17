# hrvatska-osobni-identifikacijski-broj-with-go

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in Go.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Go twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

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
go get github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/implementations/go
```

The module needs Go 1.22 or later. Import it as `hrvatska_osobni_identifikacijski_broj "github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/implementations/go"`.

## Quick start

```go
// A well-formed value passes.
hrvatska_osobni_identifikacijski_broj.Validate("69435151530") // nil
hrvatska_osobni_identifikacijski_broj.IsValid("69435151530") // true

// A malformed value fails with the rule it broke.
errors.Is(hrvatska_osobni_identifikacijski_broj.Validate("§9435151530"), hrvatska_osobni_identifikacijski_broj.Characters) // true
```

## Tutorial

### 1. Validate what the user typed

```go
package main

import (
	"fmt"

	hrvatska_osobni_identifikacijski_broj "github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/implementations/go"
)

func main() {
	typed := "69435151530"
	if err := hrvatska_osobni_identifikacijski_broj.Validate(typed); err == nil {
		// Accept the value.
		fmt.Println("accepted")
	}
	// Output:
	// accepted
}
```

### 2. Tell the user what is wrong

```go
package main

import (
	"errors"
	"fmt"

	hrvatska_osobni_identifikacijski_broj "github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/implementations/go"
)

func main() {
	message := func(err error) string {
		switch {
		case errors.Is(err, hrvatska_osobni_identifikacijski_broj.Characters):
			return "This number contains characters that are not allowed."
		case errors.Is(err, hrvatska_osobni_identifikacijski_broj.Length):
			return "This number has the wrong number of characters."
		case errors.Is(err, hrvatska_osobni_identifikacijski_broj.Checksum):
			return "This number looks mistyped: its check digit does not match."
		case errors.Is(err, hrvatska_osobni_identifikacijski_broj.Date):
			return "The date of birth in this number is not a real date."
		case errors.Is(err, hrvatska_osobni_identifikacijski_broj.Structure):
			return "This number does not follow the issuing rules."
		}
		return "This number is not valid."
	}

	fmt.Println(message(hrvatska_osobni_identifikacijski_broj.Validate("§9435151530")))
	// Output:
	// This number contains characters that are not allowed.
}
```

### 3. Keep the validated value

```go
package main

import (
	"fmt"

	hrvatska_osobni_identifikacijski_broj "github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/implementations/go"
)

func main() {
	id, err := hrvatska_osobni_identifikacijski_broj.Parse("69435151530")
	if err != nil {
		panic(err)
	}
	fmt.Println(id)
	fmt.Printf("stored %d characters\n", len(id.String()))
	// Output:
	// 69435151530
	// stored 11 characters
}
```

### 4. Normalize before storing

```go
package main

import (
	"fmt"

	hrvatska_osobni_identifikacijski_broj "github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/implementations/go"
)

func main() {
	fmt.Println(hrvatska_osobni_identifikacijski_broj.Compact("69435151530"))
	// Output:
	// 69435151530
}
```

### 5. Check many values at once

```go
package main

import (
	"fmt"

	hrvatska_osobni_identifikacijski_broj "github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/implementations/go"
)

func main() {
	inputs := []string{"69435151530", "§9435151530", ""}
	var accepted []string
	problems := 0
	for _, value := range inputs {
		if hrvatska_osobni_identifikacijski_broj.IsValid(value) {
			accepted = append(accepted, value)
		} else {
			problems++
		}
	}
	fmt.Println(len(accepted), problems)
	// Output:
	// 1 2
}
```

### 6. Catch an invalid value

```go
package main

import (
	"errors"
	"fmt"

	hrvatska_osobni_identifikacijski_broj "github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/implementations/go"
)

func main() {
	_, err := hrvatska_osobni_identifikacijski_broj.Parse("§9435151530")
	var kind hrvatska_osobni_identifikacijski_broj.ErrorKind
	fmt.Println(errors.As(err, &kind), kind == hrvatska_osobni_identifikacijski_broj.Characters)
	fmt.Println(err)
	// Output:
	// true true
	// characters that cannot appear in this identifier
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `nil` |
| `69435151531` | `hrvatska_osobni_identifikacijski_broj.Checksum` |
| `6943515153` | `hrvatska_osobni_identifikacijski_broj.Length` |
| `10000000000` | `nil` |
| `§9435151530` | `hrvatska_osobni_identifikacijski_broj.Characters` |

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Validation rules

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§9435151530` |
| `Length` | too few or too many characters once separators are removed | `6943515153` |
| `Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `69435151531` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `Validate(value string) error` | Check a value; on failure, return the `ErrorKind` of the rule it broke. |
| `IsValid(value string) bool` | Check a value when only yes or no matters. |
| `Compact(value string) string` | The normalized form that is validated and stored. |
| `HrvatskaOsobniIdentifikacijskiBroj` | A validated value: `Parse` (returns an error), `String`, `MarshalText`, `UnmarshalText`; comparable with `==`. |
| `ErrorKind` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`; implements `error`, so `errors.Is` and `errors.As` work. |

Every exported function is total over strings: none panics. Full documentation is in the Go doc comments (`go doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Go doc comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `go vet` clean; byte-level ASCII tests, as the Rust crate's.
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
go test ./...   # unit tests, worked examples and the README examples
go vet ./...
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
