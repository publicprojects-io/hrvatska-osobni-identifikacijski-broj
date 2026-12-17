---
title: "Format: Personal Identification Number (OIB) (Croatia)"
identifier: hrvatska-osobni-identifikacijski-broj
version: 0.1.1
status: accepted
---

# Format: Personal Identification Number (OIB) (Croatia)

## Written format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Rules in brief

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules are defined exactly, and in order, in [algorithm.md](algorithm.md).

## Normalization

`compact(value)` returns the form that is validated and stored.

The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

Precisely: every space (U+0020), full stop `.`, hyphen-minus `-` and solidus `/` is removed, wherever it appears; every other character, including other whitespace, letters of any case and non-ASCII characters, is kept in order. See [`strip_separators`](algorithm.md#strip_separators).

`compact` is total (it returns for every string and never fails) and idempotent
(`compact(compact(x)) == compact(x)`). It decides nothing: whether the value is acceptable is
decided by `validate`, which reads `compact(value)`.

| Example | Input | `compact(input)` |
|---|---|---|
| [CV-1](test-vectors.md#cv-1) | `69435151530` | `69435151530` |

## Example

`69435151530` is valid; its compact form is `69435151530`.
