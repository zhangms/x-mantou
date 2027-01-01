"""Generate single-stroke tracing guides for the 写一写 board.

Rasterises Andika (SIL OFL 1.1) glyphs, thins them to a 1px skeleton and
traces the skeleton into polylines in the 320x300 canvas coordinate space used
by TracingBoard. Requires Pillow + numpy.

    python3 generate_trace_glyphs.py /path/to/Andika-Bold.ttf

Andika-Bold.ttf can be fetched from
https://github.com/google/fonts/tree/main/ofl/andika
"""

import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT_PATH = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("Andika-Bold.ttf")
OUT_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "traceGlyphs.ts"

SCALE = 4
W, H = 320, 300
FONT_SIZE = 220
BASELINE = 198

CHARS = [
    "a", "o", "e", "i", "u", "ü",
    "b", "p", "m", "f",
    "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "z", "c", "s", "r", "y", "w",
    "zh", "ch", "sh",
]


def rasterize(text: str) -> np.ndarray:
    font = ImageFont.truetype(str(FONT_PATH), FONT_SIZE * SCALE)
    image = Image.new("L", (W * SCALE, H * SCALE), 255)
    ImageDraw.Draw(image).text((W / 2 * SCALE, BASELINE * SCALE), text, font=font, fill=0, anchor="ms")
    return np.array(image) < 128


def thin(image: np.ndarray) -> np.ndarray:
    image = image.copy()
    changed = True
    while changed:
        changed = False
        for step in (0, 1):
            p = np.pad(image, 1, mode="constant")
            P2 = p[:-2, 1:-1]
            P3 = p[:-2, 2:]
            P4 = p[1:-1, 2:]
            P5 = p[2:, 2:]
            P6 = p[2:, 1:-1]
            P7 = p[2:, :-2]
            P8 = p[1:-1, :-2]
            P9 = p[:-2, :-2]
            B = P2.astype(np.int16) + P3 + P4 + P5 + P6 + P7 + P8 + P9
            seq = [P2, P3, P4, P5, P6, P7, P8, P9, P2]
            A = np.zeros(image.shape, dtype=np.int16)
            for i in range(8):
                A += ((~seq[i]) & seq[i + 1]).astype(np.int16)
            if step == 0:
                c1 = ~(P2 & P4 & P6)
                c2 = ~(P4 & P6 & P8)
            else:
                c1 = ~(P2 & P4 & P8)
                c2 = ~(P2 & P6 & P8)
            mask = image & (B >= 2) & (B <= 6) & (A == 1) & c1 & c2
            if mask.any():
                image[mask] = False
                changed = True
    return image


def neighbours(pixel: tuple[int, int], points: set[tuple[int, int]]) -> list[tuple[int, int]]:
    x, y = pixel
    result = []
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        if (x + dx, y + dy) in points:
            result.append((x + dx, y + dy))
    for dx, dy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        if (x + dx, y + dy) in points and (x + dx, y) not in points and (x, y + dy) not in points:
            result.append((x + dx, y + dy))
    return result


def components(points: set[tuple[int, int]]) -> list[set[tuple[int, int]]]:
    remaining = set(points)
    found = []
    while remaining:
        start = next(iter(remaining))
        stack = [start]
        remaining.discard(start)
        comp = {start}
        while stack:
            current = stack.pop()
            for nb in neighbours(current, points):
                if nb in remaining:
                    remaining.discard(nb)
                    comp.add(nb)
                    stack.append(nb)
        found.append(comp)
    return found


