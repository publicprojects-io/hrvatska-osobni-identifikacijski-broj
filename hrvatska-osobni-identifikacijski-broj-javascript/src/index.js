/**
 * # Personal Identification Number (OIB) — Croatia
 *
 * Validate the Personal Identification Number (OIB) of Croatia (Osobni identifikacijski broj
 * (OIB)).
 *
 * Eleven-digit code: ten randomly assigned digits with no information about the holder, followed by
 * an ISO 7064 MOD 11,10 check digit. OIB is unique, unchangeable, and unrepeatable, and is the
 * permanent identification code of every Croatian citizen and every legal person headquartered in
 * Croatia.
 *
 * **Where to find it:** Croatian national identity card (Osobna iskaznica), passport, driving
 * licence, tax records (Porezna uprava lookup), and most personal documents.
 *
 * | | |
 * |---|---|
 * | Country | Croatia (Hrvatska), ISO 3166 code `HR` |
 * | Identifier | Personal Identification Number (OIB) |
 * | Native name | Osobni identifikacijski broj (OIB) |
 * | Check digit | yes, verified by this package |
 *
 * ## Format
 *
 * 11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every
 * Croatian citizen and legal person.
 *
 * ## Validation rules
 *
 * Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Checksum"`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```js
 * import { validate, HrvatskaOsobniIdentifikacijskiBroj } from "@publicprojects/hrvatska-osobni-identifikacijski-broj-with-javascript";
 *
 * validate("69435151530"); // { valid: true }
 * HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530").value; // "69435151530"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `hrvatska-osobni-identifikacijski-broj`:
 * same rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @module
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 *
 * - `"Characters"`: reported for a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: reported for too few or too many characters once separators are removed.
 * - `"Checksum"`: reported for the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 * - `"Date"`: never reported by this identifier.
 * - `"Structure"`: never reported by this identifier.
 *
 * @typedef {"Characters" | "Length" | "Checksum" | "Date" | "Structure"} ErrorKind
 */

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 *
 * @typedef {{ readonly valid: true } | { readonly valid: false; readonly error: ErrorKind }} ValidationResult
 */

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```js
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 *
 * @type {Readonly<Record<ErrorKind, string>>}
 */
export const ERROR_MESSAGES = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * Thrown by {@link HrvatskaOsobniIdentifikacijskiBroj.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```js
 * try {
 *     HrvatskaOsobniIdentifikacijskiBroj.parse("§9435151530");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /**
     * @param {ErrorKind} kind - The rule the value broke.
     */
    constructor(kind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        /**
         * The rule the value broke.
         *
         * @readonly
         * @type {ErrorKind}
         */
        this.kind = kind;
    }
}

/**
 * The one valid result, shared because it carries no data.
 *
 * @type {ValidationResult}
 */
const VALID = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @param {unknown} value - The argument to check.
 * @param {string} name - The function name, for the error message.
 * @returns {string} The value, now known to be a string.
 * @throws {TypeError} when `value` is not a string.
 */
function requireString(value, name) {
    if (typeof value !== "string") {
        throw new TypeError(`${name}: expected a string, got ${typeof value}`);
    }
    return value;
}

/**
 * Validates a Personal Identification Number (OIB) (Croatia).
 *
 * Eleven digits, the last the ISO 7064 MOD 11,10 check of the first ten.
 *
 * The value is first reduced to its {@link compact} form; the rules then run in order and the
 * first one broken is returned. The errors this identifier can report, in that order:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Checksum"`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 *
 * @example
 * ```js
 * validate("69435151530"); // { valid: true }
 * validate("§9435151530"); // { valid: false, error: "Characters" }
 * ```
 *
 * @param {string} value - The identifier as typed or stored, with or without separators.
 * @returns {ValidationResult} `{ valid: true }`, or `{ valid: false, error }` naming the first
 *   rule broken. A valid value is well formed; it is not proof that the identifier was issued.
 * @throws {TypeError} when `value` is not a string.
 */
