"""Generate reproducible cross-language vectors from the public codec."""
from blocks import F, grid, encode, decode, engineering
from indexed_blocks import residue, read_compact, detects

EXAMPLES = ["0", "45280912", "0.042750", "12.008405", "0.000000315",
            "-1000.000001", "0.01234567", "104280.75", "1287.4157268525",
            "31556926.08", "2.4E+12", "8.75E+18"]


def vectors():
    for k in range(-6, 7):
        for c in range(1, 1000):
            yield c*grid(k)
    yield from map(F, EXAMPLES)


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    print("indexed,engineering,check")
    for x in vectors():
        text, compact = encode(x), engineering(x)
        assert decode(text) == x == read_compact(compact)
        print(text, compact, residue(text), sep=",")
    for width in (12, 15, 16, 83):
        modulus = next(m for m in range(2, 1010) if detects(m, width))
        print("minimum", width, modulus, sep=",")


if __name__ == "__main__":
    main()
