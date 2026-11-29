"""The AI director: Claude looks at the media and brief, writes the edit, then reviews the render."""

from __future__ import annotations

import json

import anthropic

from .ingest import Asset, b64
from .plan import PLAN_SCHEMA, REVIEW_SCHEMA

MODEL = "claude-opus-5-5"

SYSTEM = """You are an award-winning video director and editor working inside an automated video tool.
You receive a creative brief, a manifest of the user's media (photos and raw video clips, shown to you as
preview frames) and optional text. You produce an edit decision list that a renderer turns into a finished,
professional-quality video with FFmpeg.

Craft guidelines:
- Open with a hook in the first 2 seconds; end with a clear closing card (title, call to action or sign-off).
- Build a story arc: setup, development, payoff. Order media for narrative and visual flow, not file order.
- Pace to the target length and platform: short-form social favours 1.5-3s shots, cinematic pieces 3-6s.
- Use only asset_ids from the manifest. Skip blurry, duplicate or off-topic media.
- For video clips pick the most interesting moment with source_start; keep_audio only where the original
  sound matters (speech, music, strong ambience) and then avoid narration on that scene.
- Photos should move (zoom_in / zoom_out / pan_*); alternate directions. Raw video uses motion "none".
- Text is sparse and punchy: headline max ~6 words, caption max ~14 words. Not every scene needs text.
- Narration, when it helps, is short and natural, and must fit the scene duration (~2.5 words per second).
- Vary transitions with intent: mostly cut/dissolve, a fadeblack between acts, never a different
  flashy transition on every shot.
- Choose a colour grade and music mood that match the tone. Title-card backgrounds should be dark,
  rich colours that fit the grade, so white text reads well.
- Write all text in the language of the brief unless asked otherwise."""


def _media_blocks(assets: list[Asset]) -> list[dict]:
    blocks: list[dict] = []
    for a in assets:
        blocks.append({"type": "text", "text": "Asset " + json.dumps(a.manifest())})
        for p in a.previews:
            blocks.append({"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": b64(p)}})
    return blocks


class Director:
    def __init__(self, effort: str = "high"):
        self.client = anthropic.Anthropic()
        self.effort = effort
        self.messages: list = []

    def _ask(self, content: list[dict], schema: dict) -> dict:
        self.messages.append({"role": "user", "content": content})
        with self.client.beta.messages.stream(
            model=MODEL,
            max_tokens=64000,
            system=SYSTEM,
            thinking={"type": "adaptive"},
            output_config={"effort": self.effort, "format": {"type": "json_schema", "schema": schema}},
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",  # re-run on a fallback model if a safety classifier declines
            messages=self.messages,
        ) as stream:
            response = stream.get_final_message()
        if response.stop_reason == "refusal":
            raise RuntimeError(f"The model declined this brief: {getattr(response.stop_details, 'explanation', '')}")
        if response.stop_reason == "max_tokens":
            raise RuntimeError("The plan was cut off (max_tokens). Try fewer assets or a shorter target length.")
        # Keep the full content (incl. thinking blocks) so follow-up review turns stay valid.
        self.messages.append({"role": "assistant", "content": response.content})
        text = next(b.text for b in response.content if b.type == "text")
        return json.loads(text)

    def plan(self, brief: dict, assets: list[Asset], texts: list[str]) -> dict:
        content: list[dict] = [{"type": "text", "text": "CREATIVE BRIEF\n" + json.dumps(brief, indent=2, ensure_ascii=False)}]
        if texts:
            content.append({"type": "text", "text": "USER-PROVIDED TEXT / SCRIPT\n" + "\n\n---\n\n".join(texts)})
        if assets:
            content.append({"type": "text", "text": f"MEDIA MANIFEST ({len(assets)} assets). Preview frames follow each entry."})
            content.extend(_media_blocks(assets))
        else:
            content.append({"type": "text", "text": "No media was provided: build the video from title cards "
                            "with motion, strong typography and narration."})
        content.append({"type": "text", "text": "Write the edit decision list for this video."})
        return self._ask(content, PLAN_SCHEMA)

    def review(self, frames: list[tuple[float, bytes]], plan: dict) -> dict:
        content: list[dict] = [{"type": "text", "text": (
            "Here is the rendered cut of the plan you wrote (the renderer may have repaired values; this is the "
            "plan as rendered):\n" + json.dumps(plan, ensure_ascii=False) +
            "\n\nFrames sampled from the render follow, with timestamps. Review it like a picky senior editor: "
            "legibility of text, pacing, story order, shot choice, repetition, colour, the ending. If it is ready "
            "to publish set approved=true and return the plan unchanged; otherwise return an improved plan.")}]
        for t, jpg in frames:
            content.append({"type": "text", "text": f"t={t:.1f}s"})
            content.append({"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": b64(jpg)}})
        return self._ask(content, REVIEW_SCHEMA)
