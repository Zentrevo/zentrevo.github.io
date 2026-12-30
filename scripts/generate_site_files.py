#!/usr/bin/env python3
"""
Auto-runs auto_i18n and regenerates sitemap.xml with xhtml:link hreflang
annotations for zentrevo.github.io.
"""

import datetime
import os

SITE_URL = "https://zentrevo.github.io"
REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGUAGE_CODES = {"af", "ar", "bn", "fr", "de", "pt", "ro", "ru", "es", "tr", "ms"}
EXCLUDE_FILENAMES = {"sitemap.html", "404.html", "admin.html"}
EXCLUDE_PREFIXES = ("google", "yandex_", "pinterest-", "bing", "BingSiteAuth")
EXCLUDE_DIRS = {".git", ".github", "node_modules", "scripts"}


def find_html_files():
    found = []
    for dirpath, dirnames, filenames in os.walk(REPO_ROOT):
        dirnames[:] = [d for d in dirnames if d not in EXCLUDE_DIRS and not d.startswith(".")]
        for fname in filenames:
            if not fname.endswith(".html"):
                continue
            if fname in EXCLUDE_FILENAMES or fname.startswith(EXCLUDE_PREFIXES):
                continue
            rel_dir = os.path.relpath(dirpath, REPO_ROOT)
            rel_path = fname if rel_dir == "." else f"{rel_dir}/{fname}"
            found.append(rel_path.replace(os.sep, "/"))
    return sorted(found)


def split_lang_prefix(rel_path):
    parts = rel_path.split("/", 1)
    if len(parts) == 2 and parts[0] in LANGUAGE_CODES:
        return parts[0], parts[1]
    return None, rel_path


def url_for(rel_path):
    lang, rest = split_lang_prefix(rel_path)
    if lang:
        if rest == "index.html":
            return f"{SITE_URL}/{lang}/"
        return f"{SITE_URL}/{lang}/{rest}"
    if rel_path == "index.html":
        return f"{SITE_URL}/"
    return f"{SITE_URL}/{rel_path}"


def priority_for(rel_path):
    lang, rest = split_lang_prefix(rel_path)
    if rest == "index.html":
        p = 1.0
    elif rest in ("tours.html", "destinations.html", "visa.html", "blog.html"):
        p = 0.9
    elif rest.startswith(("blog/", "tours/", "destinations/", "visa/")):
        p = 0.7
    else:
        p = 0.6
    if lang:
        p = round(p * 0.9, 2)
    return f"{p:.1f}"


def generate_sitemap_xml(pages):
    today = datetime.date.today().isoformat()
    alternates_by_rest = {}
    for rel_path in pages:
        lang, rest = split_lang_prefix(rel_path)
        code = lang or "en"
        alternates_by_rest.setdefault(rest, {})[code] = url_for(rel_path)

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
        '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ]
    for rel_path in pages:
        _lang, rest = split_lang_prefix(rel_path)
        alts = alternates_by_rest.get(rest, {})
        lines.append("  <url>")
        lines.append(f"    <loc>{url_for(rel_path)}</loc>")
        for code in sorted(alts.keys()):
            lines.append(f'    <xhtml:link rel="alternate" hreflang="{code}" href="{alts[code]}"/>')
        if "en" in alts:
            lines.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{alts["en"]}"/>')
        lines.append(f"    <lastmod>{today}</lastmod>")
        freq = "daily" if rel_path == "index.html" else "weekly"
        lines.append(f"    <changefreq>{freq}</changefreq>")
        lines.append(f"    <priority>{priority_for(rel_path)}</priority>")
        lines.append("  </url>")
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


def main():
    try:
        import auto_i18n
        auto_i18n.main()
    except Exception as exc:
        print(f"auto_i18n warning: {exc}")

    pages = find_html_files()
    with open(os.path.join(REPO_ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(generate_sitemap_xml(pages))
    print(f"Updated sitemap.xml with {len(pages)} URLs.")


if __name__ == "__main__":
    main()
