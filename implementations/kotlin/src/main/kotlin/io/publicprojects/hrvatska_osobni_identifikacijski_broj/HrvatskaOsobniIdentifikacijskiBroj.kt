package io.publicprojects.hrvatska_osobni_identifikacijski_broj

/**
 * A Personal Identification Number (OIB) (Croatia) that has passed validate, held in its compact
 * form; its companion object holds the functions that validate one.
 *
 * Eleven-digit code: ten randomly assigned digits with no information about the holder, followed by
 * an ISO 7064 MOD 11,10 check digit. OIB is unique, unchangeable, and unrepeatable, and is the
 * permanent identification code of every Croatian citizen and every legal person headquartered in
 * Croatia.
 *
 * Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * The constructor is private: the only ways to make a value are [parse] and [parseOrNull], and
 * both validate first, so holding one proves the value is well formed. Equality uses the compact
 * form, so two spellings of the same identifier are equal. This is a plain class rather than a
 * value class so that Java callers see ordinary method names.
 *
 * This package is the Kotlin twin of the Rust crate `hrvatska-osobni-identifikacijski-broj`: same
 * rules, same error kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * ```kotlin
 * HrvatskaOsobniIdentifikacijskiBroj.validate("69435151530") // null
 * HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530").value // "69435151530"
 * ```
 *
 * @property value The identifier in its [compact] form.
 */
class HrvatskaOsobniIdentifikacijskiBroj private constructor(val value: String) : Comparable<HrvatskaOsobniIdentifikacijskiBroj> {
    /** True when both hold the same compact form. */
    override fun equals(other: Any?): Boolean = other is HrvatskaOsobniIdentifikacijskiBroj && value == other.value

    override fun hashCode(): Int = value.hashCode()

    /** Orders by the compact form. */
    override fun compareTo(other: HrvatskaOsobniIdentifikacijskiBroj): Int = value.compareTo(other.value)

    /** The [compact] form, without separators. */
    override fun toString(): String = value

    companion object {
        /**
         * Validates a Personal Identification Number (OIB) (Croatia). The value is first
         * reduced to its [compact] form; the rules then run in order and the first one broken is
         * returned. The errors this identifier can report, in that order:
         *
         * - [ErrorKind.CHARACTERS]: a character outside the identifier's alphabet, such as a letter
         *   where only digits belong, a lower-case letter, or a symbol.
         * - [ErrorKind.LENGTH]: too few or too many characters once separators are removed.
         * - [ErrorKind.CHECKSUM]: the check digit or check letter does not match the rest of the
         *   number, which usually means a typing mistake.
         *
         * @param value the identifier as typed or stored, with or without separators
         * @return null when every rule passes, otherwise the first rule broken. A passing value is
         *     well formed; it is not proof that the identifier was issued.
         */
        @JvmStatic
        fun validate(value: String): ErrorKind? =
            // Separators are removed first, then the identifier's own rules run on what remains.
            validateCompact(compactUnchecked(value))

        /**
         * True when [validate] accepts the identifier.
         *
         * @param value the identifier as typed or stored
         */
        @JvmStatic
        fun isValid(value: String): Boolean = validate(value) == null

        /**
         * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
         * touched.
         *
         * [validate] calls this first, and [HrvatskaOsobniIdentifikacijskiBroj] stores its result.
         * It never fails on a string: validation, not normalization, decides whether a value is
         * acceptable. Applying it twice gives the same result as applying it once.
         *
         * @param value the identifier as typed or stored
         * @return the compact form
         */
        @JvmStatic
        fun compact(value: String): String = compactUnchecked(value)

        /**
         * Validates the identifier and keeps its [compact] form.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier
         * @throws IdentifierException naming the first rule broken
         */
        @JvmStatic
        fun parse(value: String): HrvatskaOsobniIdentifikacijskiBroj {
            validate(value)?.let { throw IdentifierException(it) }
            return HrvatskaOsobniIdentifikacijskiBroj(compactUnchecked(value))
        }

        /**
         * Like [parse], but returns null instead of throwing for an invalid value.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier, or null
         */
        @JvmStatic
        fun parseOrNull(value: String): HrvatskaOsobniIdentifikacijskiBroj? = if (isValid(value)) HrvatskaOsobniIdentifikacijskiBroj(compactUnchecked(value)) else null

        // -------------------------------------------------------------------------------------
        // The validator. It receives the compact form and applies the scheme's rules in order,
        // returning the first rule broken, or null when every rule passes. It returns exactly
        // what the Rust crate's validator returns for the same input.

        private fun validateCompact(s: String): ErrorKind? {
            // Only digits (else CHARACTERS), exactly eleven (else LENGTH).
            checkDigits(s, 11)?.let { return it }
            // Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
            // date or other meaning, so the check is the only rule.
            val d = digitsOf(s)
            // ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
            // 10 (with 0 replaced by 10), then double modulo 11.
            var a = 10
            for (i in 0 until 10) {
                // Add the digit modulo 10.
                a = (a + d[i]) % 10
                // Use 10 instead of 0, so the doubling below never collapses to 0.
                if (a == 0) {
                    a = 10
                }
                // Double modulo 11.
                a = a * 2 % 11
            }
            // The check digit is 11 minus the final value, with 10 written as 0.
            val check = if (11 - a == 10) 0 else 11 - a
            // The eleventh digit must match; otherwise CHECKSUM.
            return if (check == d[10]) null else ErrorKind.CHECKSUM
        }

        /** Separators removed; see [compact]. */
        private fun compactUnchecked(value: String): String = stripSeparators(value)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies beyond the Kotlin standard library.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
private fun stripSeparators(value: String): String =
    value.filter { it != ' ' && it != '.' && it != '-' && it != '/' }

/** True when [s] is non-empty and every character is an ASCII digit. */
private fun isDigits(s: String): Boolean = s.isNotEmpty() && s.all { it in '0'..'9' }

/**
 * Every character a digit (else [ErrorKind.CHARACTERS]), and one of the allowed [lengths] (else
 * [ErrorKind.LENGTH]); null when both hold.
 */
private fun checkDigits(s: String, vararg lengths: Int): ErrorKind? = when {
    !isDigits(s) -> ErrorKind.CHARACTERS
    s.length in lengths -> null
    else -> ErrorKind.LENGTH
}

/** The value of each character of an all-digit string. */
private fun digitsOf(s: String): IntArray = IntArray(s.length) { s[it] - '0' }
