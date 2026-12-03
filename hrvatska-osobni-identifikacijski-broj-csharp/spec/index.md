# Spec: Personal Identification Number (OIB) (Croatia) — C#

- **Package**: `PublicProjects.HrvatskaOsobniIdentifikacijskiBroj`
- **Source**: [`src/PublicProjects.HrvatskaOsobniIdentifikacijskiBroj/HrvatskaOsobniIdentifikacijskiBroj.cs`](../src/PublicProjects.HrvatskaOsobniIdentifikacijskiBroj/HrvatskaOsobniIdentifikacijskiBroj.cs)
- **Status**: implemented
- **Twin**: the Rust crate `hrvatska-osobni-identifikacijski-broj`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `hrvatska-osobni-identifikacijski-broj` components and validator; [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))

This file is the contract for the package and the source of truth. Where the code, the
XML documentation, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `HrvatskaOsobniIdentifikacijskiBroj.Compact(string value) : string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; throws `ArgumentNullException` only for null.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `69435151530` | `69435151530` |

## Contract

### `HrvatskaOsobniIdentifikacijskiBroj.Validate(string value) : HrvatskaOsobniIdentifikacijskiBrojError?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
- The rules are tried in this order and the first broken is returned:

1. `HrvatskaOsobniIdentifikacijskiBrojError.Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `HrvatskaOsobniIdentifikacijskiBrojError.Length`: too few or too many characters once separators are removed.
3. `HrvatskaOsobniIdentifikacijskiBrojError.Checksum`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `null` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `null`, `Err(Error::K)` ↔ `HrvatskaOsobniIdentifikacijskiBrojError.K`).

- `HrvatskaOsobniIdentifikacijskiBroj.IsValid(x)` is true exactly when `Validate(x)` is null; it is false for null.
- `HrvatskaOsobniIdentifikacijskiBroj.Parse(x)` throws `HrvatskaOsobniIdentifikacijskiBrojException` with `Error == e` exactly when `Validate(x) == e`; otherwise it holds `Compact(x)`.
- `HrvatskaOsobniIdentifikacijskiBroj.TryParse(x, out id)` returns false exactly when `Parse` would throw.
- `Value` and `ToString()` give the compact form; equality and hashing compare it.
- The constructor is private; `default` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `HrvatskaOsobniIdentifikacijskiBrojError.Characters` | `characters that cannot appear in this identifier` | yes |
| `HrvatskaOsobniIdentifikacijskiBrojError.Length` | `the wrong number of characters` | yes |
| `HrvatskaOsobniIdentifikacijskiBrojError.Checksum` | `the check digit or check letter does not match` | yes |
| `HrvatskaOsobniIdentifikacijskiBrojError.Date` | `an embedded date that is not a real calendar date` | no |
| `HrvatskaOsobniIdentifikacijskiBrojError.Structure` | `a structural rule of the scheme is broken` | no |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `69435151530` | `null` |
| `69435151531` | `HrvatskaOsobniIdentifikacijskiBrojError.Checksum` |
| `6943515153` | `HrvatskaOsobniIdentifikacijskiBrojError.Length` |
| `10000000000` | `null` |
| `§9435151530` | `HrvatskaOsobniIdentifikacijskiBrojError.Characters` |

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
2. the code in `src/PublicProjects.HrvatskaOsobniIdentifikacijskiBroj/HrvatskaOsobniIdentifikacijskiBroj.cs`, and the Rust twin's;
3. the XML documentation and the README;
4. the tests, including the worked examples table above.

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` component documentation.
