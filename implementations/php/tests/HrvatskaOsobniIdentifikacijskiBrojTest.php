<?php

declare(strict_types=1);

namespace PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\ErrorKind;
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\IdentifierException;
use PublicProjects\HrvatskaOsobniIdentifikacijskiBroj\HrvatskaOsobniIdentifikacijskiBroj;

final class HrvatskaOsobniIdentifikacijskiBrojTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['69435151530', null],
            ['69435151531', ErrorKind::Checksum],
            ['6943515153', ErrorKind::Length],
            ['10000000000', null],
            ['§9435151530', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, HrvatskaOsobniIdentifikacijskiBroj::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('69435151530', null);
        self::assertTrue(HrvatskaOsobniIdentifikacijskiBroj::isValid('69435151530'));
        $id = HrvatskaOsobniIdentifikacijskiBroj::parse('69435151530');
        self::assertSame(HrvatskaOsobniIdentifikacijskiBroj::compact('69435151530'), $id->value());
        self::assertSame('69435151530', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = HrvatskaOsobniIdentifikacijskiBroj::tryParse('69435151530');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(HrvatskaOsobniIdentifikacijskiBroj::parse(HrvatskaOsobniIdentifikacijskiBroj::compact('69435151530'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"69435151530"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, HrvatskaOsobniIdentifikacijskiBroj::isValid($value));
        if ($expected === null) {
            self::assertSame(HrvatskaOsobniIdentifikacijskiBroj::compact($value), HrvatskaOsobniIdentifikacijskiBroj::parse($value)->value());
        } else {
            try {
                HrvatskaOsobniIdentifikacijskiBroj::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(HrvatskaOsobniIdentifikacijskiBroj::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = HrvatskaOsobniIdentifikacijskiBroj::compact($value);
        self::assertSame($once, HrvatskaOsobniIdentifikacijskiBroj::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', '69435151530', -1, PREG_SPLIT_NO_EMPTY);
        self::assertIsArray($chars);
        $n = count($chars);
        $values = [];
        for ($i = 0; $i < $n; $i++) {
            foreach (['é', '€', '𝟘', "\0", 'a', 'Z', '-', ' '] as $replacement) {
                $copy = $chars;
                $copy[$i] = $replacement;
                $values[] = implode('', $copy);
            }
        }
        for ($i = 0; $i + 1 < $n; $i++) {
            foreach (['é', 'ß', 'Ñ', '𝟘'] as $replacement) {
                $values[] = implode('', array_slice($chars, 0, $i)) . $replacement . implode('', array_slice($chars, $i + 2));
            }
        }
        for ($k = 0; $k < 40; $k++) {
            foreach (['0', '9', 'A', 'é', '€', '§'] as $c) {
                $values[] = str_repeat($c, $k);
            }
        }
        // Invalid UTF-8 is a PHP string too.
        $values[] = "\xff\xfe";
        foreach ($values as $value) {
            $result = HrvatskaOsobniIdentifikacijskiBroj::validate($value);
            self::assertSame($result === null, HrvatskaOsobniIdentifikacijskiBroj::isValid($value));
            $once = HrvatskaOsobniIdentifikacijskiBroj::compact($value);
            self::assertSame($once, HrvatskaOsobniIdentifikacijskiBroj::compact($once));
            self::assertSame($result, HrvatskaOsobniIdentifikacijskiBroj::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§9435151530', ErrorKind::Characters);
        try {
            HrvatskaOsobniIdentifikacijskiBroj::parse('§9435151530');
            self::fail('parse accepted an invalid value');
        } catch (IdentifierException $e) {
            self::assertSame(ErrorKind::Characters, $e->kind());
            self::assertSame(ErrorKind::Characters->description(), $e->getMessage());
            self::assertStringNotContainsString('§', $e->getMessage());
        }
        self::assertSame('the check digit or check letter does not match', ErrorKind::Checksum->description());
        self::assertSame(
            [ErrorKind::Characters, ErrorKind::Length, ErrorKind::Checksum, ErrorKind::Date, ErrorKind::Structure],
            ErrorKind::cases(),
        );
        foreach (ErrorKind::cases() as $kind) {
            self::assertSame($kind->name, $kind->value);
        }
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    public function testChecksIso7064Mod1110(): void
    {
        $this->expect('69435151530', null);
        $this->expect('10000000000', null);
        $this->expect('69435151531', ErrorKind::Checksum);
    }
}
