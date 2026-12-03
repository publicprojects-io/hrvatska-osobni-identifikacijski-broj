// Package hrvatska_osobni_identifikacijski_broj validates the Personal Identification Number (OIB)
// of Croatia (Osobni identifikacijski broj (OIB)).
//
// Eleven-digit code: ten randomly assigned digits with no information about the holder, followed by
// an ISO 7064 MOD 11,10 check digit. OIB is unique, unchangeable, and unrepeatable, and is the
// permanent identification code of every Croatian citizen and every legal person headquartered in
// Croatia.
//
// Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
//
// The rules are tried in order and the first one broken is reported:
//
//   - Characters: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
//   - Length: too few or too many characters once separators are removed.
//   - Checksum: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
//
// Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
// that passes is well formed; it does not prove that the identifier was issued.
//
// This module is the Go twin of the Rust crate hrvatska-osobni-identifikacijski-broj: same rules,
// same error kinds, same worked examples. The contract is in spec/index.md.
package hrvatska_osobni_identifikacijski_broj

// ErrorKind is why an identifier failed validation: which rule it broke. It implements error,
// and its message never contains any part of the input, so it is safe to log. The kinds are the
// same in every identifier module of this family, and match the Rust crates' Error variants.
type ErrorKind int

// none is the internal "no rule broken" result of the validator; Validate turns it into nil.
const none ErrorKind = -1

const (
	// Characters: Characters that cannot appear in this identifier. For this identifier: a character
	// outside the identifier's alphabet, such as a letter where only digits belong, a lower-case
	// letter, or a symbol.
	Characters ErrorKind = iota

	// Length: The wrong number of characters. For this identifier: too few or too many characters once
	// separators are removed.
	Length

	// Checksum: The check digit or check letter does not match. For this identifier: the check digit
	// or check letter does not match the rest of the number, which usually means a typing mistake.
	Checksum

	// Date: An embedded date of birth that is not a real calendar date. Never reported by this
	// identifier; it exists so that every identifier package has the same error kinds.
	Date

	// Structure: Another structural rule of the scheme (an unassigned prefix, a reserved block, an
	// impossible serial). Never reported by this identifier; it exists so that every identifier
	// package has the same error kinds.
	Structure
)

// Error returns a short lower-case description of the rule, the same text as the Rust crate's
// Display. It never contains any part of the input.
func (k ErrorKind) Error() string {
	switch k {
	case Characters:
		return "characters that cannot appear in this identifier"
	case Length:
		return "the wrong number of characters"
	case Checksum:
		return "the check digit or check letter does not match"
	case Date:
		return "an embedded date that is not a real calendar date"
	case Structure:
		return "a structural rule of the scheme is broken"
	}
	return "unknown error kind"
}

// String returns the kind's name, such as "Checksum".
func (k ErrorKind) String() string {
	switch k {
	case Characters:
		return "Characters"
	case Length:
		return "Length"
	case Checksum:
		return "Checksum"
	case Date:
		return "Date"
	case Structure:
		return "Structure"
	}
	return "ErrorKind(?)"
}

// Validate validates a Personal Identification Number (OIB) (Croatia). The value is first reduced
// to its Compact form; the rules then run in order and the first one broken is returned as an
// ErrorKind. It returns nil when every rule passes. A passing value is well formed; it is not proof
// that the identifier was issued.
func Validate(value string) error {
	// Separators are removed first, then the identifier's own rules run on what remains.
	if k := validateCompact(compactUnchecked(value)); k != none {
		return k
	}
	return nil
}

// IsValid reports whether Validate accepts the identifier.
func IsValid(value string) bool {
	return Validate(value) == nil
}

// Compact returns the form that is validated and stored. The identifier with its separators (space,
// dot, dash, slash) removed; nothing else is touched. It never fails: validation, not
// normalization, decides whether a value is acceptable. Applying it twice gives the same result as
// applying it once.
func Compact(value string) string {
	return compactUnchecked(value)
}

