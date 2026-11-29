"""The edit decision list ("plan") shared by the planner, the reviewer and the renderer."""

from __future__ import annotations

MOTIONS = ["none", "zoom_in", "zoom_out", "pan_left", "pan_right"]
TRANSITIONS = ["cut", "fade", "dissolve", "fadeblack", "slideleft", "slideright", "wipeleft", "circleopen", "smoothup"]
GRADES = ["natural", "warm", "cool", "cinematic", "vibrant", "mono", "vintage"]
MOODS = ["uplifting", "calm", "dramatic", "energetic", "none"]

SCENE_SCHEMA = {
    "type": "object",
    "properties": {
        "kind": {"type": "string", "enum": ["media", "title_card"],
                 "description": "media = show an input asset; title_card = full-screen text on a colour background"},
        "asset_id": {"type": "string", "description": "id from the asset manifest; empty string for title cards"},
        "duration": {"type": "number", "description": "seconds on screen, 1.5-12"},
        "source_start": {"type": "number", "description": "for video assets: where to start in the source clip, seconds; 0 otherwise"},
        "motion": {"type": "string", "enum": MOTIONS, "description": "Ken Burns move for photos/title cards"},
        "headline": {"type": "string", "description": "large centred text, max ~6 words; empty for none"},
        "caption": {"type": "string", "description": "lower-third subtitle, max ~14 words; empty for none"},
        "narration": {"type": "string", "description": "voice-over line spoken during this scene; empty for none"},
        "transition_in": {"type": "string", "enum": TRANSITIONS, "description": "transition from the previous scene"},
        "background": {"type": "string", "description": "hex colour like #101820 for title cards"},
        "keep_audio": {"type": "boolean", "description": "keep the original audio of a video clip (speech, ambience)"},
    },
    "required": ["kind", "asset_id", "duration", "source_start", "motion", "headline", "caption",
                 "narration", "transition_in", "background", "keep_audio"],
    "additionalProperties": False,
}

PLAN_SCHEMA = {
    "type": "object",
    "properties": {
        "title": {"type": "string"},
        "logline": {"type": "string", "description": "one sentence describing the finished video"},
        "color_grade": {"type": "string", "enum": GRADES},
        "music_mood": {"type": "string", "enum": MOODS},
        "accent_color": {"type": "string", "description": "hex colour used for caption boxes"},
        "scenes": {"type": "array", "items": SCENE_SCHEMA},
    },
    "required": ["title", "logline", "color_grade", "music_mood", "accent_color", "scenes"],
    "additionalProperties": False,
}

REVIEW_SCHEMA = {
    "type": "object",
    "properties": {
        "approved": {"type": "boolean", "description": "true if the cut is ready to publish as-is"},
        "notes": {"type": "string", "description": "what is wrong or what you changed and why"},
        "plan": PLAN_SCHEMA,
    },
    "required": ["approved", "notes", "plan"],
    "additionalProperties": False,
}


def _hex(c: str, default: str) -> str:
    c = (c or "").strip().lstrip("#")
    return f"#{c}" if len(c) == 6 and all(ch in "0123456789abcdefABCDEF" for ch in c) else default


def sanitize(plan: dict, assets: dict) -> dict:
    """Clamp/repair a model- or user-written plan so the renderer can trust it."""
    plan.setdefault("title", "Untitled")
    plan.setdefault("logline", "")
    if plan.get("color_grade") not in GRADES:
        plan["color_grade"] = "natural"
    if plan.get("music_mood") not in MOODS:
        plan["music_mood"] = "calm"
    plan["accent_color"] = _hex(plan.get("accent_color", ""), "#E4572E")
    scenes = []
    for s in plan.get("scenes", []):
        s = dict(s)
        a = assets.get(s.get("asset_id", ""))
        if s.get("kind") == "media" and a is None:
            print(f"  ! dropping scene with unknown asset_id {s.get('asset_id')!r}")
            continue
        if s.get("kind") != "media":
            s["kind"], s["asset_id"] = "title_card", ""
        s["duration"] = max(1.5, min(float(s.get("duration") or 3), 12.0))
        start = max(0.0, float(s.get("source_start") or 0))
        if a is not None and a.kind == "video":
            start = min(start, max(0.0, a.duration - 0.5))
            s["keep_audio"] = bool(s.get("keep_audio")) and a.has_audio
        else:
            start, s["keep_audio"] = 0.0, False
        s["source_start"] = start
        if s.get("motion") not in MOTIONS:
            s["motion"] = "none"
        if s.get("transition_in") not in TRANSITIONS:
            s["transition_in"] = "dissolve"
        s["background"] = _hex(s.get("background", ""), "#111418")
        for k in ("headline", "caption", "narration"):
            s[k] = str(s.get(k) or "").strip()
        if s["narration"]:  # make sure the voice-over fits (~2.6 words/s plus lead-in)
            s["duration"] = min(max(s["duration"], len(s["narration"].split()) / 2.6 + 1.0), 15.0)
        scenes.append(s)
    if not scenes:
        raise ValueError("The plan has no renderable scenes.")
    scenes[0]["transition_in"] = "cut"
    plan["scenes"] = scenes
    return plan


def summary(plan: dict) -> str:
    total = sum(s["duration"] for s in plan["scenes"])
    lines = [f"\"{plan['title']}\" — {len(plan['scenes'])} scenes, ~{total:.0f}s, "
             f"grade={plan['color_grade']}, music={plan['music_mood']}"]
    for i, s in enumerate(plan["scenes"], 1):
        what = s["asset_id"] if s["kind"] == "media" else "TITLE"
        text = s["headline"] or s["caption"] or s["narration"]
        lines.append(f"  {i:2}. {what:<6} {s['duration']:4.1f}s {s['transition_in']:<10} {s['motion']:<9} {text[:60]}")
    return "\n".join(lines)
