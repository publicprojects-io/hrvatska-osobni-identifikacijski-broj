// ==== hrvatska-osobni-identifikacijski-broj
private static ErrorKind validateCompact(String s) {
    // Only digits (else CHARACTERS), exactly eleven (else LENGTH).
    ErrorKind shape = checkDigits(s, 11);
    if (shape != null) {
        return shape;
    }
    // Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
    // date or other meaning, so the check is the only rule.
    int[] d = digitsOf(s);
    // ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    // 10 (with 0 replaced by 10), then double modulo 11.
    int a = 10;
    for (int i = 0; i < 10; i++) {
        // Add the digit modulo 10.
        a = (a + d[i]) % 10;
        // Use 10 instead of 0, so the doubling below never collapses to 0.
        if (a == 0) {
            a = 10;
        }
        // Double modulo 11.
        a = a * 2 % 11;
    }
    // The check digit is 11 minus the final value, with 10 written as 0.
    int check = 11 - a == 10 ? 0 : 11 - a;
    // The eleventh digit must match; otherwise CHECKSUM.
    return check == d[10] ? null : ErrorKind.CHECKSUM;
}
// TESTS
@Test
void checksIso7064Mod1110() {
    expect("69435151530", null);
    expect("10000000000", null);
    expect("69435151531", ErrorKind.CHECKSUM);
}
