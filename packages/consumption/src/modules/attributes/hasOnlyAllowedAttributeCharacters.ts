const asciiRegex = /^[\t\n\r -~]*$/;

// Sorted, non-overlapping, inclusive [from, to] ranges of allowed UTF-16 code units, searched by a binary search in isAllowedCodeUnit.
// Single characters are kept as one-element ranges, so one search of at most 6 steps covers every character without a second lookup.
const allowedRanges: readonly (readonly [number, number])[] = [
    [0x0009, 0x000a],
    [0x000d, 0x000d],
    [0x0020, 0x007e],
    [0x00a0, 0x00ac],
    [0x00ae, 0x017e],
    [0x0187, 0x0188],
    [0x018f, 0x018f],
    [0x0197, 0x0197],
    [0x01a0, 0x01a1],
    [0x01af, 0x01b0],
    [0x01b7, 0x01b7],
    [0x01cd, 0x01dc],
    [0x01de, 0x01df],
    [0x01e2, 0x01f0],
    [0x01f4, 0x01f5],
    [0x01f8, 0x01ff],
    [0x0212, 0x0213],
    [0x0218, 0x021b],
    [0x021e, 0x021f],
    [0x0227, 0x0233],
    [0x0259, 0x0259],
    [0x0268, 0x0268],
    [0x0292, 0x0292],
    [0x02b9, 0x02ba],
    [0x02be, 0x02bf],
    [0x02c8, 0x02c8],
    [0x02cc, 0x02cc],
    [0x1e02, 0x1e03],
    [0x1e06, 0x1e07],
    [0x1e0a, 0x1e11],
    [0x1e17, 0x1e17],
    [0x1e1c, 0x1e2b],
    [0x1e2f, 0x1e37],
    [0x1e3a, 0x1e3b],
    [0x1e40, 0x1e49],
    [0x1e52, 0x1e5b],
    [0x1e5e, 0x1e63],
    [0x1e6a, 0x1e6f],
    [0x1e80, 0x1e87],
    [0x1e8c, 0x1e97],
    [0x1e9e, 0x1e9e],
    [0x1ea0, 0x1ef9],
    [0x2019, 0x2019],
    [0x2021, 0x2021],
    [0x20ac, 0x20ac]
];

const allowedSequences: ReadonlySet<string> = new Set([
    "A̋",
    "C̀",
    "C̄",
    "C̆",
    "C̈",
    "C̕",
    "C̣",
    "C̦",
    "C̨̆",
    "D̂",
    "F̀",
    "F̄",
    "G̀",
    "H̄",
    "H̦",
    "H̱",
    "J́",
    "J̌",
    "K̀",
    "K̂",
    "K̄",
    "K̇",
    "K̕",
    "K̛",
    "K̦",
    "K͟H",
    "K͟h",
    "L̂",
    "L̥",
    "L̥̄",
    "L̦",
    "M̀",
    "M̂",
    "M̆",
    "M̐",
    "N̂",
    "N̄",
    "N̆",
    "N̦",
    "P̀",
    "P̄",
    "P̕",
    "P̣",
    "R̆",
    "R̥",
    "R̥̄",
    "S̀",
    "S̄",
    "S̛̄",
    "S̱",
    "T̀",
    "T̄",
    "T̈",
    "T̕",
    "T̛",
    "U̇",
    "Z̀",
    "Z̄",
    "Z̆",
    "Z̈",
    "Z̧",
    "a̋",
    "c̀",
    "c̄",
    "c̆",
    "c̈",
    "c̕",
    "c̣",
    "c̦",
    "c̨̆",
    "d̂",
    "f̀",
    "f̄",
    "g̀",
    "h̄",
    "h̦",
    "j́",
    "k̀",
    "k̂",
    "k̄",
    "k̇",
    "k̕",
    "k̛",
    "k̦",
    "k͟h",
    "l̂",
    "l̥",
    "l̥̄",
    "l̦",
    "m̀",
    "m̂",
    "m̆",
    "m̐",
    "n̂",
    "n̄",
    "n̆",
    "n̦",
    "p̀",
    "p̄",
    "p̕",
    "p̣",
    "r̆",
    "r̥",
    "r̥̄",
    "s̀",
    "s̄",
    "s̛̄",
    "s̱",
    "t̀",
    "t̄",
    "t̕",
    "t̛",
    "u̇",
    "z̀",
    "z̄",
    "z̆",
    "z̈",
    "z̧",
    "Ç̆",
    "Û̄",
    "ç̆",
    "û̄",
    "ÿ́",
    "Č̕",
    "Č̣",
    "č̕",
    "č̣",
    "ē̍",
    "Ī́",
    "ī́",
    "ō̍",
    "Ž̦",
    "Ž̧",
    "ž̦",
    "ž̧",
    "Ḳ̄",
    "ḳ̄",
    "Ṣ̄",
    "ṣ̄",
    "Ṭ̄",
    "ṭ̄",
    "Ạ̈",
    "ạ̈",
    "Ọ̈",
    "ọ̈",
    "Ụ̄",
    "Ụ̈",
    "ụ̄",
    "ụ̈"
]);

export function hasOnlyAllowedAttributeCharacters(value: string): boolean {
    if (asciiRegex.test(value)) return true;

    let i = 0;
    while (i < value.length) {
        if (i + 1 < value.length && isCombiningMark(value.charCodeAt(i + 1))) {
            // A letter followed by combining marks must match an entry of allowedSequences exactly, as these letters have no single code point.
            // A base letter carries one or two combining marks ("C̆", "L̥̄"), or one mark joining a second letter ("K͟H"), so a sequence is 2 or 3 code units long.
            // The longer one is tried first, as some extend a shorter one: "L̥̄" is "L̥" plus a macron.
            if (allowedSequences.has(value.slice(i, i + 3))) i += 3;
            else if (allowedSequences.has(value.slice(i, i + 2))) i += 2;
            else return false;
        } else if (isAllowedCodeUnit(value.charCodeAt(i))) {
            i += 1;
        } else {
            return false;
        }
    }
    return true;
}

function isCombiningMark(code: number): boolean {
    return code >= 0x0300 && code <= 0x036f;
}

function isAllowedCodeUnit(code: number): boolean {
    let low = 0;
    let high = allowedRanges.length - 1;
    while (low <= high) {
        const middle = (low + high) >> 1;
        const [from, to] = allowedRanges[middle];
        if (code < from) high = middle - 1;
        else if (code > to) low = middle + 1;
        else return true;
    }
    return false;
}
