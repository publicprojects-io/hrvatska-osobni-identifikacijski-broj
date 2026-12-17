/*
 * hrvatska_osobni_identifikacijski_broj.c: the Personal Identification Number (OIB) (Croatia)
 * validator.
 *
 * The C twin of the Rust crate hrvatska-osobni-identifikacijski-broj; the public API is documented
 * in include/hrvatska_osobni_identifikacijski_broj.h and
 * the contract in spec/index.md. Every helper here is static: the only visible symbols are the
 * hrvatska_osobni_identifikacijski_broj_ functions declared in the header.
 */
#include "hrvatska_osobni_identifikacijski_broj.h"

#include <stdint.h>
#include <stdlib.h>
#include <string.h>

/* The size of the stack buffer validation compacts into. A longer compact form (far longer
 * than any identifier) is built on the heap, so that the answer is the Rust crate's for every
 * input, however long. */
#define COMPACT_STACK_BUFFER 256

/* ---------------------------------------------------------------------------------------------
 * Private helpers. Each identifier library carries its own copy of the helpers it uses, so the
 * libraries share no code and have no dependencies. */

/* Writes byte c at position at of a compact form being built in out (out_size bytes), when it
 * fits with room left for the terminating NUL; otherwise does nothing. Every compact function
 * writes through emit, so a short buffer is never overrun, and returns the full length. */
static void emit(char *out, size_t out_size, size_t at, char c) {
    if (out != NULL && at + 1 < out_size) {
        out[at] = c;
    }
}

/* The identifier (length bytes) with its separators (space, dot, dash, slash) removed; nothing
 * else is touched. Writes what fits into out (see emit) and returns the full length. */
static size_t strip_separators(const char *value, size_t length, char *out, size_t out_size) {
    size_t len = 0;
    for (size_t i = 0; i < length; i++) {
        char c = value[i];
        if (c != ' ' && c != '.' && c != '-' && c != '/') {
            emit(out, out_size, len++, c);
        }
    }
    return len;
}

/* True when byte c is an ASCII digit. */
static bool is_digit(char c) {
    return c >= '0' && c <= '9';
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit. */
static bool is_digits(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i])) {
            return false;
        }
    }
    return true;
}

/* Every byte a digit (else Characters), and the length one of the count allowed lengths (else
 * Length); HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK when both hold. */
static hrvatska_osobni_identifikacijski_broj_result check_digits(const char *s, size_t n, const size_t *lengths, size_t count) {
    if (!is_digits(s, n)) {
        return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS;
    }
    for (size_t i = 0; i < count; i++) {
        if (lengths[i] == n) {
            return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK;
        }
    }
    return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH;
}

/* The value of each byte of an all-digit string s (n bytes), written to d (n entries). */
static void digits_of(const char *s, size_t n, uint32_t *d) {
    for (size_t i = 0; i < n; i++) {
        d[i] = (uint32_t)(unsigned char)((unsigned char)s[i] - '0');
    }
}

/* ---------------------------------------------------------------------------------------------
 * The compact form, built into a caller's buffer. */

static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size);

/* The compact form of value (length bytes) as a NUL-terminated string of *len bytes: in buf
 * (buf_size bytes) when it fits, otherwise in a new heap block that the caller frees. NULL only
 * when that heap allocation fails. */
static char *compact_view(const char *value, size_t length, char *buf, size_t buf_size, size_t *len) {
    size_t n = compact_unchecked(value, length, buf, buf_size);
    *len = n;
    if (n < buf_size) {
        buf[n] = '\0';
        return buf;
    }
    char *heap = malloc(n + 1);
    if (heap == NULL) {
        return NULL;
    }
    (void)compact_unchecked(value, length, heap, n + 1);
    heap[n] = '\0';
    return heap;
}

/* ---------------------------------------------------------------------------------------------
 * The validator. It receives the compact form (s, n bytes; s[n] is NUL) and applies the
 * scheme's rules in order, returning the first rule broken, or
 * HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK when every rule passes. It
 * returns exactly what the Rust crate's validator returns for the same input. */

