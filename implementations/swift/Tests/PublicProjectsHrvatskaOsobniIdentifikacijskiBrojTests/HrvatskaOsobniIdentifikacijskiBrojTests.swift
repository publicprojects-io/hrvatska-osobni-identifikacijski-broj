import Foundation
import XCTest
import PublicProjectsHrvatskaOsobniIdentifikacijskiBroj

final class HrvatskaOsobniIdentifikacijskiBrojTests: XCTestCase {
    /// Every worked example in spec/index.md, with its documented result (nil when valid).
    let worked: [(String, ErrorKind?)] = [
        ("69435151530", nil),
        ("69435151531", .checksum),
        ("6943515153", .length),
        ("10000000000", nil),
        ("§9435151530", .characters),
    ]

    /// Asserts the result of `validate` for one value; nil means valid.
    func expect(_ value: String, _ want: ErrorKind?, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(HrvatskaOsobniIdentifikacijskiBroj.validate(value), want, "validate(\(value.debugDescription))", file: file, line: line)
    }

    /// Asserts that two strings have the same UTF-8 bytes (String == would allow canonical
    /// equivalents).
    func sameBytes(_ a: String, _ b: String, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(Array(a.utf8), Array(b.utf8), "\(a.debugDescription) != \(b.debugDescription)", file: file, line: line)
    }

    func testExampleIsValidAndEveryConstructorAgrees() throws {
        expect("69435151530", nil)
        XCTAssertTrue(HrvatskaOsobniIdentifikacijskiBroj.isValid("69435151530"))
        let id = try HrvatskaOsobniIdentifikacijskiBroj.parse("69435151530")
        sameBytes(id.value, HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530"))
        sameBytes(id.value, "69435151530")
        sameBytes(id.description, id.value)
        XCTAssertEqual(HrvatskaOsobniIdentifikacijskiBroj("69435151530"), id)
        XCTAssertEqual(HrvatskaOsobniIdentifikacijskiBroj(id.description), id)
        XCTAssertEqual(try HrvatskaOsobniIdentifikacijskiBroj.parse(HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530")), id, "two spellings of one identifier differ")
        XCTAssertEqual(Set([id, try HrvatskaOsobniIdentifikacijskiBroj.parse(HrvatskaOsobniIdentifikacijskiBroj.compact("69435151530"))]).count, 1)
        XCTAssertFalse(id < id)
        let data = try JSONEncoder().encode([id])
        let encoder = JSONEncoder()
        encoder.outputFormatting = .withoutEscapingSlashes
        XCTAssertEqual(String(decoding: try encoder.encode([id]), as: UTF8.self), "[\"69435151530\"]")
        XCTAssertEqual(try JSONDecoder().decode([HrvatskaOsobniIdentifikacijskiBroj].self, from: data), [id])
        XCTAssertThrowsError(try JSONDecoder().decode([HrvatskaOsobniIdentifikacijskiBroj].self, from: Data("[\"§9435151530\"]".utf8)))
    }

    func testWorkedExamples() {
        for (value, want) in worked {
            expect(value, want)
            XCTAssertEqual(HrvatskaOsobniIdentifikacijskiBroj.isValid(value), want == nil, "isValid(\(value.debugDescription)) disagrees with validate")
            XCTAssertEqual(HrvatskaOsobniIdentifikacijskiBroj(value) == nil, want != nil)
            do {
                let id = try HrvatskaOsobniIdentifikacijskiBroj.parse(value)
                XCTAssertNil(want, "parse(\(value.debugDescription)) accepted")
                sameBytes(id.value, HrvatskaOsobniIdentifikacijskiBroj.compact(value))
            } catch {
                XCTAssertEqual(error as? ErrorKind, want, "parse(\(value.debugDescription)) threw \(error)")
            }
        }
    }

    func testCompactIsIdempotent() {
        for (value, want) in worked {
            let once = HrvatskaOsobniIdentifikacijskiBroj.compact(value)
            sameBytes(HrvatskaOsobniIdentifikacijskiBroj.compact(once), once)
            expect(once, want)
        }
    }

    func testValidationIsTotal() {
        let scalars = Array("69435151530".unicodeScalars)
        let replacements: [Unicode.Scalar] = ["é", "€", "𝟘", "\u{0}", "a", "Z", "-", " ", "\u{301}"]
        for i in scalars.indices {
            for r in replacements {
                var copied = scalars
                copied[i] = r
                let value = String(String.UnicodeScalarView(copied))
                _ = HrvatskaOsobniIdentifikacijskiBroj.validate(value)
                _ = HrvatskaOsobniIdentifikacijskiBroj.compact(value)
                _ = HrvatskaOsobniIdentifikacijskiBroj(value)
            }
        }
        for i in 0..<max(scalars.count - 1, 0) {
            for r in ["é", "ß", "Ñ", "𝟘", "e\u{301}", "🇬🇧"] {
                let value = String(String.UnicodeScalarView(scalars[..<i])) + r + String(String.UnicodeScalarView(scalars[(i + 2)...]))
                _ = HrvatskaOsobniIdentifikacijskiBroj.validate(value)
            }
        }
        for n in 0..<40 {
            for c in ["0", "9", "A", "é", "€", "§"] {
                _ = HrvatskaOsobniIdentifikacijskiBroj.validate(String(repeating: c, count: n))
            }
        }
        // Swift strings are always valid Unicode; decoding invalid UTF-8 gives U+FFFD.
        _ = HrvatskaOsobniIdentifikacijskiBroj.validate(String(decoding: [0xFF, 0xFE], as: UTF8.self))
    }

    func testErrorsNameTheRuleAndNeverEchoTheInput() {
        let error = HrvatskaOsobniIdentifikacijskiBroj.validate("§9435151530")
        XCTAssertEqual(error, .characters)
        XCTAssertEqual(error?.description, "characters that cannot appear in this identifier")
        XCTAssertFalse(String(describing: error).contains("§"))
        XCTAssertEqual(ErrorKind.checksum.description, "the check digit or check letter does not match")
        XCTAssertEqual(ErrorKind.allCases.map(\.rawValue), ["Characters", "Length", "Checksum", "Date", "Structure"])
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    func testChecksIso7064Mod1110() {
        expect("69435151530", nil)
        expect("10000000000", nil)
        expect("69435151531", .checksum)
    }
}
