// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
package io.publicprojects.hrvatska_osobni_identifikacijski_broj;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class HrvatskaOsobniIdentifikacijskiBrojReadmeTest {
    /** README: 1. Validate what the user typed */
    @Test
    void tutorial1() {
        String typed = "69435151530";
        if (HrvatskaOsobniIdentifikacijskiBroj.validate(typed).isEmpty()) {
            // Accept the value.
        }
        assertTrue(HrvatskaOsobniIdentifikacijskiBroj.isValid(typed));
    }

    /** README: 2. Tell the user what is wrong */
    @Test
    void tutorial2() {
        java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
                case CHARACTERS -> "This number contains characters that are not allowed.";
                case LENGTH -> "This number has the wrong number of characters.";
                case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
                case DATE -> "The date of birth in this number is not a real date.";
                case STRUCTURE -> "This number does not follow the issuing rules.";
        };

        Optional<ErrorKind> error = HrvatskaOsobniIdentifikacijskiBroj.validate("\u00a79435151530");
        assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
    }

    /** README: 3. Keep the validated value */
    @Test
    void tutorial3() {
        HrvatskaOsobniIdentifikacijskiBroj id = HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530");
        assertEquals("69435151530", id.value());
        assertEquals("stored 11 characters", "stored " + id.value().length() + " characters");
    }

    /** README: 4. Normalize before storing */
    @Test
    void tutorial4() {
        assertEquals("69435151530", HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530"));
    }

    /** README: 5. Check many values at once */
    @Test
    void tutorial5() {
        List<String> inputs = List.of("69435151530", "\u00a79435151530", "");
        List<String> accepted = inputs.stream().filter(HrvatskaOsobniIdentifikacijskiBroj::isValid).toList();
        assertEquals(List.of("69435151530"), accepted);

        long problems = inputs.stream().map(HrvatskaOsobniIdentifikacijskiBroj::validate).filter(Optional::isPresent).count();
        assertEquals(2, problems);
    }

    /** README: 6. Catch an invalid value */
    @Test
    void tutorial6() {
        IdentifierException thrown = assertThrows(IdentifierException.class, () -> HrvatskaOsobniIdentifikacijskiBroj.parse("\u00a79435151530"));
        assertEquals(ErrorKind.CHARACTERS, thrown.kind());
        assertTrue(HrvatskaOsobniIdentifikacijskiBroj.tryParse("\u00a79435151530").isEmpty());
    }
}
