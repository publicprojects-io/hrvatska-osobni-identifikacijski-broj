/**
 * Validate the Personal Identification Number (OIB) of Croatia (Osobni identifikacijski broj (OIB)).
 *
 * <p>Eleven-digit code: ten randomly assigned digits with no information about the holder, followed by
 * an ISO 7064 MOD 11,10 check digit. OIB is unique, unchangeable, and unrepeatable, and is the
 * permanent identification code of every Croatian citizen and every legal person headquartered in
 * Croatia.
 *
 * <p>Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
 *
 * <p>The rules are tried in order and the first one broken is reported:
 *
 * <ul>
 *   <li>{@link ErrorKind#CHARACTERS}: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.</li>
 *   <li>{@link ErrorKind#LENGTH}: too few or too many characters once separators are removed.</li>
 *   <li>{@link ErrorKind#CHECKSUM}: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.</li>
 * </ul>
 *
 * <p>Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A
 * value that passes is well formed; it does not prove that the identifier was issued.
 *
 * <p>This package is the Java twin of the Rust crate {@code hrvatska-osobni-identifikacijski-broj}: same rules, same error
 * kinds, same worked examples. The contract is in {@code spec/index.md}.
 */
package io.publicprojects.hrvatska_osobni_identifikacijski_broj;
