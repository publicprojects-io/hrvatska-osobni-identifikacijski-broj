# Personal Identification Number (OIB) (Croatia)

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Croatia (Hrvatska), ISO 3166 code `HR` |
| Identifier | Personal Identification Number (OIB) |
| Native name | Osobni identifikacijski broj (OIB) |
| Example | `69435151530` (compact form `69435151530`) |
| Check digit | yes, verified by every package |
| Error kinds reported | `Characters`, `Length`, `Checksum` |

Eleven-digit code: ten randomly assigned digits with no information about the holder, followed by an ISO 7064 MOD 11,10 check digit. OIB is unique, unchangeable, and unrepeatable, and is the permanent identification code of every Croatian citizen and every legal person headquartered in Croatia.

**Where to find it:** Croatian national identity card (Osobna iskaznica), passport, driving licence, tax records (Porezna uprava lookup), and most personal documents.

## Format and validation rules

**Format:** 11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

**Rules:** Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/hrvatska-osobni-identifikacijski-broj-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/hrvatska-osobni-identifikacijski-broj-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/hrvatska-osobni-identifikacijski-broj-with-specifications/test-vectors.json)
- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`hrvatska-osobni-identifikacijski-broj-c`](hrvatska-osobni-identifikacijski-broj-c/) | [README](hrvatska-osobni-identifikacijski-broj-c/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-c/spec/index.md) |
| C++ | [`hrvatska-osobni-identifikacijski-broj-cpp`](hrvatska-osobni-identifikacijski-broj-cpp/) | [README](hrvatska-osobni-identifikacijski-broj-cpp/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-cpp/spec/index.md) |
| C# | [`hrvatska-osobni-identifikacijski-broj-csharp`](hrvatska-osobni-identifikacijski-broj-csharp/) | [README](hrvatska-osobni-identifikacijski-broj-csharp/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-csharp/spec/index.md) |
| Elixir | [`hrvatska-osobni-identifikacijski-broj-elixir`](hrvatska-osobni-identifikacijski-broj-elixir/) | [README](hrvatska-osobni-identifikacijski-broj-elixir/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-elixir/spec/index.md) |
| Go | [`hrvatska-osobni-identifikacijski-broj-go`](hrvatska-osobni-identifikacijski-broj-go/) | [README](hrvatska-osobni-identifikacijski-broj-go/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-go/spec/index.md) |
| Java | [`hrvatska-osobni-identifikacijski-broj-java`](hrvatska-osobni-identifikacijski-broj-java/) | [README](hrvatska-osobni-identifikacijski-broj-java/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-java/spec/index.md) |
| JavaScript | [`hrvatska-osobni-identifikacijski-broj-javascript`](hrvatska-osobni-identifikacijski-broj-javascript/) | [README](hrvatska-osobni-identifikacijski-broj-javascript/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-javascript/spec/index.md) |
| Kotlin | [`hrvatska-osobni-identifikacijski-broj-kotlin`](hrvatska-osobni-identifikacijski-broj-kotlin/) | [README](hrvatska-osobni-identifikacijski-broj-kotlin/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-kotlin/spec/index.md) |
| PHP | [`hrvatska-osobni-identifikacijski-broj-php`](hrvatska-osobni-identifikacijski-broj-php/) | [README](hrvatska-osobni-identifikacijski-broj-php/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-php/spec/index.md) |
| Python | [`hrvatska-osobni-identifikacijski-broj-python`](hrvatska-osobni-identifikacijski-broj-python/) | [README](hrvatska-osobni-identifikacijski-broj-python/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-python/spec/index.md) |
| Ruby | [`hrvatska-osobni-identifikacijski-broj-ruby`](hrvatska-osobni-identifikacijski-broj-ruby/) | [README](hrvatska-osobni-identifikacijski-broj-ruby/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-ruby/spec/index.md) |
| Rust | [`hrvatska-osobni-identifikacijski-broj-rust`](hrvatska-osobni-identifikacijski-broj-rust/) | [README](hrvatska-osobni-identifikacijski-broj-rust/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-rust/spec/index.md) |
| Swift | [`hrvatska-osobni-identifikacijski-broj-swift`](hrvatska-osobni-identifikacijski-broj-swift/) | [README](hrvatska-osobni-identifikacijski-broj-swift/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-swift/spec/index.md) |
| TypeScript | [`hrvatska-osobni-identifikacijski-broj-typescript`](hrvatska-osobni-identifikacijski-broj-typescript/) | [README](hrvatska-osobni-identifikacijski-broj-typescript/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-typescript/spec/index.md) |
| Zig | [`hrvatska-osobni-identifikacijski-broj-zig`](hrvatska-osobni-identifikacijski-broj-zig/) | [README](hrvatska-osobni-identifikacijski-broj-zig/README.md) | [spec](hrvatska-osobni-identifikacijski-broj-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).
