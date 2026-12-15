"""Pack a generated edition, then verify the actual archive before delivery."""
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED


def verify(path):
    with ZipFile(path) as z:
        first = z.infolist()[0]
        assert first.filename == "mimetype" and first.compress_type == ZIP_STORED
        assert z.testzip() is None
        package = ET.fromstring(z.read("EPUB/content.opf"))
        ids, links, questions = {}, [], set()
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
            for node in root.iter():
                key = node.get("id")
                if key:
                    assert key not in ids[f], (f, key)
                    ids[f].add(key)
                classes = node.get("class", "").split()
                if "exercise" in classes:
                    assert key.startswith("exercise-") and key not in questions
                    questions.add(key)
                if "answer" in classes or "exercise-hint" in classes:
                    assert "".join(node.itertext()).strip()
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
        assert {manifest[i.get("idref")] for i in package.findall(".//{*}itemref")} == set(ids) - {"EPUB/nav.xhtml"}
        for f, target in links:
            dest = "EPUB/" + unquote(target.path) if target.path else f
            assert dest in z.namelist(), (f, dest)
            if target.fragment:
                assert unquote(target.fragment) in ids[dest], (f, target)
        assert len(questions) == answers == 506 and hints == 179 and math > 27000
        print("EPUB", len(ids), "XHTML", len(links), "local links", answers, "answers", hints, "hints", math, "MathML")


if __name__ == "__main__":
    if len(sys.argv) == 2:
        verify(sys.argv[1])
    else:
        root, out = map(Path, sys.argv[1:])
        candidate = out.with_suffix(".tmp")
        with ZipFile(candidate, "w", compression=ZIP_DEFLATED) as z:
            z.write(root / "mimetype", "mimetype", compress_type=ZIP_STORED)
            for f in sorted(root.rglob("*")):
                if f.is_file() and f.name != "mimetype":
                    z.write(f, f.relative_to(root))
        verify(candidate)
        candidate.replace(out)
