#!/usr/bin/env python3
"""Draw the 1200×630 link-preview card, static/og.png.

    python3 scripts/build-og.py

Not part of `npm run build`. The card changes rarely, and the runner has no
Chrome. Regenerating it is a deliberate act; the PNG is the committed artifact.

Drawn by this script from the landing's own colors and the B-Emblem path.
No photograph and no generative image model. Stamped as it is written
(/media). Exits register row is M-0036.
"""
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
STAMP = "/Users/siliconwat/Desktop/MA/.claude/skills/media/scripts/stamp.py"
OUT = os.path.join(ROOT, "static", "og.png")
REGISTER = "M-0036"

HEART = (
    "M3.9743 20.0257L3.8824 18.0670C3.5430 11.1232 3.3167 6.5411 5.9896 3.8683"
    "C8.1675 1.6904 11.5899 1.6904 13.7678 3.8683C14.9981 5.0986 15.6062 6.8523"
    "15.4719 8.5281C17.1477 8.3938 18.9014 9.0019 20.1317 10.2322C22.3096 12.4101"
    "22.3096 15.8325 20.1317 18.0104C17.4589 20.6833 12.8768 20.4570 5.9260 20.1247"
    "L3.9743 20.0257Z"
)
# Painted box of that path, so a heart sits on its own center. No extra turn, no mirror.
CX, CY = 3.6824 + 18.0828 / 2, 2.2349 + 18.0851 / 2

GEMS = [
    ("ruby", "#c8102e"),
    ("opal", "#e85d04"),
    ("citrine", "#f0b429"),
    ("emerald", "#00a36c"),
    ("sapphire", "#0f52ba"),
    ("amethyst", "#9966cc"),
    ("diamond", "#f4f7ff"),
]

# Among the field, not a figure drawn in front of the moon.
STARS = [
    (150, 78, "ruby", 54),
    (268, 128, "opal", 46),
    (118, 196, "citrine", 42),
    (236, 246, "emerald", 40),
    (360, 86, "sapphire", 48),
    (198, 156, "amethyst", 44),
    (330, 210, "diamond", 38),
]

# Seeded field. Stable across regenerations.
DOTS = [
    (40, 36, 1.1), (88, 64, 0.7), (210, 40, 0.8), (420, 48, 1.0), (510, 28, 0.6),
    (640, 52, 0.8), (760, 34, 1.1), (880, 70, 0.7), (990, 40, 0.9), (1120, 58, 0.6),
    (70, 140, 0.6), (430, 160, 0.7), (560, 110, 0.5), (700, 130, 0.8), (840, 150, 0.6),
    (1040, 120, 0.9), (1160, 160, 0.5), (48, 280, 0.8), (90, 360, 0.5), (1080, 220, 0.7),
    (1140, 300, 0.6), (980, 260, 0.5), (860, 240, 0.8), (720, 200, 0.5), (600, 180, 0.6),
    (24, 480, 0.7), (160, 520, 0.5), (300, 560, 0.6), (480, 500, 0.5), (1180, 440, 0.7),
    (1100, 520, 0.5), (940, 560, 0.6), (760, 540, 0.5), (540, 580, 0.7), (80, 440, 0.5),
]


def heart(x, y, color, scale):
    return (
        f'<g transform="translate({x:.1f},{y:.1f}) scale({scale}) translate({-CX:.4f},{-CY:.4f})">'
        f'<path fill="{color}" d="{HEART}"/></g>'
    )


def bezier(t, p0, p1, p2):
    u = 1 - t
    return (
        u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
        u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    )


