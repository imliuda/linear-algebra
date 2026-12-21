"""Pack a generated edition, then verify the actual archive before delivery."""
import argparse
import json
from itertools import zip_longest
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED


def verify(path, bank_path):
    bank = json.loads(bank_path.read_text(encoding="utf-8"))
    expected = [("exercise-" + row["number"], bool(row.get("hint", "").strip())) for row in bank["items"]]
    if not expected or len(expected) != bank["count"]:
        raise ValueError(f"题库为空或题数不符 {bank_path}")
    with ZipFile(path) as z:
        first = z.infolist()[0]
        assert first.filename == "mimetype" and first.compress_type == ZIP_STORED
        assert z.testzip() is None
        package = ET.fromstring(z.read("EPUB/content.opf"))
        ids, links, exercises = {}, [], {}
        answers = hints = math = 0
        for f in z.namelist():
            if not f.endswith((".xml", ".opf", ".xhtml")):
                continue
            try:
                root = ET.fromstring(z.read(f))
            except ET.ParseError as exc:
                raise ValueError(f) from exc
            if not f.endswith(".xhtml"):
                continue
            ids[f] = set()
            exercises[f] = []
            for node in root.iter():
                key = node.get("id")
                if key:
                    assert key not in ids[f], (f, key)
                    ids[f].add(key)
                classes = node.get("class", "").split()
                if "exercise" in classes:
                    parts = [child.get("class", "").split() for child in node]
                    if sum("answer" in c for c in parts) != 1:
                        raise ValueError(f"{f}#{key} 需要恰好一份答案")
                    exercises[f].append((key, sum("exercise-hint" in c for c in parts)))
                if "answer" in classes or "exercise-hint" in classes:
                    # The caption alone is not a solution.
                    body = (node.text or "") + "".join(
                        ("" if "solution-title" in child.get("class", "").split() else "".join(child.itertext()))
                        + (child.tail or "") for child in node
                    )
                    if not body.strip():
                        raise ValueError(f"{f} 空答案或空提示")
                    answers += "answer" in classes
                    hints += "exercise-hint" in classes
                math += node.tag == "{http://www.w3.org/1998/Math/MathML}math"
                for attr in ("src", "href"):
                    if node.get(attr):
                        target = urlsplit(node.get(attr))
                        if not target.scheme:
                            links.append((f, target))
        manifest = {i.get("id"): "EPUB/" + i.get("href") for i in package.findall(".//{*}item")}
        assert set(manifest.values()) == set(z.namelist()) - {"mimetype", "META-INF/container.xml", "EPUB/content.opf"}
        spine = [manifest[i.get("idref")] for i in package.findall(".//{*}itemref")]
        assert len(spine) == len(set(spine)) and set(spine) == set(ids) - {"EPUB/nav.xhtml"}
        actual = [entry for f in spine for entry in exercises[f]]
        for index, (wanted, got) in enumerate(zip_longest(expected, actual), 1):
            if wanted != got:
                raise ValueError(f"EPUB 第 {index} 题的题号或提示数量不符，题库 {wanted}，电子书 {got}")
        for f, target in links:
            dest = "EPUB/" + unquote(target.path) if target.path else f
            assert dest in z.namelist(), (f, dest)
            if target.fragment:
                assert unquote(target.fragment) in ids[dest], (f, target)
        assert answers == len(expected) and hints == sum(n for _, n in expected) and math > 27000
        print("EPUB", len(ids), "XHTML", len(links), "local links", answers, "answers", hints, "hints", math, "MathML")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="EPUB archive, or a directory to package")
    parser.add_argument("out", type=Path, nargs="?")
    parser.add_argument("--bank", type=Path, default=Path("dist/exports/question-bank.json"))
    args = parser.parse_args()
    if args.out is None:
        verify(args.source, args.bank)
    else:
        root, out = args.source, args.out
        candidate = out.with_suffix(".tmp")
        with ZipFile(candidate, "w", compression=ZIP_DEFLATED) as z:
            z.write(root / "mimetype", "mimetype", compress_type=ZIP_STORED)
            for f in sorted(root.rglob("*")):
                if f.is_file() and f.name != "mimetype":
                    z.write(f, f.relative_to(root))
        verify(candidate, args.bank)
        candidate.replace(out)
