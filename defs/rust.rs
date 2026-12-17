// ==== hrvatska-osobni-identifikacijski-broj
// EXAMPLE: "69435151530"
/// Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
fn validate_compact(s: &str) -> Result<(), E> {
    // Only digits (else Characters), exactly eleven (else Length).
    check_digits(s, &[11])?;
    // Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
    // date or other meaning, so the check is the only rule.
    let d = digits_of(s);
    // ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    // 10 (with 0 replaced by 10), then double modulo 11.
    let mut a = 10;
    for n in &d[..10] {
        // Add the digit modulo 10.
        a = (a + n) % 10;
        // Use 10 instead of 0, so the doubling below never collapses to 0.
        if a == 0 {
            a = 10;
        }
        // Double modulo 11.
        a = a * 2 % 11;
    }
    // The check digit is 11 minus the final value, with 10 written as 0.
    let check = if 11 - a == 10 { 0 } else { 11 - a };
    // The eleventh digit must match; otherwise Checksum.
    if check == d[10] { Ok(()) } else { Err(E::Checksum) }
}
// TESTS
#[test]
fn checks_iso7064_mod_11_10() {
    assert_eq!(validate("69435151530"), Ok(()));
    assert_eq!(validate("10000000000"), Ok(()));
    assert_eq!(validate("69435151531"), Err(E::Checksum));
}
