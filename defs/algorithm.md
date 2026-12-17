## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

1. **Characters and length.** Every character of `s` must be an ASCII digit, else report
   `Characters`; `len(s)` must be 11, else report `Length`. This is `check_digits(s, [11])`.
2. **ISO 7064 MOD 11,10.** `d = digits_of(s)`. Start with `a = 10`. For each of `d[0]` to
   `d[9]` in order: `a = (a + digit) mod 10`; if `a` is 0, set it to 10; then
   `a = (a * 2) mod 11`. The check is `11 - a`, written as 0 when it is 10. It must equal
   `d[10]`, else report `Checksum`.
3. Accept.

## Pseudocode

```text
function validate_compact(s):
    check_digits(s, [11])                                      # Characters, Length
    d = digits_of(s)
    a = 10
    for i in 0..10:
        a = (a + d[i]) mod 10
        if a == 0: a = 10
        a = (a * 2) mod 11
    check = 0 if 11 - a == 10 else 11 - a
    if check != d[10]:
        report Checksum                                        # Checksum
    accept
```

## Notes

- After the loop `a` is 1 to 10, so `11 - a` is 1 to 10 and the check is always a single digit.
- The OIB carries no date or other meaning; the check digit is the only rule.
- Non-ASCII input fails step 1, so it is always `Characters`; so is the empty string.
