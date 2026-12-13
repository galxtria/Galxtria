#!/usr/bin/env python3
"""Regenerate assets/github.svg from public GitHub data.

No third-party widgets: the dashboard is drawn as a monochrome SVG so it
matches the rest of the README artwork. Runs monthly via GitHub Actions.
"""

import datetime
import json
import os
import urllib.request

USER = "galxtria"
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "github.svg")
TOKEN = os.environ.get("GITHUB_TOKEN", "")

CREAM = "#e9e9e2"
INK = "#0a0a0a"
MUTED = "#8c8c86"
DIM = "#5f5f5a"
LEVELS = ["#191919", "#3a3a37", "#6b6b65", "#a3a39b", "#e9e9e2"]
MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
          "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]


def fetch_json(url):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "galxtria-readme-artwork",
    }
    if TOKEN:
        headers["Authorization"] = f"Bearer {TOKEN}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.load(res)


def streaks(days):
    current = 0
    for i, day in enumerate(reversed(days)):
        if day["count"] > 0:
            current += 1
        elif i == 0:
            continue  # today may not be over yet
        else:
            break

    longest = run = 0
    for day in days:
        if day["count"] > 0:
            run += 1
            longest = max(longest, run)
        else:
            run = 0
    return current, longest


def month_labels(days):
    labels = []
    for week in range(0, len(days), 7):
        chunk = days[week:week + 7]
        first = next((d for d in chunk if d["date"].endswith("-01")), None)
        if first:
            label = MONTHS[int(first["date"][5:7]) - 1]
            labels.append((week // 7, label))
        elif week == 0:
            labels.append((0, MONTHS[int(chunk[0]["date"][5:7]) - 1]))
    return labels


def main():
    user = fetch_json(f"https://api.github.com/users/{USER}")
    commits = fetch_json(
        f"https://api.github.com/search/commits?q=author:{USER}&per_page=1"
    )
    contrib = fetch_json(
        f"https://github-contributions-api.jogruber.de/v4/{USER}?y=last"
    )

    days = contrib["contributions"]
    total = contrib["total"]["lastYear"]
    current, longest = streaks(days)
    updated = datetime.datetime.now(datetime.timezone.utc)

    cells = []
    for i, day in enumerate(days):
        col, row = divmod(i, 7)
        x = 60 + col * 17
        y = 272 + row * 17
        cells.append(
            f'    <rect x="{x}" y="{y}" width="13" height="13" rx="2" '
            f'fill="{LEVELS[day["level"]]}"/>'
        )

    months = []
    last_x = -999
    for col, label in month_labels(days):
        x = 60 + col * 17
        if x - last_x < 34:
            continue
        months.append(
            f'    <text x="{x}" y="258" font-size="11" letter-spacing="1.8" '
            f'fill="{DIM}">{label}</text>'
        )
        last_x = x

    legend = []
    for i, color in enumerate(LEVELS):
        legend.append(
            f'<rect x="{1027 + i * 16}" y="322" width="12" height="12" rx="2" '
            f'fill="{color}"/>'
        )
    legend = "\n    ".join(legend)

    stats = [
        (445, 200, "COMMITS · ALL TIME"),
        (620, user["public_repos"], "PUBLIC REPOS"),
        (795, current, "DAY STREAK"),
        (970, longest, "LONGEST STREAK"),
    ]
    stat_markup = []
    for x, value, label in stats:
        stat_markup.append(
            f'    <text x="{x}" y="168" font-size="46" font-weight="700" '
            f'letter-spacing="-1" fill="{CREAM}">{value:,}</text>\n'
            f'    <text x="{x}" y="194" font-size="10.5" letter-spacing="2.2" '
            f'fill="{DIM}">{label}</text>'
        )
    stat_markup = "\n\n".join(stat_markup)

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="430" viewBox="0 0 1200 430" role="img" aria-labelledby="ghTitle ghDesc">
  <title id="ghTitle">GitHub activity for @{USER}</title>
  <desc id="ghDesc">{total:,} contributions in the last year, {commits["total_count"]:,} commits, {user["public_repos"]} public repositories, a {current}-day streak and a {longest}-day longest streak.</desc>

  <rect width="1200" height="430" fill="{INK}"/>

  <g font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace">
    <g transform="translate(60 34) scale(1.15)" fill="{CREAM}" fill-opacity="0.85">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
    </g>
    <text x="87" y="52" font-size="12.5" letter-spacing="2.8" fill="{CREAM}" fill-opacity="0.6">GITHUB / @{USER.upper()}</text>
    <circle cx="286" cy="47.5" r="2.4" fill="{CREAM}">
      <animate attributeName="opacity" values="1;0.2;1" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <text x="1140" y="52" text-anchor="end" font-size="11.5" letter-spacing="2.2" fill="{DIM}">UPDATED {updated.strftime("%d %b %Y").upper()}</text>
    <line x1="60" y1="70" x2="1140" y2="70" stroke="#ffffff" stroke-opacity="0.14"/>

    <text x="60" y="176" font-size="84" font-weight="700" letter-spacing="-3" fill="{CREAM}">{total:,}</text>
    <text x="60" y="202" font-size="10.5" letter-spacing="2.2" fill="{DIM}">CONTRIBUTIONS · LAST 12 MONTHS</text>

    <line x1="405" y1="112" x2="405" y2="204" stroke="#ffffff" stroke-opacity="0.12"/>
    <line x1="595" y1="112" x2="595" y2="204" stroke="#ffffff" stroke-opacity="0.12"/>
    <line x1="770" y1="112" x2="770" y2="204" stroke="#ffffff" stroke-opacity="0.12"/>
    <line x1="945" y1="112" x2="945" y2="204" stroke="#ffffff" stroke-opacity="0.12"/>

{stat_markup}

    <line x1="60" y1="234" x2="1140" y2="234" stroke="#ffffff" stroke-opacity="0.1"/>

{chr(10).join(months)}

{chr(10).join(cells)}

    <rect x="60" y="272" width="90" height="115" fill="#ffffff" opacity="0.035">
      <animate attributeName="x" values="60;867;60" dur="18s" repeatCount="indefinite"/>
    </rect>

    <text x="1000" y="332" font-size="10" letter-spacing="2" fill="{DIM}">LESS</text>
    {legend}
    <text x="1114" y="332" font-size="10" letter-spacing="2" fill="{DIM}">MORE</text>

    <line x1="60" y1="412" x2="1140" y2="412" stroke="#ffffff" stroke-opacity="0.1"/>
    <text x="60" y="404" font-size="10.5" letter-spacing="2.2" fill="{DIM}">CONTRIBUTIONS, COMMITS, AND STREAKS — SOURCE: GITHUB</text>
    <text x="1140" y="404" text-anchor="end" font-size="10.5" letter-spacing="2.2" fill="{DIM}">GITHUB.COM/{USER.upper()}</text>

    <rect width="1200" height="430" filter="url(#grain)" opacity="0.04"/>
  </g>

  <defs>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
</svg>
'''

    with open(OUT, "w", encoding="utf-8") as f:
        f.write(svg)
    print(f"wrote {os.path.relpath(OUT)} — {total} contributions, {commits['total_count']} commits")


if __name__ == "__main__":
    main()