static hrvatska_osobni_identifikacijski_broj_result validate_compact(const char *s, size_t n) {
    // Only digits (else Characters), exactly eleven (else Length).
    hrvatska_osobni_identifikacijski_broj_result r = check_digits(s, n, (const size_t[]){11}, 1);
    if (r != HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK) {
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
    return check == d[10] ? HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK : HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM;
}

/* Removes separators; see the public compact function. */
static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size) {
    return strip_separators(value, length, out, out_size);
}

/* ---------------------------------------------------------------------------------------------
 * The public API. */

hrvatska_osobni_identifikacijski_broj_result hrvatska_osobni_identifikacijski_broj_validate(const char *value) {
    if (value == NULL) {
        return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS;
    }
    return hrvatska_osobni_identifikacijski_broj_validate_n(value, strlen(value));
}

hrvatska_osobni_identifikacijski_broj_result hrvatska_osobni_identifikacijski_broj_validate_n(const char *value, size_t length) {
    if (value == NULL) {
        return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS;
    }
    /* Separators are removed first, then the identifier's own rules run on what remains. */
    char buf[COMPACT_STACK_BUFFER];
    size_t n;
    char *s = compact_view(value, length, buf, sizeof buf, &n);
    if (s == NULL) {
        /* Only a compact form of COMPACT_STACK_BUFFER bytes or more reaches the heap, and no
         * identifier is that long. */
        return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH;
    }
    hrvatska_osobni_identifikacijski_broj_result result = validate_compact(s, n);
    if (s != buf) {
        free(s);
    }
    return result;
}

bool hrvatska_osobni_identifikacijski_broj_is_valid(const char *value) {
    return hrvatska_osobni_identifikacijski_broj_validate(value) == HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK;
}

bool hrvatska_osobni_identifikacijski_broj_is_valid_n(const char *value, size_t length) {
    return hrvatska_osobni_identifikacijski_broj_validate_n(value, length) == HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK;
}

size_t hrvatska_osobni_identifikacijski_broj_compact(const char *value, char *out, size_t out_size) {
    return hrvatska_osobni_identifikacijski_broj_compact_n(value, value == NULL ? 0 : strlen(value), out, out_size);
}

size_t hrvatska_osobni_identifikacijski_broj_compact_n(const char *value, size_t length, char *out, size_t out_size) {
    if (out == NULL) {
        out_size = 0;
    }
    size_t n = value == NULL ? 0 : compact_unchecked(value, length, out, out_size);
    if (out_size > 0) {
        out[n < out_size ? n : out_size - 1] = '\0';
    }
    return n;
}

hrvatska_osobni_identifikacijski_broj_result hrvatska_osobni_identifikacijski_broj_parse(const char *value, hrvatska_osobni_identifikacijski_broj_value *out) {
    if (out == NULL) {
        return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS;
    }
    out->compact[0] = '\0';
    hrvatska_osobni_identifikacijski_broj_result result = hrvatska_osobni_identifikacijski_broj_validate(value);
    if (result != HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK) {
        return result;
    }
    if (hrvatska_osobni_identifikacijski_broj_compact(value, out->compact, sizeof out->compact) >= sizeof out->compact) {
        /* Unreachable: no valid compact form is that long. */
        out->compact[0] = '\0';
        return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH;
    }
    return HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK;
}

const char *hrvatska_osobni_identifikacijski_broj_describe(hrvatska_osobni_identifikacijski_broj_result result) {
    switch (result) {
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_OK:
        return "valid";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHARACTERS:
        return "characters that cannot appear in this identifier";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_LENGTH:
        return "the wrong number of characters";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_CHECKSUM:
        return "the check digit or check letter does not match";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_DATE:
        return "an embedded date that is not a real calendar date";
    case HRVATSKA_OSOBNI_IDENTIFIKACIJSKI_BROJ_STRUCTURE:
        return "a structural rule of the scheme is broken";
    }
    return "unknown result";
}
