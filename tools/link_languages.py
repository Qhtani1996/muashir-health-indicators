"""Join the rendered English and Arabic sites into one folder and link matching pages to each other.

Usage: python tools/link_languages.py [--en site/_site] [--ar site-ar/_site]
Copies the Arabic site to <en>/ar, points the language button in each menu at the same page in the
other language (or at its home page when there is none), and adds hreflang tags for search engines.
"""
import argparse
import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from tools.generate_pages import OTHER_LANGUAGE  # noqa: E402

BASE = "https://muashir.org"


def url(rel):
    return f"{BASE}/{rel}".removesuffix("index.html")


def link(root: Path):
    ar_root = root / "ar"
    linked = 0
    for page in root.rglob("*.html"):
        rel = page.relative_to(root)
        if "site_libs" in rel.parts:
            continue
        is_ar = rel.parts[0] == "ar"
        en_rel = Path(*rel.parts[1:]) if is_ar else rel
        ar_rel = Path("ar") / en_rel
        both = (root / en_rel).exists() and (root / ar_rel).exists()
        target = en_rel if is_ar else ar_rel
        if not both:
            target = Path("index.html") if is_ar else Path("ar/index.html")
        text = page.read_text(encoding="utf-8")
        marker = OTHER_LANGUAGE["ar" if is_ar else "en"]
        text = text.replace(f'href="{marker}"', f'href="{Path(os.path.relpath(root / target, page.parent)).as_posix()}"')
        if both and 'hreflang="ar"' not in text:
            tags = "".join(f'<link rel="alternate" hreflang="{lang}" href="{url(r.as_posix())}">\n'
                           for lang, r in (("en", en_rel), ("ar", ar_rel), ("x-default", en_rel)))
            text = text.replace("</head>", tags + "</head>", 1)
            linked += 1
        page.write_text(text, encoding="utf-8")
    robots = root / "robots.txt"
    if (ar_root / "sitemap.xml").exists():
        line = f"Sitemap: {BASE}/ar/sitemap.xml"
        text = robots.read_text() if robots.exists() else f"Sitemap: {BASE}/sitemap.xml\n"
        if line not in text:
            robots.write_text(text.rstrip("\n") + f"\n{line}\n")
        (ar_root / "robots.txt").unlink(missing_ok=True)
    return linked


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--en", default=str(ROOT / "site/_site"))
    p.add_argument("--ar", default=str(ROOT / "site-ar/_site"))
    a = p.parse_args()
    dest = Path(a.en) / "ar"
    if dest.exists():
        shutil.rmtree(dest)
    shutil.copytree(a.ar, dest)
    print(f"linked {link(Path(a.en))} pages across the two languages")


if __name__ == "__main__":
    main()