def trace(comp: set[tuple[int, int]]) -> list[list[tuple[int, int]]]:
    nbr = {p: neighbours(p, comp) for p in comp}
    degree = {p: len(v) for p, v in nbr.items()}
    visited: set[tuple[tuple[int, int], tuple[int, int]]] = set()
    paths = []

    def key(a, b):
        return (a, b) if a < b else (b, a)

    def walk(start, first):
        path = [start, first]
        visited.add(key(start, first))
        previous, current = start, first
        while degree[current] == 2:
            candidates = [q for q in nbr[current] if q != previous]
            if not candidates:
                break
            nxt = candidates[0]
            if key(current, nxt) in visited:
                break
            visited.add(key(current, nxt))
            path.append(nxt)
            previous, current = current, nxt
        return path

    for start in (p for p in comp if degree[p] != 2):
        for first in nbr[start]:
            if key(start, first) not in visited:
                paths.append(walk(start, first))

    for start in (p for p in comp if degree[p] == 2 and any(key(p, q) not in visited for q in nbr[p])):
        for first in nbr[start]:
            if key(start, first) not in visited:
                paths.append(walk(start, first))
    return paths


def simplify(points: list[tuple[float, float]], epsilon: float) -> list[tuple[float, float]]:
    if len(points) < 3:
        return points
    start, end = points[0], points[-1]
    dx, dy = end[0] - start[0], end[1] - start[1]
    length = math.hypot(dx, dy)
    if length == 0:
        distances = [math.hypot(x - start[0], y - start[1]) for x, y in points]
    else:
        distances = [abs(dy * x - dx * y + end[0] * start[1] - end[1] * start[0]) / length for x, y in points]
    index = max(range(len(points)), key=lambda i: distances[i])
    if distances[index] > epsilon:
        return simplify(points[: index + 1], epsilon)[:-1] + simplify(points[index:], epsilon)
    return [start, end]


def build(text: str) -> tuple[list[list[list[float]]], list[list[float]]]:
    mask = rasterize(text)
    ys, xs = np.nonzero(mask)
    points = set(zip(xs.tolist(), ys.tolist()))
    paths: list[list[list[float]]] = []
    dots: list[list[float]] = []
    for comp in components(points):
        xs_comp = [x for x, _ in comp]
        ys_comp = [y for _, y in comp]
        width = (max(xs_comp) - min(xs_comp)) / SCALE
        height = (max(ys_comp) - min(ys_comp)) / SCALE
        if width <= 45 and height <= 45:
            # Dots (i, j, ü) vanish under thinning, so keep them as point markers.
            cx = (min(xs_comp) + max(xs_comp)) / 2 / SCALE + 0.5 / SCALE
            cy = (min(ys_comp) + max(ys_comp)) / 2 / SCALE + 0.5 / SCALE
            dots.append([round(cx, 1), round(cy, 1)])
            continue
        comp_mask = np.zeros(mask.shape, dtype=bool)
        for x, y in comp:
            comp_mask[y, x] = True
        skeleton = thin(comp_mask)
        sk_ys, sk_xs = np.nonzero(skeleton)
        sk_points = set(zip(sk_xs.tolist(), sk_ys.tolist()))
        for raw in trace(sk_points):
            coords = [((x + 0.5) / SCALE, (y + 0.5) / SCALE) for x, y in raw]
            simplified = simplify(coords, 1.0)
            if len(simplified) < 2:
                continue
            paths.append([[round(x, 1), round(y, 1)] for x, y in simplified])
    return paths, dots


def main() -> None:
    entries = []
    for char in CHARS:
        paths, dots = build(char)
        entries.append((char, paths, dots))
        print(f"{char}: {len(paths)} paths, {sum(len(p) for p in paths)} points, {len(dots)} dots")

    lines = [
        "// Generated by scripts/generate_trace_glyphs.py from Andika-Bold.ttf (SIL OFL 1.1).",
        "// Single-stroke centre lines in the 320x300 canvas coordinates of TracingBoard.",
        "",
        "export interface TraceGlyph {",
        "  paths: number[][][];",
        "  dots: number[][];",
        "}",
        "",
        "export const TRACE_GLYPHS: Record<string, TraceGlyph> = {",
    ]
    for char, paths, dots in entries:
        lines.append(f"  {char!r}: {{")
        lines.append(f"    paths: {paths!r},".replace("'", ""))
        lines.append(f"    dots: {dots!r},".replace("'", ""))
        lines.append("  },")
    lines.append("};")
    lines.append("")
    OUT_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"wrote {OUT_PATH}")


if __name__ == "__main__":
    main()