// HrvatskaOsobniIdentifikacijskiBroj is a Personal Identification Number (OIB) (Croatia) that has
// passed Validate, held in its Compact form. Make one with Parse; two spellings of one identifier
// give equal values. The zero value holds an empty string and was never validated.
type HrvatskaOsobniIdentifikacijskiBroj struct {
	value string
}

// Parse validates the identifier and keeps its Compact form. The error, when not nil, is the
// ErrorKind of the first rule broken.
func Parse(value string) (HrvatskaOsobniIdentifikacijskiBroj, error) {
	normalized := compactUnchecked(value)
	if k := validateCompact(normalized); k != none {
		return HrvatskaOsobniIdentifikacijskiBroj{}, k
	}
	return HrvatskaOsobniIdentifikacijskiBroj{value: normalized}, nil
}

// String returns the Compact form, without separators.
func (id HrvatskaOsobniIdentifikacijskiBroj) String() string {
	return id.value
}

// MarshalText returns the Compact form, so encoding/json writes the identifier as a string.
func (id HrvatskaOsobniIdentifikacijskiBroj) MarshalText() ([]byte, error) {
	return []byte(id.value), nil
}

// UnmarshalText validates the text as Parse does.
func (id *HrvatskaOsobniIdentifikacijskiBroj) UnmarshalText(text []byte) error {
	parsed, err := Parse(string(text))
	if err != nil {
		return err
	}
	*id = parsed
	return nil
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or none when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

func validateCompact(s string) ErrorKind {
	// Only digits (else Characters), exactly eleven (else Length).
	if e := checkDigits(s, 11); e != none {
		return e
	}
	// Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
	// date or other meaning, so the check is the only rule.
	d := digitsOf(s)
	// ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
	// 10 (with 0 replaced by 10), then double modulo 11.
	a := 10
	for _, n := range d[:10] {
		// Add the digit modulo 10.
		a = (a + n) % 10
		// Use 10 instead of 0, so the doubling below never collapses to 0.
		if a == 0 {
			a = 10
		}
		// Double modulo 11.
		a = a * 2 % 11
	}
	// The check digit is 11 minus the final value, with 10 written as 0.
	check := 11 - a
	if check == 10 {
		check = 0
	}
	// The eleventh digit must match; otherwise Checksum.
	if check == d[10] {
		return none
	}
	return Checksum
}

// compactUnchecked removes separators; see Compact.
func compactUnchecked(value string) string {
	return stripSeparators(value)
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier module carries its own copy of the helpers it uses, so the
// modules share no code and have no dependencies.

// stripSeparators returns the identifier with its separators (space, dot, dash, slash)
// removed; nothing else is touched.
func stripSeparators(value string) string {
	out := make([]byte, 0, len(value))
	for i := 0; i < len(value); i++ {
		switch value[i] {
		case ' ', '.', '-', '/':
		default:
			out = append(out, value[i])
		}
	}
	return string(out)
}

// isDigits reports whether s is non-empty and every byte is an ASCII digit.
func isDigits(s string) bool {
	if len(s) == 0 {
		return false
	}
	for i := 0; i < len(s); i++ {
		if s[i] < '0' || s[i] > '9' {
			return false
		}
	}
	return true
}

// checkDigits requires every byte to be a digit (else Characters) and the length to be one of
// the allowed lengths (else Length); it returns none when both hold.
func checkDigits(s string, lengths ...int) ErrorKind {
	if !isDigits(s) {
		return Characters
	}
	for _, length := range lengths {
		if len(s) == length {
			return none
		}
	}
	return Length
}

// digitsOf returns the value of each byte of an all-digit string.
func digitsOf(s string) []int {
	digits := make([]int, len(s))
	for i := 0; i < len(s); i++ {
		digits[i] = int(s[i]) - '0'
	}
	return digits
}