def card():
    grads = []
    for name, color in GEMS:
        grads.append(
            f'<linearGradient id="hx-{name}" x1="0" y1="0" x2="1" y2="0">'
            f'<stop offset="0" stop-color="{color}" stop-opacity="0"/>'
            f'<stop offset="0.5" stop-color="{color}" stop-opacity="1"/>'
            f'<stop offset="1" stop-color="{color}" stop-opacity="0"/>'
            f'</linearGradient>'
            f'<linearGradient id="vy-{name}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{color}" stop-opacity="0"/>'
            f'<stop offset="0.5" stop-color="{color}" stop-opacity="1"/>'
            f'<stop offset="1" stop-color="{color}" stop-opacity="0"/>'
            f'</linearGradient>'
        )
    spikes = []
    by = {n: c for n, c in GEMS}
    for x, y, name, arm in STARS:
        color = by[name]
        spikes.append(
            f'<g>'
            f'<rect x="{x - arm}" y="{y - 1.3}" width="{arm * 2}" height="2.6" fill="url(#hx-{name})"/>'
            f'<rect x="{x - 1.3}" y="{y - arm}" width="2.6" height="{arm * 2}" fill="url(#vy-{name})"/>'
            f'<circle cx="{x}" cy="{y}" r="2.4" fill="{color}"/>'
            f'<circle cx="{x}" cy="{y}" r="1.1" fill="#fff"/>'
            f'</g>'
        )
    dots = "".join(
        f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f4f1ea" opacity=".55"/>' for x, y, r in DOTS
    )
    p0, p1, p2 = (790, 355), (900, 400), (990, 445)
    hearts = []
    colors = ["#c8102e", "#e85d04", "#f0b429", "#00a36c", "#0f52ba"]
    for i, color in enumerate(colors):
        x, y = bezier(0.12 + i * 0.18, p0, p1, p2)
        hearts.append(heart(x, y, color, 2.15 - i * 0.12))
    return f'''<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@500;600&family=IBM+Plex+Mono:wght@400&display=swap">
<style>
*{{box-sizing:border-box;margin:0}}
html,body{{width:1200px;height:630px;overflow:hidden;background:#07080d}}
body{{font-family:"IBM Plex Sans",sans-serif;color:#f4f1ea;-webkit-font-smoothing:antialiased}}
.copy{{position:absolute;left:72px;bottom:58px}}
.wm{{font-size:34px;font-weight:600;letter-spacing:-.02em}}
.sm{{font-size:.58em;vertical-align:.55em;margin-left:.04em}}
h1{{font-size:54px;font-weight:600;letter-spacing:-.02em;margin-top:8px}}
.host{{margin-top:16px;font-family:"IBM Plex Mono",monospace;font-size:20px;color:#9a958c}}
</style></head><body>
<svg viewBox="0 0 1200 630" width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
<rect width="1200" height="630" fill="#07080d"/>
<defs>
{"".join(grads)}
<mask id="bowl"><circle cx="620" cy="228" r="168" fill="#fff"/><circle cx="706" cy="208" r="154" fill="#000"/></mask>
</defs>
{dots}
{"".join(spikes)}
<circle cx="620" cy="228" r="168" fill="#3a3834" mask="url(#bowl)"/>
<circle cx="620" cy="228" r="168" fill="#c5c1b8" mask="url(#bowl)" opacity=".94"/>
<circle cx="548" cy="168" r="11" fill="#2c2a27" mask="url(#bowl)" opacity=".45"/>
<circle cx="590" cy="250" r="7" fill="#2c2a27" mask="url(#bowl)" opacity=".35"/>
<circle cx="530" cy="270" r="16" fill="#2c2a27" mask="url(#bowl)" opacity=".28"/>
<path d="M653.2 63.3A168 168 0 1 0 722.5 361.1" fill="none" stroke="#960011" stroke-width="2.4" opacity=".9"/>
{"".join(hearts)}
<g transform="translate(1040 500)">
<circle r="58" fill="#145888"/>
<ellipse cx="-16" cy="-8" rx="22" ry="26" fill="#7d9a62"/>
<ellipse cx="14" cy="4" rx="16" ry="22" fill="#7d9a62"/>
<ellipse cx="22" cy="26" rx="11" ry="7" fill="#7d9a62"/>
<ellipse cx="-4" cy="-36" rx="16" ry="7" fill="#e4eef4"/>
</g>
</svg>
<div class="copy"><div class="wm">Factory 333<span class="sm">™</span></div><h1>A workshop.</h1><div class="host">factory.333.eco</div></div>
</body></html>'''


def main():
    if not os.path.exists(CHROME):
        sys.exit("Chrome not found at %s" % CHROME)
    if not os.path.exists(STAMP):
        sys.exit("stamp.py not found")
    html = card()
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, "card.html")
        with open(src, "w", encoding="utf-8") as f:
            f.write(html)
        subprocess.run(
            [CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
             "--force-device-scale-factor=1", "--window-size=1200,630",
             "--virtual-time-budget=8000", "--screenshot=" + OUT, "file://" + src],
            check=True, capture_output=True,
        )
    subprocess.run(
        [sys.executable, STAMP, OUT, "--source", "drawn", "--rights", "reserved",
         "--credit", "Factory 333", "--depicts", "no identifiable person", "--consent", "n/a",
         "--disclosure", "https://factory.333.eco/", "--register", REGISTER,
         "--note", "link-preview card, drawn from the landing, no generative image model"],
        check=True,
    )
    print("og.png %d bytes · stamped %s" % (os.path.getsize(OUT), REGISTER))


if __name__ == "__main__":
    main()
