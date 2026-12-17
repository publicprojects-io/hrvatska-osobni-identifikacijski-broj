# hrvatska-osobni-identifikacijski-broj-with-ruby

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in Ruby.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Ruby twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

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
gem install publicprojects-hrvatska-osobni-identifikacijski-broj
```

Or in a Gemfile:

```ruby
gem "publicprojects-hrvatska-osobni-identifikacijski-broj"
```

The gem needs Ruby 3.0 or later and has no dependencies. Load it with `require "publicprojects/hrvatska_osobni_identifikacijski_broj"`; everything lives in the module `PublicProjects::HrvatskaOsobniIdentifikacijskiBroj`, so gems of this family can be loaded together.

## Quick start

```ruby
require "publicprojects/hrvatska_osobni_identifikacijski_broj"

# A well-formed value passes.
PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.validate("69435151530") # => nil
PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.valid?("69435151530") # => true

# A malformed value fails with the rule it broke.
PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.validate("§9435151530") # => :characters
```

## Tutorial

### 1. Validate what the user typed

```ruby
require "publicprojects/hrvatska_osobni_identifikacijski_broj"

typed = "69435151530"
PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.validate(typed) # => nil
PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.valid?(typed) # => true
```

### 2. Tell the user what is wrong

```ruby
require "publicprojects/hrvatska_osobni_identifikacijski_broj"

messages = {
  characters: "This number contains characters that are not allowed.",
  length: "This number has the wrong number of characters.",
  checksum: "This number looks mistyped: its check digit does not match.",
  date: "The date of birth in this number is not a real date.",
  structure: "This number does not follow the issuing rules."
}

error = PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.validate("§9435151530")
error # => :characters
messages.fetch(error) # => "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```ruby
require "publicprojects/hrvatska_osobni_identifikacijski_broj"

number = PublicProjects::HrvatskaOsobniIdentifikacijskiBroj::Identifier.parse("69435151530")
number.value # => "69435151530"
number.to_s # => "69435151530"
"stored #{number.value.length} characters" # => "stored 11 characters"
```

### 4. Normalize before storing

```ruby
require "publicprojects/hrvatska_osobni_identifikacijski_broj"

PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530") # => "69435151530"
```

### 5. Check many values at once

```ruby
require "publicprojects/hrvatska_osobni_identifikacijski_broj"

inputs = ["69435151530", "§9435151530", ""]
inputs.select { |value| PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.valid?(value) } # => ["69435151530"]
inputs.count { |value| PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.validate(value) } # => 2
```

### 6. Catch an invalid value

```ruby
require "publicprojects/hrvatska_osobni_identifikacijski_broj"

error =
  begin
    PublicProjects::HrvatskaOsobniIdentifikacijskiBroj::Identifier.parse("§9435151530")
  rescue PublicProjects::HrvatskaOsobniIdentifikacijskiBroj::Error => e
    e
  end
error.kind # => :characters
error.message # => "characters that cannot appear in this identifier"
PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.describe(:characters) # => "characters that cannot appear in this identifier"

PublicProjects::HrvatskaOsobniIdentifikacijskiBroj::Identifier.try_parse("§9435151530") # => nil
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `nil` |
| `69435151531` | `:checksum` |
| `6943515153` | `:length` |
| `10000000000` | `nil` |
| `§9435151530` | `:characters` |

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Validation rules

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§9435151530` |
| `:length` | too few or too many characters once separators are removed | `6943515153` |
| `:checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `69435151531` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.validate(value) -> Symbol or nil` | Check a value; on failure, name the rule it broke. |
| `PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.valid?(value) -> true or false` | Check a value when only yes or no matters. |
| `PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.compact(value) -> String` | The normalized form that is validated and stored. |
| `PublicProjects::HrvatskaOsobniIdentifikacijskiBroj.describe(kind) -> String` | A fixed description of an error kind. |
| `PublicProjects::HrvatskaOsobniIdentifikacijskiBroj::Identifier` | A validated, frozen value: `.parse(value)` or `.new(value)` (raise `Error`), `.try_parse(value)` (returns `nil`), `#value`, `#to_s`; `==`, `eql?`, `hash` and `<=>` use the compact form. |
| `PublicProjects::HrvatskaOsobniIdentifikacijskiBroj::Error` | Raised by `parse`; `#kind` names the rule (`:characters`, `:length`, `:checksum`, `:date`, `:structure`). Subclass of `ArgumentError`. |
| `PublicProjects::HrvatskaOsobniIdentifikacijskiBroj::KINDS` | The five error kinds, in order. |

A value that is not a `String` is a programming error, not invalid data: every function raises `TypeError` for it. Input is read as UTF-8: a string in another encoding is converted, and invalid bytes never raise (they are reported as `:characters` like any other character outside the scheme). Full documentation is in the YARD comments (`yard doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the YARD documentation comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Warning-free under `ruby -w`; frozen string literals; ASCII-only character tests (explicit ranges such as `[0-9]`, never `[[:digit:]]`, which accepts other scripts), as the Rust crate's byte tests.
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
rake test               # unit tests, worked examples and the README examples
ruby -wc lib/**/*.rb     # syntax and warnings
gem build *.gemspec
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
