// ==== hrvatska-osobni-identifikacijski-broj
static E validate_compact(const char *s, size_t n) {
    // Only digits (else Characters), exactly eleven (else Length).
    E r = check_digits(s, n, (const size_t[]){11}, 1);
    if (r != E_OK) {
        return r;
    }
    // Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
    // date or other meaning, so the check is the only rule.
    uint32_t d[11];
    digits_of(s, n, d);
    // ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    // 10 (with 0 replaced by 10), then double modulo 11.
    uint32_t a = 10;
    for (size_t i = 0; i < 10; i++) {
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
    uint32_t check = 11 - a == 10 ? 0 : 11 - a;
    // The eleventh digit must match; otherwise Checksum.
    return check == d[10] ? E_OK : E_CHECKSUM;
}
// TESTS
static void test_checks_iso7064_mod_11_10(void) {
    expect("69435151530", E_OK);
    expect("10000000000", E_OK);
    expect("69435151531", E_CHECKSUM);
}
