# PublicProjects.HrvatskaOsobniIdentifikacijskiBroj

Validate the **Personal Identification Number (OIB)** of **Croatia** — Osobni identifikacijski broj (OIB) (Hrvatska) — in C#.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C# twin of the Rust crate [`hrvatska-osobni-identifikacijski-broj`](https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/rust): same rules, same results.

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
dotnet add package PublicProjects.HrvatskaOsobniIdentifikacijskiBroj
```

The package targets .NET 8 or later. Everything is in the `PublicProjects` namespace, under names unique to this identifier, so it can be used alongside the other identifier packages of this family.

## Quick start

```csharp
using PublicProjects;

// A well-formed value passes.
HrvatskaOsobniIdentifikacijskiBroj.Validate("69435151530"); // null
HrvatskaOsobniIdentifikacijskiBroj.IsValid("69435151530"); // true

// A malformed value fails with the rule it broke.
HrvatskaOsobniIdentifikacijskiBroj.Validate("\u00a79435151530"); // HrvatskaOsobniIdentifikacijskiBrojError.Characters
```

## Tutorial

### 1. Validate what the user typed

```csharp
using PublicProjects;
using Xunit;

var typed = "69435151530";
if (HrvatskaOsobniIdentifikacijskiBroj.Validate(typed) is null)
{
    // Accept the value.
}
Assert.True(HrvatskaOsobniIdentifikacijskiBroj.IsValid(typed));
```

### 2. Tell the user what is wrong

```csharp
using PublicProjects;
using Xunit;

static string Message(HrvatskaOsobniIdentifikacijskiBrojError error) => error switch
{
        HrvatskaOsobniIdentifikacijskiBrojError.Characters => "This number contains characters that are not allowed.",
        HrvatskaOsobniIdentifikacijskiBrojError.Length => "This number has the wrong number of characters.",
        HrvatskaOsobniIdentifikacijskiBrojError.Checksum => "This number looks mistyped: its check digit does not match.",
        HrvatskaOsobniIdentifikacijskiBrojError.Date => "The date of birth in this number is not a real date.",
        HrvatskaOsobniIdentifikacijskiBrojError.Structure => "This number does not follow the issuing rules.",
    _ => "This number is not valid.",
};

var error = HrvatskaOsobniIdentifikacijskiBroj.Validate("\u00a79435151530");
Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
```

### 3. Keep the validated value

```csharp
using PublicProjects;
using Xunit;

static string Record(HrvatskaOsobniIdentifikacijskiBroj id) => $"stored {id.Value.Length} characters";

var id = HrvatskaOsobniIdentifikacijskiBroj.Parse("69435151530");
Assert.Equal("69435151530", id.Value);
Assert.Equal("stored 11 characters", Record(id));
```

### 4. Normalize before storing

```csharp
using PublicProjects;
using Xunit;

Assert.Equal("69435151530", HrvatskaOsobniIdentifikacijskiBroj.Compact("69435151530"));
```

### 5. Check many values at once

```csharp
using PublicProjects;
using Xunit;

string[] inputs = ["69435151530", "\u00a79435151530", ""];
var accepted = inputs.Where(HrvatskaOsobniIdentifikacijskiBroj.IsValid).ToArray();
Assert.Equal(new[] { "69435151530" }, accepted);

var problems = inputs.Select(HrvatskaOsobniIdentifikacijskiBroj.Validate).Where(error => error is not null).ToArray();
Assert.Equal(2, problems.Length);
```

### 6. Catch an invalid value

```csharp
using PublicProjects;
using Xunit;

var thrown = Assert.Throws<HrvatskaOsobniIdentifikacijskiBrojException>(() => HrvatskaOsobniIdentifikacijskiBroj.Parse("\u00a79435151530"));
Assert.Equal(HrvatskaOsobniIdentifikacijskiBrojError.Characters, thrown.Error);
Assert.False(HrvatskaOsobniIdentifikacijskiBroj.TryParse("\u00a79435151530", out _));
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `69435151530` | `null` |
| `69435151531` | `HrvatskaOsobniIdentifikacijskiBrojError.Checksum` |
| `6943515153` | `HrvatskaOsobniIdentifikacijskiBrojError.Length` |
| `10000000000` | `null` |
| `§9435151530` | `HrvatskaOsobniIdentifikacijskiBrojError.Characters` |

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Validation rules

Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `HrvatskaOsobniIdentifikacijskiBrojError.Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§9435151530` |
| `HrvatskaOsobniIdentifikacijskiBrojError.Length` | too few or too many characters once separators are removed | `6943515153` |
| `HrvatskaOsobniIdentifikacijskiBrojError.Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `69435151531` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `HrvatskaOsobniIdentifikacijskiBroj.Validate(string) : HrvatskaOsobniIdentifikacijskiBrojError?` | Check a value; on failure, name the rule it broke. |
| `HrvatskaOsobniIdentifikacijskiBroj.IsValid(string?) : bool` | Check a value when only yes or no matters. |
| `HrvatskaOsobniIdentifikacijskiBroj.Compact(string) : string` | The normalized form that is validated and stored. |
| `HrvatskaOsobniIdentifikacijskiBroj` | A validated value: `Parse` (throws), `TryParse`, `Value`, `ToString`, equality; implements `IParsable`. |
| `HrvatskaOsobniIdentifikacijskiBrojError` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`. |
| `HrvatskaOsobniIdentifikacijskiBroj.Describe(HrvatskaOsobniIdentifikacijskiBrojError) : string` | A fixed description of each error kind. |
| `HrvatskaOsobniIdentifikacijskiBrojException` | Thrown by `Parse`; `Error` names the rule. Extends `FormatException`. |

A null string is a programming error, not invalid data: `Validate`, `Compact` and `Parse` throw `ArgumentNullException`, while `IsValid` and `TryParse` return false. Full documentation is in the XML documentation comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the XML documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Nullable reference types, warnings as errors, and the recommended .NET analyzers; trimming- and AOT-compatible.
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
dotnet test     # unit tests, worked examples and the README examples
dotnet pack -c Release
```

## References

- [Personal identification number (Croatia)](https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia))
- [Specification](spec/index.md)
- Lily Design System `hrvatska-osobni-identifikacijski-broj-input` and `hrvatska-osobni-identifikacijski-broj-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
