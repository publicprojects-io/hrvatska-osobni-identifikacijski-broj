# Spec: Personal Identification Number (OIB) (Croatia) — Elixir

- **Package**: `hrvatska_osobni_identifikacijski_broj`
- **Source**: [`lib/hrvatska_osobni_identifikacijski_broj.ex`](../lib/hrvatska_osobni_identifikacijski_broj.ex)
- **Status**: implemented
- **Twin**: the Rust crate `hrvatska-osobni-identifikacijski-broj`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `hrvatska-osobni-identifikacijski-broj` components and validator; [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))

This file is the contract for the package and the source of truth. Where the code, the
`@doc` documentation, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Croatia (Hrvatska) |
| ISO 3166 code | `HR` |
| Identifier | Personal Identification Number (OIB) |
| Native name | Osobni identifikacijski broj (OIB) |
| Check digit | yes |

Eleven-digit code: ten randomly assigned digits with no information about the holder, followed by an ISO 7064 MOD 11,10 check digit. OIB is unique, unchangeable, and unrepeatable, and is the permanent identification code of every Croatian citizen and every legal person headquartered in Croatia.

Where a person finds it: Croatian national identity card (Osobna iskaznica), passport, driving licence, tax records (Porezna uprava lookup), and most personal documents.

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Normalization

### `compact(value)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; never raises for a binary.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `69435151530` | `69435151530` |

## Contract

### `validate(value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
- The rules are tried in this order and the first broken is returned:

1. `:characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `:length`: too few or too many characters once separators are removed.
3. `:checksum`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `:ok` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `:ok`, `Err(Error::K)` ↔ `{:error, :k}`).

- `validate/1` returns either `:ok` or `{:error, kind}`, where `kind` is one of `:characters`, `:length`, `:checksum`, `:date`, `:structure`.
- `valid?(x)` is true exactly when `validate(x)` is `:ok`.
- `parse(x)` returns `{:error, kind}` exactly when `validate(x)` does; otherwise `{:ok, %PublicProjects.HrvatskaOsobniIdentifikacijskiBroj{value: compact(x)}}`.
- `parse!(x)` returns the struct, or raises `PublicProjects.HrvatskaOsobniIdentifikacijskiBroj.Error` with the same `kind`; its message is `describe(kind)`.
- `to_string/1` of a `%PublicProjects.HrvatskaOsobniIdentifikacijskiBroj{}` gives the compact form; two structs are equal when their compact forms are equal.
- A non-binary argument raises `FunctionClauseError`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `:characters` | `characters that cannot appear in this identifier` | yes |
| `:length` | `the wrong number of characters` | yes |
| `:checksum` | `the check digit or check letter does not match` | yes |
| `:date` | `an embedded date that is not a real calendar date` | no |
| `:structure` | `a structural rule of the scheme is broken` | no |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `69435151530` | `:ok` |
| `69435151531` | `{:error, :checksum}` |
| `6943515153` | `{:error, :length}` |
| `10000000000` | `:ok` |
| `§9435151530` | `{:error, :characters}` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `lib/hrvatska_osobni_identifikacijski_broj.ex`, and the Rust twin's;
3. the `@doc` documentation and the README;
4. the tests, including the worked examples table above.

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` component documentation.
