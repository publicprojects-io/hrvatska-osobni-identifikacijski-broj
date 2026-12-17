// ==== hrvatska-osobni-identifikacijski-broj
function validateCompact(s: string): ErrorKind | null {
    // Only digits (else Characters), exactly eleven (else Length).
    const e = checkDigits(s, [11]);
    if (e) return e;
    // Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
    // date or other meaning, so the check is the only rule.
    const d = digitsOf(s);
    // ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    // 10 (with 0 replaced by 10), then double modulo 11.
    let a = 10;
    for (const n of d.slice(0, 10)) {
        // Add the digit modulo 10.
        a = (a + n) % 10;
        // Use 10 instead of 0, so the doubling below never collapses to 0.
        if (a === 0) a = 10;
        // Double modulo 11.
        a = (a * 2) % 11;
    }
    // The check digit is 11 minus the final value, with 10 written as 0.
    const check = 11 - a === 10 ? 0 : 11 - a;
    // The eleventh digit must match; otherwise Checksum.
    return check === d[10] ? null : "Checksum";
}
// TESTS
test("checks iso7064 mod 11 10", () => {
    expect(validate("69435151530")).toEqual({ valid: true });
    expect(validate("10000000000")).toEqual({ valid: true });
    expect(validate("69435151531")).toEqual({ valid: false, error: "Checksum" });
});
