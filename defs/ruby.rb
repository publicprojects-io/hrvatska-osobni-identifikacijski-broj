# ==== hrvatska-osobni-identifikacijski-broj
def validate_compact(s)
  # Only digits (else Characters), exactly eleven (else Length).
  shape = check_digits(s, 11)
  return shape if shape

  # Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
  # date or other meaning, so the check is the only rule.
  d = digits_of(s)
  # ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
  # 10 (with 0 replaced by 10), then double modulo 11.
  a = 10
  d[0...10].each do |n|
    # Add the digit modulo 10.
    a = (a + n) % 10
    # Use 10 instead of 0, so the doubling below never collapses to 0.
    a = 10 if a.zero?
    # Double modulo 11.
    a = a * 2 % 11
  end
  # The check digit is 11 minus the final value, with 10 written as 0.
  check = 11 - a == 10 ? 0 : 11 - a
  # The eleventh digit must match; otherwise Checksum.
  check == d[10] ? nil : :checksum
end
# TESTS
def test_checks_iso7064_mod_11_10
  assert_kind "69435151530", nil
  assert_kind "10000000000", nil
  assert_kind "69435151531", :checksum
end
