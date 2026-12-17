# ==== hrvatska-osobni-identifikacijski-broj
defp validate_compact(s) do
  # Only digits (else Characters), exactly eleven (else Length).
  with :ok <- check_digits(s, [11]) do
    # Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
    # date or other meaning, so the check is the only rule.
    d = digits_of(s)
    # ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    # 10 (with 0 replaced by 10), then double modulo 11.
    a =
      Enum.reduce(Enum.take(d, 10), 10, fn n, a ->
        # Add the digit modulo 10.
        a = rem(a + n, 10)
        # Use 10 instead of 0, so the doubling below never collapses to 0.
        a = if a == 0, do: 10, else: a
        # Double modulo 11.
        rem(a * 2, 11)
      end)

    # The check digit is 11 minus the final value, with 10 written as 0.
    check = if 11 - a == 10, do: 0, else: 11 - a
    # The eleventh digit must match; otherwise Checksum.
    if check == Enum.at(d, 10), do: :ok, else: {:error, :checksum}
  end
end
# TESTS
test "checks iso7064 mod 11 10" do
  expect("69435151530", :ok)
  expect("10000000000", :ok)
  expect("69435151531", :checksum)
end
