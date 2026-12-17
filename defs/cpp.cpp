// ==== hrvatska-osobni-identifikacijski-broj
inline std::optional<error_kind> validate_compact(std::string_view s) {
    // Only digits (else Characters), exactly eleven (else Length).
    if (auto e = check_digits(s, {11})) {
        return e;
    }
    // Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
    // date or other meaning, so the check is the only rule.
    const auto d = digits_of(s);
    // ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    // 10 (with 0 replaced by 10), then double modulo 11.
    long long a = 10;
    for (std::size_t i = 0; i < 10; ++i) {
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
    const long long check = 11 - a == 10 ? 0 : 11 - a;
    // The eleventh digit must match; otherwise Checksum.
    if (check == d[10]) {
        return std::nullopt;
    }
    return error_kind::checksum;
}
// TESTS
void test_checks_iso7064_mod_11_10() {
    expect("69435151530", std::nullopt);
    expect("10000000000", std::nullopt);
    expect("69435151531", error_kind::checksum);
}
