// ==== hrvatska-osobni-identifikacijski-broj
/// The longest compact form a valid value can have.
const max_compact_length: usize = 11;

fn validateCompact(s: []const u8) ?ErrorKind {
    // Only digits (else Characters), exactly eleven (else Length).
    if (checkDigits(s, &.{11})) |e| return e;
    // Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
    // date or other meaning, so the check is the only rule.
    var buf: [11]i64 = undefined;
    const d = digitsOf(s, &buf);
    // ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    // 10 (with 0 replaced by 10), then double modulo 11.
    var a: i64 = 10;
    for (d[0..10]) |n| {
        // Add the digit modulo 10.
        a = @mod(a + n, 10);
        // Use 10 instead of 0, so the doubling below never collapses to 0.
        if (a == 0) a = 10;
        // Double modulo 11.
        a = @mod(a * 2, 11);
    }
    // The check digit is 11 minus the final value, with 10 written as 0.
    const check = if (11 - a == 10) 0 else 11 - a;
    // The eleventh digit must match; otherwise Checksum.
    if (check == d[10]) return null;
    return .checksum;
}
// TESTS
test "checks_iso7064_mod_11_10" {
    try expect("69435151530", null);
    try expect("10000000000", null);
    try expect("69435151531", .checksum);
}
