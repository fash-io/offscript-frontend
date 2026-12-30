import argparse
import base64
from html import escape
from pathlib import Path
import sys

# Change these folder names if your desktop/mobile subfolders are named differently
DESKTOP_DIR = "desktop"
MOBILE_DIR = "mobile"


def humanize_stem(stem: str) -> str:
    return stem.replace("-", " ").replace("_", " ").strip().title()


def encode_webp_data_uri(path: Path) -> str:
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:image/webp;base64,{b64}"


def build_review_html(
    target_dir: Path,
    output_html: Path | None = None,
) -> Path:
    folder = target_dir.expanduser().resolve()
    if not folder.is_dir():
        raise FileNotFoundError(f"Folder not found: {folder}")

    section_title = humanize_stem(folder.name)

    desktop_root = folder / DESKTOP_DIR
    mobile_root = folder / MOBILE_DIR

    desktop_files = {
        p.relative_to(desktop_root).with_suffix(""): p
        for p in desktop_root.rglob("*.webp")
        if p.is_file()
    } if desktop_root.is_dir() else {}

    mobile_files = {
        p.relative_to(mobile_root).with_suffix(""): p
        for p in mobile_root.rglob("*.webp")
        if p.is_file()
    } if mobile_root.is_dir() else {}

    all_keys = sorted(
        desktop_files.keys() | mobile_files.keys(),
        key=lambda p: p.as_posix(),
    )

    sections: list[str] = []
    for rel_key in all_keys:
        shot_name = humanize_stem(rel_key.name)
        safe_shot = escape(shot_name)
        figures: list[str] = []

        if rel_key in desktop_files:
            src = encode_webp_data_uri(desktop_files[rel_key])
            figures.append(
                f"        <figure>\n"
                f"          <figcaption>Desktop - {safe_shot}</figcaption>\n"
                f'          <img alt="Desktop {safe_shot} screenshot" src="{src}">\n'
                f"        </figure>"
            )

        if rel_key in mobile_files:
            src = encode_webp_data_uri(mobile_files[rel_key])
            figures.append(
                f"        <figure>\n"
                f"          <figcaption>Mobile - {safe_shot}</figcaption>\n"
                f'          <img alt="Mobile {safe_shot} screenshot" src="{src}">\n'
                f"        </figure>"
            )

        figures_block = "\n".join(figures)
        sections.append(
            f"    <section>\n"
            f"      <h2>{safe_shot}</h2>\n"
            f'      <div class="shots">\n'
            f"{figures_block}\n"
            f"      </div>\n"
            f"    </section>"
        )

    html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(section_title)} Screenshot Review</title>
  <style>
    :root {{ color-scheme: light; font-family: Arial, Helvetica, sans-serif; }}
    * {{ box-sizing: border-box; }}
    body {{ margin: 0; background: #f4f4f2; color: #171717; }}
    main {{ width: min(1600px, calc(100% - 32px)); margin: 0 auto; padding: 32px 0 64px; }}
    h1 {{ margin: 0 0 8px; }}
    .intro {{ margin: 0 0 32px; color: #555; }}
    section {{ margin: 0 0 48px; }}
    h2 {{ border-bottom: 1px solid #ccc; padding-bottom: 8px; }}
    .shots {{ display: grid; grid-template-columns: 1fr 390px; gap: 24px; align-items: start; }}
    figure {{ margin: 0; background: #fff; border: 1px solid #d6d6d2; padding: 12px; min-width: 0; }}
    figcaption {{ font-weight: 700; margin-bottom: 10px; }}
    img {{ display: block; width: 100%; height: auto; border: 1px solid #ddd; background: #fff; }}
    @media (max-width: 900px) {{ .shots {{ grid-template-columns: 1fr; }} }}
  </style>
</head>
<body>
  <main>
    <h1>{escape(section_title)} Screenshot Review</h1>
    <p class="intro">Desktop and mobile screenshots, embedded directly in this page.</p>
{chr(10).join(sections)}
  </main>
</body>
</html>
"""

    target = output_html or (folder / f"{folder.name}-review.html")
    target.write_text(html, encoding="utf-8")
    return target


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Build an HTML screenshot review from <folder>/desktop and <folder>/mobile."
    )
    parser.add_argument(
        "folder",
        type=Path,
        help="Target folder containing desktop/ and mobile/ WebP subfolders.",
    )
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=None,
        help="Optional output HTML path (defaults to <folder>/<folder>-review.html).",
    )
    return parser.parse_args(argv)


if __name__ == "__main__":
    args = parse_args(sys.argv[1:])
    out = build_review_html(args.folder, args.output)
    print(f"Wrote {out} ({len(out.read_bytes()):,} bytes)")
