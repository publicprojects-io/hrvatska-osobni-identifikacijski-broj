// ==== hrvatska-osobni-identifikacijski-broj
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
// TESTS
func TestChecksIso7064Mod1110(t *testing.T) {
	expect(t, "69435151530", none)
	expect(t, "10000000000", none)
	expect(t, "69435151531", Checksum)
}
