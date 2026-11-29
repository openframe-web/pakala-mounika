"""Rule-based planner used with --offline or when no Claude credentials are available."""

from __future__ import annotations

import re

from .ingest import Asset

_CARD_COLORS = ["#14213D", "#1B263B", "#2B2D42", "#3A0CA3", "#0B3D2E"]


def _sentences(text: str) -> list[str]:
    parts = re.split(r"(?<=[.!?।])\s+|\n+", text)
    return [p.strip(" -*#") for p in parts if len(p.strip(" -*#")) > 2]


def plan(brief: dict, assets: list[Asset], texts: list[str]) -> dict:
    target = float(brief.get("target_seconds") or 30)
    idea = (brief.get("idea") or "").strip()
    lines = _sentences("\n".join(texts)) or _sentences(idea)
    title = (brief.get("title") or (lines[0] if lines else idea) or "My Story")[:60]

    subtitle = idea if idea and not idea.startswith(title.rstrip(".!?")) and len(idea) < 90 else ""
    scenes = [_card(title, subtitle, "cut", "zoom_in", 3.0)]
    body_lines = lines[1:] if lines and lines[0] == title else lines

    media_budget = max(target - 6.0, 3.0)
    if assets:
        per = max(2.0, min(6.0, media_budget / len(assets)))
        motions = ["zoom_in", "pan_right", "zoom_out", "pan_left"]
        for i, a in enumerate(assets):
            caption = body_lines[i] if i < len(body_lines) else ""
            if a.kind == "video":
                dur = min(per, max(a.duration, 1.5))
                start = max(0.0, (a.duration - dur) / 2)
                scenes.append(_media(a.id, dur, start, "none", caption, "dissolve" if i else "fade", keep=a.has_audio))
            else:
                scenes.append(_media(a.id, per, 0.0, motions[i % 4], caption, "dissolve" if i else "fade"))
    else:
        for i, line in enumerate(body_lines[:8] or [idea or "Your story starts here."]):
            scenes.append(_card(line, "", "fadeblack" if i == 0 else "dissolve", ["zoom_in", "zoom_out"][i % 2],
                                max(2.5, min(5.0, len(line.split()) / 2.5 + 1)), color=_CARD_COLORS[(i + 1) % 5]))

    scenes.append(_card(brief.get("call_to_action") or "Thank you", "", "fadeblack", "zoom_out", 3.0))
    return {
        "title": title,
        "logline": idea,
        "color_grade": "cinematic" if brief.get("style", "").lower() in ("cinematic", "film") else "warm",
        "music_mood": "uplifting",
        "accent_color": "#E4572E",
        "scenes": scenes,
    }


def _card(headline, caption, trans, motion, dur, color=_CARD_COLORS[0]):
    return {"kind": "title_card", "asset_id": "", "duration": dur, "source_start": 0, "motion": motion,
            "headline": headline, "caption": caption, "narration": "", "transition_in": trans,
            "background": color, "keep_audio": False}


def _media(aid, dur, start, motion, caption, trans, keep=False):
    return {"kind": "media", "asset_id": aid, "duration": dur, "source_start": start, "motion": motion,
            "headline": "", "caption": caption, "narration": "", "transition_in": trans,
            "background": "#000000", "keep_audio": keep}