export function validate(value) {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @example
 * ```js
 * isValid("69435151530"); // true
 * isValid(""); // false
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {boolean} Whether the identifier is well formed.
 * @throws {TypeError} when `value` is not a string.
 */
export function isValid(value) {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link HrvatskaOsobniIdentifikacijskiBroj} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @example
 * ```js
 * compact("69435151530"); // "69435151530"
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {string} The compact form.
 * @throws {TypeError} when `value` is not a string.
 */
export function compact(value) {
    return compactUnchecked(requireString(value, "compact"));
}

/** Proves that a call to the {@link HrvatskaOsobniIdentifikacijskiBroj} constructor comes from this module. */
const CONSTRUCT = Symbol("HrvatskaOsobniIdentifikacijskiBroj");

/**
 * A Personal Identification Number (OIB) (Croatia) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link HrvatskaOsobniIdentifikacijskiBroj.parse} and
 * {@link HrvatskaOsobniIdentifikacijskiBroj.tryParse}, and both validate first, so holding a `HrvatskaOsobniIdentifikacijskiBroj` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```js
 * const id = HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530");
 * id.value; // "69435151530"
 * String(id); // "69435151530"
 * JSON.stringify({ id }); // "{\"id\":\"69435151530\"}"
 * ```
 */
export class HrvatskaOsobniIdentifikacijskiBroj {
    /** @type {string} */
    #value;

    /**
     * Private: use {@link HrvatskaOsobniIdentifikacijskiBroj.parse} or {@link HrvatskaOsobniIdentifikacijskiBroj.tryParse}.
     *
     * @private
     * @param {symbol} token - The module's private construction token.
     * @param {string} value - The compact form of a valid identifier.
     * @throws {TypeError} when called from outside this module.
     */
    constructor(token, value) {
        if (token !== CONSTRUCT) {
            throw new TypeError("HrvatskaOsobniIdentifikacijskiBroj: use HrvatskaOsobniIdentifikacijskiBroj.parse or HrvatskaOsobniIdentifikacijskiBroj.tryParse");
        }
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @example
     * ```js
     * HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530").value; // "69435151530"
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {HrvatskaOsobniIdentifikacijskiBroj} The validated identifier.
     * @throws {IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws {TypeError} when `value` is not a string.
     */
    static parse(value) {
        const normalized = compactUnchecked(requireString(value, "HrvatskaOsobniIdentifikacijskiBroj.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new HrvatskaOsobniIdentifikacijskiBroj(CONSTRUCT, normalized);
    }

    /**
     * Like {@link HrvatskaOsobniIdentifikacijskiBroj.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @example
     * ```js
     * HrvatskaOsobniIdentifikacijskiBroj.tryParse("§9435151530"); // undefined
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {HrvatskaOsobniIdentifikacijskiBroj | undefined} The validated identifier, or `undefined` when it is invalid.
     * @throws {TypeError} when `value` is not a string.
     */
    static tryParse(value) {
        const normalized = compactUnchecked(requireString(value, "HrvatskaOsobniIdentifikacijskiBroj.tryParse"));
        return validateCompact(normalized) === null ? new HrvatskaOsobniIdentifikacijskiBroj(CONSTRUCT, normalized) : undefined;
    }

    /**
     * The identifier in its {@link compact} form.
     *
     * @returns {string}
     */
    get value() {
        return this.#value;
    }

    /**
     * True when both hold the same identifier (compared in {@link compact} form).
     *
     * @param {unknown} other - The identifier to compare with.
     * @returns {boolean}
     */
    equals(other) {
        return other instanceof HrvatskaOsobniIdentifikacijskiBroj && this.#value === other.#value;
    }

    /**
     * The {@link compact} form, without separators.
     *
     * @returns {string}
     */
    toString() {
        return this.#value;
    }

    /**
     * The {@link compact} form, so `JSON.stringify` writes the identifier as a string.
     *
     * @returns {string}
     */
    toJSON() {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

/**
 * The scheme's rules, applied in order to the compact form: the first rule broken, or `null`
 * when every rule passes. Returns exactly what the Rust crate's `validate_compact` returns.
 *
 * @param {string} s
 * @returns {ErrorKind | null}
 */
function validateCompact(s) {
    // Only digits (else Characters), exactly eleven (else Length).
    const e = checkDigits(s, [11]);
    if (e) return e;
    // Digit values: d[0..10] the random number, d[10] the check digit. The OIB carries no
    // date or other meaning, so the check is the only rule.
    const d = digitsOf(s);
    // ISO 7064 MOD 11,10 is a hybrid system: start with 10, and for each digit add it modulo
    // 10 (with 0 replaced by 10), then double modulo 11.
    let a = 10;
    for (const n of d.slice(0, 10)) {
        // Add the digit modulo 10.
        a = (a + n) % 10;
        // Use 10 instead of 0, so the doubling below never collapses to 0.
        if (a === 0) a = 10;
        // Double modulo 11.
        a = (a * 2) % 11;
    }
    // The check digit is 11 minus the final value, with 10 written as 0.
    const check = 11 - a === 10 ? 0 : 11 - a;
    // The eleventh digit must match; otherwise Checksum.
    return check === d[10] ? null : "Checksum";
}

/**
 * Separators removed; see the exported `compact`.
 *
 * @param {string} value
 * @returns {string}
 */
function compactUnchecked(value) {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies.

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param {string} value
 * @returns {string}
 */
function stripSeparators(value) {
    return value.replace(/[ .\-/]/g, "");
}

/**
 * True when `s` is non-empty and every character is an ASCII digit.
 *
 * @param {string} s
 * @returns {boolean}
 */
function isDigits(s) {
    return /^[0-9]+$/.test(s);
}

/**
 * Every character a digit (else `"Characters"`), and one of the allowed lengths (else
 * `"Length"`); `null` when both hold.
 *
 * @param {string} s
 * @param {readonly number[]} lengths
 * @returns {ErrorKind | null}
 */
function checkDigits(s, lengths) {
    if (!isDigits(s)) return "Characters";
    if (!lengths.includes(s.length)) return "Length";
    return null;
}

/**
 * The value of each character of an all-digit string.
 *
 * @param {string} s
 * @returns {number[]}
 */
function digitsOf(s) {
    return Array.from(s, (c) => c.charCodeAt(0) - 48);
}
