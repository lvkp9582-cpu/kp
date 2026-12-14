#!/usr/bin/env python3
"""Collect recent Kristaps Porzingis headlines into news.json.

Only headlines, source names, dates and links are stored. Article text is not
copied. Well-known sports/news sources are preferred, with a general-news
fallback so the page does not go blank when those outlets have no recent item.
"""

from __future__ import annotations

import json
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "news.json"
QUERY = '"Kristaps Porzingis"'
RSS_URL = "https://news.google.com/rss/search?" + urllib.parse.urlencode(
    {"q": QUERY, "hl": "en-US", "gl": "US", "ceid": "US:en"}
)
TRUSTED_SOURCE_HINTS = (
    "nba.com",
    "espn",
    "the athletic",
    "associated press",
    "reuters",
    "cbs sports",
    "nbc sports",
    "yahoo sports",
    "bleacher report",
    "golden state warriors",
    "san francisco chronicle",
    "the mercury news",
    "boston globe",
    "latvian public broadcasting",
    "lsm.lv",
)


def clean_title(title: str, source: str) -> str:
    title = re.sub(r"\s+", " ", title).strip()
    if source:
        suffix = f" - {source}"
        if title.lower().endswith(suffix.lower()):
            title = title[: -len(suffix)].strip()
    return title


def parse_date(value: str) -> datetime:
    try:
        parsed = parsedate_to_datetime(value)
    except (TypeError, ValueError):
        return datetime.now(timezone.utc)
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def fetch_items() -> list[dict[str, str]]:
    request = urllib.request.Request(
        RSS_URL,
        headers={"User-Agent": "KP fan site news updater/1.0 (+https://github.com/lvkp9582-cpu/kristaps-porzingis)"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        root = ET.fromstring(response.read())

    items: list[dict[str, str]] = []
    seen: set[str] = set()
    for node in root.findall("./channel/item"):
        source_node = node.find("source")
        source = (source_node.text or "").strip() if source_node is not None else ""
        source_url = source_node.get("url", "") if source_node is not None else ""
        title = clean_title(node.findtext("title", ""), source)
        link = node.findtext("link", "").strip()
        if not title or not link:
            continue
        key = re.sub(r"[^a-z0-9]+", " ", title.lower()).strip()
        if key in seen:
            continue
        seen.add(key)
        published = parse_date(node.findtext("pubDate", ""))
        haystack = f"{source} {source_url}".lower()
        items.append(
            {
                "title": title,
                "source": source or "News source",
                "url": link,
                "published_at": published.isoformat().replace("+00:00", "Z"),
                "_trusted": "yes" if any(hint in haystack for hint in TRUSTED_SOURCE_HINTS) else "no",
            }
        )

    items.sort(key=lambda item: item["published_at"], reverse=True)
    trusted = [item for item in items if item["_trusted"] == "yes"]
    selected = trusted[:6] if len(trusted) >= 3 else items[:6]
    for item in selected:
        item.pop("_trusted", None)
    return selected


def main() -> int:
    try:
        items = fetch_items()
    except Exception as exc:  # Keep the last good file if the feed is unavailable.
        print(f"News feed unavailable; keeping existing news.json: {exc}", file=sys.stderr)
        return 0

    if not items:
        print("No headlines returned; keeping existing news.json.", file=sys.stderr)
        return 0

    previous_items = None
    if OUTPUT.exists():
        try:
            previous_items = json.loads(OUTPUT.read_text(encoding="utf-8")).get("items")
        except (OSError, json.JSONDecodeError):
            previous_items = None

    if previous_items == items:
        print("Headlines unchanged.")
        return 0

    payload = {
        "updated_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "items": items,
    }
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(items)} headlines to {OUTPUT.name}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
