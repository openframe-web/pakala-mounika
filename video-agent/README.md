# AI Video Creator Agent

Turns **photos, raw video clips, text and ideas** into a finished, professional-quality MP4: story-ordered shots,
Ken Burns motion, colour grading, animated titles and captions, transitions, voice-over, a music bed that ducks
under speech, and broadcast-level loudness.

```
media + brief ──► 1. Analyse ──► 2. Direct (Claude) ──► 3. Render (FFmpeg) ──► 4. Review (Claude) ─┐
                  EXIF, probe,    looks at every photo     motion, grade,         watches frames     │
                  keyframes       & clip, writes the edit  text, VO, music, mix   of the render      │
                                  decision list (JSON)                                               │
                                          ▲──────────────── re-cut if not approved ◄──────────────────┘
```

- **Director:** Claude (`claude-opus-5-5`) sees preview frames of every asset and returns a strict JSON edit plan
  (shot order, trims, durations, motion, headlines, captions, narration, transitions, grade, music mood).
- **Reviewer:** after rendering, Claude looks at frames sampled from the actual video and either approves the cut
  or returns an improved plan, which is re-rendered (`--review N` rounds).
- **Renderer:** FFmpeg only, no cloud rendering. Works fully offline with `--offline` (rule-based planner).

## Install

Requires Python 3.10+ and [FFmpeg](https://ffmpeg.org) (with libx264, libfreetype and libflite, as in the
standard Ubuntu/Homebrew builds).

```bash
cd video-agent
pip install -r requirements.txt
export ANTHROPIC_API_KEY=sk-ant-...      # or: ant auth login
```

## Use

```bash
# Photos + clips + an idea  ->  YouTube-style 16:9
python -m vidagent ~/Pictures/trip ~/Videos/raw/*.mp4 \
    --idea "Our family trip to Araku Valley" --style cinematic --duration 45 -o trip.mp4

# Vertical short for Reels / Shorts / TikTok, with your own music
python -m vidagent product/*.jpg demo.mov --idea "Launch teaser for our new app" \
    --aspect 9:16 --duration 20 --style "upbeat social" --cta "Download today" --music track.mp3 -o teaser.mp4

# Text only: an explainer from a script
python -m vidagent script.md --idea "5 tips for better sleep" --aspect 1:1 -o tips.mp4
```

| Option | Meaning |
|---|---|
| `inputs` | photos (jpg/png/webp/heic…), video (mp4/mov/mkv/webm…), `.txt`/`.md` scripts, or folders |
| `--idea`, `--text` | the brief and any script/key messages |
| `--aspect` | `16:9`, `9:16`, `1:1`, `4:5` |
| `--duration` | target length in seconds |
| `--style`, `--audience`, `--cta` | tone, platform, closing call to action |
| `--music FILE` / `--no-music` | your own track (looped, ducked under speech) / silence. Default: generated score |
| `--voice`, `--no-voiceover` | offline voice-over voice (`slt`, `kal`, `awb`, `rms`) or none |
| `--font FILE` | font for all text (otherwise matched per script: Latin, Telugu, Devanagari, …) |
| `--review N` | self-review rounds (default 1; 0 = render once) |
| `--effort` | Claude effort level (default `high`) |
| `--preview` | fast half-resolution render for checking the edit |
| `--plan-only`, `--plan FILE` | write the plan JSON and stop / render an edited plan |
| `--offline` | no API calls; rule-based plan |

Every run saves `<output>.plan.json` next to the video. Edit it by hand (reorder scenes, change text, trims,
transitions) and re-render with `--plan`.

## Notes

- **Cost:** each planning or review call sends small preview JPEGs (≤768 px) of your media to Claude. Use
  `--review 0` or a lower `--effort` to spend less.
- **Voice-over** uses FFmpeg's built-in Flite voices, which work offline but sound robotic. For a natural voice,
  use `--no-voiceover` and keep a clip's recorded speech, or swap the `flite` step in `render.py` for a TTS service.
- **Non-Latin text** needs a font for that script installed (e.g. `fonts-noto` on Linux), or pass `--font`.
- Safety refusals fall back to another model automatically (server-side `fallbacks: "default"`).

## Layout

```
vidagent/
  agent.py     CLI + the analyse → direct → render → review loop
  ingest.py    media discovery, EXIF rotation, ffprobe, preview keyframes
  director.py  Claude director/reviewer (structured JSON outputs, vision)
  plan.py      edit-plan JSON schema + validation/repair
  heuristic.py offline planner
  render.py    FFmpeg: Ken Burns, blur-fill, grading, text, VO, score, transitions, ducking, loudnorm
```
