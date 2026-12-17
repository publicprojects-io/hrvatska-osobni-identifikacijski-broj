---
title: "Test vectors: Personal Identification Number (OIB) (Croatia)"
identifier: hrvatska-osobni-identifikacijski-broj
version: 0.1.1
status: accepted
---

# Test vectors: Personal Identification Number (OIB) (Croatia)

Every row is a test that an implementation MUST pass ([REQ-30](requirements.md#req-30),
[REQ-31](requirements.md#req-31)). The same vectors are in
[test-vectors.json](../test-vectors.json). Each comes from the reference implementation's
documentation and tests and is checked against it. Inputs are shown in backticks;
"(empty string)" is the empty string, and `\|` stands for a vertical bar.

## Worked examples

`Expected` is `Ok` (valid) or the error kind `validate(input)` reports. `Compact form` is
`compact(input)`.

| ID | Input | Expected | Compact form |
|---|---|---|---|
| <a id="tv-1"></a>TV-1 | `69435151530` | `Ok` | `69435151530` |
| <a id="tv-2"></a>TV-2 | `69435151531` | `Checksum` | `69435151531` |
| <a id="tv-3"></a>TV-3 | `6943515153` | `Length` | `6943515153` |
| <a id="tv-4"></a>TV-4 | `10000000000` | `Ok` | `10000000000` |
| <a id="tv-5"></a>TV-5 | `§9435151530` | `Characters` | `§9435151530` |

## Compact examples

| ID | Input | `compact(input)` |
|---|---|---|
| <a id="cv-1"></a>CV-1 | `69435151530` | `69435151530` |
