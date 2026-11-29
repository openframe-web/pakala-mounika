"""AI Video Creator Agent: ingest -> direct -> render -> self-review -> re-cut."""

from __future__ import annotations

import argparse
import json
import shutil
import sys
import tempfile
from pathlib import Path

import anthropic

from . import heuristic
from .director import Director
from .ingest import collect, require_ffmpeg
from .plan import sanitize, summary
from .render import ASPECTS, Settings, render, sample_frames


def parse_args(argv=None):
    p = argparse.ArgumentParser(
        prog="vidagent",
        description="Turn photos, raw videos, text and ideas into a finished, professional-quality video.")
    p.add_argument("inputs", nargs="*", help="photos, video clips, .txt/.md scripts, or folders of them")
    p.add_argument("-i", "--idea", default="", help="what the video is about, in your own words")
    p.add_argument("-t", "--text", default="", help="script, key messages or captions to use")
    p.add_argument("-o", "--output", default="video.mp4", help="output MP4 (default: video.mp4)")
    p.add_argument("--aspect", choices=list(ASPECTS), default="16:9", help="16:9 YouTube, 9:16 Reels/Shorts/TikTok, 1:1, 4:5")
    p.add_argument("--duration", type=float, default=30, help="target length in seconds (default 30)")
    p.add_argument("--style", default="", help="e.g. cinematic, upbeat social, corporate, documentary, wedding")
    p.add_argument("--audience", default="", help="who the video is for / platform")
    p.add_argument("--cta", default="", help="closing call to action")
    p.add_argument("--music", help="your own music track (mp3/wav). Default: a generated score matching the mood")
    p.add_argument("--no-music", action="store_true", help="no background music")
    p.add_argument("--voice", default="slt", help="offline voice-over voice: slt, kal, awb, rms (default slt)")
    p.add_argument("--no-voiceover", action="store_true", help="drop narration lines")
    p.add_argument("--font", help="font file to use for all text")
    p.add_argument("--review", type=int, default=1, metavar="N",
                   help="self-review rounds: Claude watches the render and re-cuts it (default 1, 0 to skip)")
    p.add_argument("--effort", choices=["low", "medium", "high", "xhigh", "max"], default="high")
    p.add_argument("--plan", help="render an existing plan.json (skip planning)")
    p.add_argument("--plan-only", action="store_true", help="write the plan and stop")
    p.add_argument("--preview", action="store_true", help="fast half-resolution render")
    p.add_argument("--offline", action="store_true", help="rule-based planning, no Claude API calls")
    p.add_argument("--keep-work", action="store_true", help="keep intermediate files")
    return p.parse_args(argv)


def main(argv=None) -> int:
    args = parse_args(argv)
    require_ffmpeg()
    if not (args.inputs or args.idea or args.text or args.plan):
        print("Give me something to work with: media files, --idea, or --text. See --help.")
        return 2

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    work = Path(tempfile.mkdtemp(prefix="vidagent_"))
    settings = Settings(aspect=args.aspect, preview=args.preview, voice=args.voice, font=args.font,
                        music=Path(args.music) if args.music else None)
    try:
        print("1/4 Analysing media")
        assets, texts = collect(args.inputs, work)
        if args.text:
            texts.insert(0, args.text)
        by_id = {a.id: a for a in assets}
        print(f"    {sum(a.kind == 'image' for a in assets)} photos, {sum(a.kind == 'video' for a in assets)} clips, "
              f"{len(texts)} text block(s)")

        brief = {"idea": args.idea, "target_seconds": args.duration, "aspect_ratio": args.aspect,
                 "style": args.style, "audience_or_platform": args.audience, "call_to_action": args.cta}
        director = None
        print("2/4 Directing the edit")
        if args.plan:
            plan = json.loads(Path(args.plan).read_text(encoding="utf-8"))
        elif args.offline:
            plan = heuristic.plan(brief, assets, texts)
        else:
            try:
                director = Director(args.effort)
                plan = director.plan(brief, assets, texts)
            except (TypeError, anthropic.AuthenticationError) as e:
                if isinstance(e, TypeError) and "authentication" not in str(e):
                    raise
                print(f"    ! Claude is unavailable ({str(e).splitlines()[0][:90]}). Falling back to offline planning.\n"
                      "      Set ANTHROPIC_API_KEY (or run `ant auth login`) for AI direction.")
                director, plan = None, heuristic.plan(brief, assets, texts)

        plan = _prepare(plan, by_id, args)
        plan_path = output.with_suffix(".plan.json")
        plan_path.write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding="utf-8")
        print(summary(plan))
        print(f"    plan saved to {plan_path}")
        if args.plan_only:
            return 0

        rounds = args.review if director else 0
        for attempt in range(rounds + 1):
            print(f"3/4 Rendering{' (revision ' + str(attempt) + ')' if attempt else ''}")
            starts = render(plan, by_id, work, output, settings, log=print)
            if attempt == rounds:
                break
            print("4/4 Reviewing the cut")
            mids = [st + sc["duration"] / 2 for st, sc in zip(starts, plan["scenes"])]
            picks = mids if len(mids) <= 12 else [mids[round(k * (len(mids) - 1) / 11)] for k in range(12)]
            verdict = director.review(sample_frames(output, picks), plan)
            print(f"    reviewer: {verdict['notes'][:400]}")
            if verdict["approved"]:
                print("    approved")
                break
            plan = _prepare(verdict["plan"], by_id, args)
            plan_path.write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding="utf-8")
            print(summary(plan))

        print(f"\nDone: {output.resolve()}")
        return 0
    except anthropic.APIStatusError as e:
        print(f"Claude API error {e.status_code}: {e.message}", file=sys.stderr)
        return 1
    except anthropic.APIConnectionError:
        print("Could not reach the Claude API. Check your network, or use --offline.", file=sys.stderr)
        return 1
    finally:
        if args.keep_work:
            print(f"    work files kept in {work}")
        else:
            shutil.rmtree(work, ignore_errors=True)


def _prepare(plan: dict, by_id: dict, args) -> dict:
    if args.no_music:
        plan["music_mood"] = "none"
    if args.no_voiceover:
        for s in plan.get("scenes", []):
            s["narration"] = ""
    return sanitize(plan, by_id)


if __name__ == "__main__":
    raise SystemExit(main())
