# Spec: Personal Identification Number (OIB) (Croatia) — C

- **Package**: `hrvatska-osobni-identifikacijski-broj-with-c`
- **Source**: [`src/hrvatska_osobni_identifikacijski_broj.c`](../src/hrvatska_osobni_identifikacijski_broj.c)
- **Status**: implemented
- **Twin**: the Rust crate `hrvatska-osobni-identifikacijski-broj`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `hrvatska-osobni-identifikacijski-broj` components and validator; [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))

This file is the contract for the package and the source of truth. Where the code, the
Doxygen comments, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `size_t hrvatska_osobni_identifikacijski_broj_compact(const char *value, char *out, size_t out_size)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; `NULL` compacts to the empty string; returns the full length and writes at most `out_size` bytes, NUL included.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `69435151530` | `69435151530` |

## Contract

### `hrvatska_osobni_identifikacijski_broj_result hrvatska_osobni_identifikacijski_broj_validate(const char *value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
- The rules are tried in this order and the first broken is returned:

1. `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH`: too few or too many characters once separators are removed.
3. `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK`, `Err(Error::K)` ↔ `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_K`).

- `hrvatska_osobni_identifikacijski_broj_validate` returns `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK` (zero) or exactly one of the five error kinds; `NULL` gives `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS`.
- `hrvatska_osobni_identifikacijski_broj_is_valid(x)` is true exactly when `hrvatska_osobni_identifikacijski_broj_validate(x)` is `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK`.
- `hrvatska_osobni_identifikacijski_broj_compact(x, out, size)` returns the length of the compact form and, when `out` is not `NULL` and `size` is not zero, writes as much of it as fits followed by a NUL (as `snprintf` does); `out` may be `NULL` (then nothing is written).
- `hrvatska_osobni_identifikacijski_broj_parse(x, &v)` returns what `hrvatska_osobni_identifikacijski_broj_validate(x)` returns; on `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK`, `v.compact` holds the compact form, otherwise the empty string.
- `hrvatska_osobni_identifikacijski_broj_describe(k)` returns the fixed description of `k`, the same text as the Rust crate's `Display`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS` | `characters that cannot appear in this identifier` | yes |
| `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH` | `the wrong number of characters` | yes |
| `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM` | `the check digit or check letter does not match` | yes |
| `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_DATE` | `an embedded date that is not a real calendar date` | no |
| `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_STRUCTURE` | `a structural rule of the scheme is broken` | no |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `69435151530` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK` |
| `69435151531` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM` |
| `6943515153` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH` |
| `10000000000` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK` |
| `§9435151530` | `HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS` |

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
2. the code in `src/hrvatska_osobni_identifikacijski_broj.c`, and the Rust twin's;
3. the Doxygen comments and the README;
4. the tests, including the worked examples table above.

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` component documentation.
