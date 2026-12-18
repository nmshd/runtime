import { hasOnlyAllowedAttributeCharacters } from "../../../src/modules/attributes/hasOnlyAllowedAttributeCharacters";

describe("hasOnlyAllowedAttributeCharacters", function () {
    test.each([
        ["an empty string", ""],
        ["plain ASCII", "Erika Mustermann, Hauptstraße 1"],
        ["tab, line feed and carriage return", "a\tb\nc\r\n"],
        ["German umlauts and sharp s", "Jürgen Müller-Lüdenscheidt, Straße ẞ"],
        ["Polish letters", "Łukasz Żółć"],
        ["Vietnamese letters", "Nguyễn Thị Minh Khai"],
        ["single code points at the range borders", " ¬®žəẞỹ’‡€"],
        ["a sequence with two combining marks", "C̨̆ari"],
        ["a sequence with a combining double macron below", "K͟Haled k͟h"],
        ["sequences with a precomposed base letter", "Č̕ Ụ̈ ÿ́"]
    ])("should accept %s", function (_, value) {
        expect(hasOnlyAllowedAttributeCharacters(value)).toBe(true);
    });

    test.each([
        ["an emoji", "aCity😀"],
        ["a lone surrogate", "a\ud83d"],
        ["a control character", "a\u0000b"],
        ["DEL", "a\u007f"],
        ["a soft hyphen", "a­b"],
        ["a zero width space", "Zero​Width"],
        ["a left single quotation mark", "‘quoted’"],
        ["Cyrillic letters", "Иван"],
        ["a combining mark at the start", "̀a"],
        ["a combining mark after a letter without that sequence", "à"],
        ["a combining mark after an allowed sequence", "C̦̀"],
        ["a truncated sequence", "K͟"],
        ["a sequence with an unsupported trailing letter", "k͟H"],
        ["the marks of a sequence without its base letter", "̨̆"]
    ])("should reject %s", function (_, value) {
        expect(hasOnlyAllowedAttributeCharacters(value)).toBe(false);
    });

    test("should accept a long ASCII string such as an encoded credential", function () {
        expect(hasOnlyAllowedAttributeCharacters("eyJhbGciOiJFUzI1NiJ9.aZ0-_~".repeat(100_000))).toBe(true);
    });

    test("should accept a long non-ASCII string without exhausting the stack", function () {
        expect(hasOnlyAllowedAttributeCharacters("Jürgen C̨̆K͟H ".repeat(100_000))).toBe(true);
    });

    test("should reject a forbidden character at the end of a long non-ASCII string", function () {
        expect(hasOnlyAllowedAttributeCharacters(`${"ä".repeat(1_000_000)}😀`)).toBe(false);
    });
});
