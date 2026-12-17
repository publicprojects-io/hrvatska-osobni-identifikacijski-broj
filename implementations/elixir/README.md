# hrvatska-osobni-identifikacijski-broj-with-elixir

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in Elixir.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Elixir twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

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

Add the package to the dependencies in `mix.exs`:

```elixir
def deps do
  [
    {:hrvatska_osobni_identifikacijski_broj, "~> 0.1.0"}
  ]
end
```

The package needs Elixir 1.15 or later and has no dependencies. Its module is `PublicProjects.HrvatskaOsobniIdentifikacijskiBroj`.

## Quick start

```elixir
iex> alias PublicProjects.HrvatskaOsobniIdentifikacijskiBroj
iex> HrvatskaOsobniIdentifikacijskiBroj.validate("69435151530")
:ok
iex> HrvatskaOsobniIdentifikacijskiBroj.valid?("69435151530")
true
iex> HrvatskaOsobniIdentifikacijskiBroj.validate("§9435151530")
{:error, :characters}
```

## Tutorial

### 1. Validate what the user typed

```elixir
iex> alias PublicProjects.HrvatskaOsobniIdentifikacijskiBroj
iex> typed = "69435151530"
iex> HrvatskaOsobniIdentifikacijskiBroj.validate(typed)
:ok
iex> HrvatskaOsobniIdentifikacijskiBroj.valid?(typed)
true
```

### 2. Tell the user what is wrong

```elixir
iex> alias PublicProjects.HrvatskaOsobniIdentifikacijskiBroj
iex> message = fn
...>   :ok -> nil
...>   {:error, :characters} -> "This number contains characters that are not allowed."
...>   {:error, :length} -> "This number has the wrong number of characters."
...>   {:error, :checksum} -> "This number looks mistyped: its check digit does not match."
...>   {:error, :date} -> "The date of birth in this number is not a real date."
...>   {:error, :structure} -> "This number does not follow the issuing rules."
...> end
iex> message.(HrvatskaOsobniIdentifikacijskiBroj.validate("§9435151530"))
"This number contains characters that are not allowed."
```

### 3. Keep the validated value

```elixir
iex> alias PublicProjects.HrvatskaOsobniIdentifikacijskiBroj
iex> {:ok, id} = HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530")
iex> to_string(id)
"69435151530"
iex> byte_size(to_string(id))
11
```

### 4. Normalize before storing

```elixir
iex> alias PublicProjects.HrvatskaOsobniIdentifikacijskiBroj
iex> HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530")
"69435151530"
```

### 5. Check many values at once

```elixir
iex> alias PublicProjects.HrvatskaOsobniIdentifikacijskiBroj
iex> Enum.split_with(["69435151530", "§9435151530", ""], &HrvatskaOsobniIdentifikacijskiBroj.valid?/1)
{["69435151530"], ["§9435151530", ""]}
```

### 6. Catch an invalid value

```elixir
iex> alias PublicProjects.HrvatskaOsobniIdentifikacijskiBroj
iex> HrvatskaOsobniIdentifikacijskiBroj.parse("§9435151530")
{:error, :characters}
iex> HrvatskaOsobniIdentifikacijskiBroj.parse!("§9435151530")
** (PublicProjects.HrvatskaOsobniIdentifikacijskiBroj.Error) characters that cannot appear in this identifier
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `:ok` |
| `69435151531` | `{:error, :checksum}` |
| `6943515153` | `{:error, :length}` |
| `10000000000` | `:ok` |
| `§9435151530` | `{:error, :characters}` |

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
| `validate(value)` | Check a value: `:ok`, or `{:error, kind}` naming the rule it broke. |
| `valid?(value)` | Check a value when only yes or no matters. |
| `compact(value)` | The normalized form that is validated and stored. |
| `parse(value)` | `{:ok, %PublicProjects.HrvatskaOsobniIdentifikacijskiBroj{value: compact}}` or `{:error, kind}`. |
| `parse!(value)` | The validated `%PublicProjects.HrvatskaOsobniIdentifikacijskiBroj{}`, or raises `PublicProjects.HrvatskaOsobniIdentifikacijskiBroj.Error`. |
| `describe(kind)` | The fixed description of an error kind; it never contains any part of the input. |
| `%PublicProjects.HrvatskaOsobniIdentifikacijskiBroj{}` | A validated value in its compact form; `to_string/1` gives the compact form; two spellings of one identifier give equal structs. |
| `PublicProjects.HrvatskaOsobniIdentifikacijskiBroj.Error` | The exception raised by `parse!/1`; its `:kind` field is the rule broken. |
| kinds | `:characters`, `:length`, `:checksum`, `:date`, `:structure`. |

Every public function accepts any binary and never raises for one (except `parse!/1`, on purpose); a non-binary argument is a `FunctionClauseError`. Full documentation is in the module's `@doc` attributes (`h PublicProjects.HrvatskaOsobniIdentifikacijskiBroj` in IEx).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the `@doc` documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiles with `--warnings-as-errors` and is `mix format` clean; byte-level ASCII tests, as the Rust crate's.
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
mix test                          # unit tests, doctests, worked examples and the README examples
mix compile --warnings-as-errors
mix format --check-formatted
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
