"""Extract local, answer-free practice PDFs from the verified 229-page edition.

Run from the project root with pypdf installed. No network or OCR required.
"""
from hashlib import sha256
from pathlib import Path
from pypdf import PdfReader, PdfWriter

SOURCE = Path("library/reading-1.pdf")
DEST = Path("inbox/ReadCoach-1/scans")
DIGEST = "cd5d289419ba90f5fb595a4e52d6876e97325ebd5182de1c8089d4698e358600"
# Inclusive PDF page numbers, not printed folios. 113–212 contain explanations/keys.
STARTS = (14, 18, 22, 27, 31, 36, 41, 45, 51, 55, 60, 65,
          71, 76, 80, 85, 90, 95, 100, 104, 108, 213, 218, 223)


def packets():
    for i, first in enumerate(STARTS):
        last = {108: 112, 223: 228}.get(first)
        if last is None:
            last = STARTS[i+1] - 1
        test = f"T{i//3+1}" if i < 21 else "Appendix"
        yield f"{test}P{i%3+1}", first, last


def split():
    if sha256(SOURCE.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Unknown edition. Check the page map before extraction.")
    source = PdfReader(SOURCE)
    if len(source.pages) != 229:
        raise ValueError("Unexpected page count")
    DEST.mkdir(parents=True, exist_ok=True)
    conflicts = [name for name, _, _ in packets() if (DEST / (name + ".pdf")).exists()]
    if conflicts:
        raise FileExistsError("Already extracted: " + ", ".join(conflicts))
    for name, first, last in packets():
        dest = DEST / (name + ".pdf")
        writer = PdfWriter()
        for n in range(first, last+1):
            if not (14 <= n <= 112 or 213 <= n <= 228):
                raise ValueError(f"Not a practice page: {n}")
            writer.add_page(source.pages[n-1], excluded_keys=("/Annots", "/AA"))
        with dest.open("xb") as stream:
            writer.write(stream)
        if len(PdfReader(dest).pages) != last-first+1:
            raise ValueError(f"Check {dest}")
        print(f"{name}: {first}-{last}")


if __name__ == "__main__":
    split()
