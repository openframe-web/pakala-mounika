"""FFmpeg renderer: turns a plan into a finished MP4 (motion, grading, titles, voice-over, music, mix)."""

from __future__ import annotations

import subprocess
import textwrap
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from .ingest import Asset

ASPECTS = {"16:9": (1920, 1080), "9:16": (1080, 1920), "1:1": (1080, 1080), "4:5": (1080, 1350)}
FPS = 30

GRADE_FILTERS = {
    "natural": "eq=contrast=1.03:saturation=1.05",
    "warm": "colorbalance=rs=.06:gs=.02:bs=-.06:rm=.04:bm=-.04,eq=saturation=1.1:contrast=1.04",
    "cool": "colorbalance=rs=-.05:bs=.07:bm=.04,eq=contrast=1.05",
    "cinematic": "curves=preset=medium_contrast,colorbalance=rs=-.05:bs=.06:rh=.06:bh=-.05,eq=saturation=0.92,vignette=PI/5",
    "vibrant": "eq=saturation=1.35:contrast=1.08",
    "mono": "hue=s=0,eq=contrast=1.15",
    "vintage": "curves=preset=vintage,vignette=PI/4,noise=alls=6:allf=t",
}

XFADE = {  # plan transition -> (xfade name, seconds)
    "cut": ("fade", 1 / FPS), "fade": ("fade", 0.6), "dissolve": ("fade", 0.8), "fadeblack": ("fadeblack", 0.9),
    "slideleft": ("slideleft", 0.5), "slideright": ("slideright", 0.5), "wipeleft": ("wipeleft", 0.6),
    "circleopen": ("circleopen", 0.7), "smoothup": ("smoothup", 0.6),
}

# Chord progressions for the generated score: (seconds per chord, [[freqs], ...])
MOODS = {
    "uplifting": (4, [[261.63, 329.63, 392.0], [246.94, 293.66, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63]]),
    "calm": (8, [[261.63, 329.63, 392.0, 493.88], [174.61, 220.0, 261.63, 329.63]]),
    "dramatic": (6, [[110.0, 130.81, 164.81], [87.31, 110.0, 130.81], [130.81, 164.81, 196.0], [98.0, 123.47, 146.83]]),
    "energetic": (2, [[220.0, 277.18, 329.63], [185.0, 220.0, 277.18], [146.83, 185.0, 220.0], [164.81, 207.65, 246.94]]),
}


@dataclass
class Settings:
    aspect: str = "16:9"
    preview: bool = False
    voice: str = "slt"
    font: str | None = None
    music: Path | None = None

    @property
    def size(self) -> tuple[int, int]:
        w, h = ASPECTS[self.aspect]
        return (w // 2 // 2 * 2, h // 2 // 2 * 2) if self.preview else (w, h)


def run(cmd: list[str], cwd: Path) -> None:
    res = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *cmd], cwd=cwd,
                         capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError("ffmpeg failed:\n" + " ".join(cmd) + "\n" + res.stderr[-3000:])


def esc(value: str) -> str:
    """Escape a value for use inside a filtergraph option."""
    return value.replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'").replace(",", "\\,")


@lru_cache(maxsize=None)
def _fc_match(pattern: str) -> str:
    try:
        return subprocess.run(["fc-match", "-f", "%{file}", pattern], capture_output=True, text=True).stdout.strip()
    except FileNotFoundError:
        return ""


def font_for(text: str, override: str | None, bold: bool = True) -> str:
    if override:
        return override
    weight = ":weight=bold" if bold else ""
    non_ascii = next((c for c in text if ord(c) > 0x24F), None)
    if non_ascii:  # pick a font that covers the script (Telugu, Hindi, CJK, ...)
        found = _fc_match(f":charset={ord(non_ascii):04x}{weight}")
        if found:
            return found
    return _fc_match(f"Inter{weight}") or _fc_match(f"sans-serif{weight}")


def _ease(n: int) -> str:
    return f"(3*pow(on/{n},2)-2*pow(on/{n},3))"


def _motion(motion: str, frames: int, w: int, h: int) -> str:
    p = _ease(max(frames - 1, 1))
    center = "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
    expr = {
        "zoom_in": f"z='1+0.14*{p}':{center}",
        "zoom_out": f"z='1.14-0.14*{p}':{center}",
        "pan_left": f"z='1.12':x='(iw-iw/zoom)*(1-{p})':y='ih/2-(ih/zoom/2)'",
        "pan_right": f"z='1.12':x='(iw-iw/zoom)*{p}':y='ih/2-(ih/zoom/2)'",
        "none": f"z='1':{center}",
    }[motion]
    return f"zoompan={expr}:d={frames}:s={w}x{h}:fps={FPS}"


def _fit(src: str, asset: Asset, w: int, h: int, scale: int, out: str) -> str:
    """Cover-crop when aspect ratios are close, otherwise a blurred-background fill."""
    W, H = w * scale, h * scale
    ratio = (asset.width / asset.height) / (w / h)
    if 0.8 <= ratio <= 1.25:
        return f"[{src}]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1[{out}]"
    return (f"[{src}]split[bga][fga];"
            f"[bga]scale={W // 4}:{H // 4}:force_original_aspect_ratio=increase,crop={W // 4}:{H // 4},"
            f"boxblur=12:3,eq=brightness=-0.12:saturation=0.8,scale={W}:{H}[bgb];"
            f"[fga]scale={int(W * 0.94)}:{int(H * 0.94)}:force_original_aspect_ratio=decrease[fgb];"
            f"[bgb][fgb]overlay=(W-w)/2:(H-h)/2,setsar=1[{out}]")


def _text_filters(scene: dict, idx: int, work: Path, w: int, h: int, accent: str, s: Settings) -> str:
    base = min(w, h)
    portrait = h > w
    dur = scene["duration"]
    fade = f"if(lt(t\\,0.25)\\,0\\,if(lt(t\\,0.8)\\,(t-0.25)/0.55\\,1))*min(1\\,max(0\\,({dur:.2f}-t)/0.35))"
    parts = []
    title_card = scene["kind"] == "title_card"
    if scene["headline"]:
        size = int(base * (0.105 if title_card else 0.085))
        chars = max(8, int(w * 0.86 / (size * 0.56)))
        f = work / f"s{idx:03}_h.txt"
        f.write_text(textwrap.fill(scene["headline"], chars), encoding="utf-8")
        y = "h/2-text_h-h*0.015" if (title_card and scene["caption"]) else "(h-text_h)/2"
        parts.append(f"drawtext=textfile={f.name}:fontfile='{esc(font_for(scene['headline'], s.font))}':"
                     f"fontsize={size}:fontcolor=white:text_align=C:line_spacing={size // 5}:"
                     f"x=(w-text_w)/2:y={y}:shadowcolor=black@0.55:shadowx=0:shadowy={max(2, size // 18)}:"
                     f"alpha='{fade}'")
    if scene["caption"]:
        f = work / f"s{idx:03}_c.txt"
        if title_card:
            size = int(base * 0.045)
            chars = max(12, int(w * 0.8 / (size * 0.52)))
            f.write_text(textwrap.fill(scene["caption"], chars), encoding="utf-8")
            y = "h/2+h*0.035" if scene["headline"] else "(h-text_h)/2"
            parts.append(f"drawtext=textfile={f.name}:fontfile='{esc(font_for(scene['caption'], s.font, False))}':"
                         f"fontsize={size}:fontcolor=white@0.85:text_align=C:line_spacing={size // 4}:"
                         f"x=(w-text_w)/2:y={y}:alpha='{fade}'")
        else:
            size = int(base * 0.045)
            chars = max(12, int(w * 0.82 / (size * 0.52)))
            f.write_text(textwrap.fill(scene["caption"], chars), encoding="utf-8")
            bottom = 0.2 if portrait else 0.09
            parts.append(f"drawtext=textfile={f.name}:fontfile='{esc(font_for(scene['caption'], s.font))}':"
                         f"fontsize={size}:fontcolor=white:text_align=C:line_spacing={size // 4}:"
                         f"box=1:boxcolor={accent}@0.88:boxborderw={int(size * 0.45)}:"
                         f"x=(w-text_w)/2:y=h-text_h-h*{bottom}:alpha='{fade}'")
    return ",".join(parts)


def render_scene(idx: int, scene: dict, asset: Asset | None, plan: dict, work: Path, s: Settings) -> Path:
    w, h = s.size
    dur = scene["duration"]
    frames = int(round(dur * FPS))
    out = work / f"seg_{idx:03}.mp4"
    inputs: list[str] = []
    fc: list[str] = []

    # --- picture ---
    if scene["kind"] == "title_card":
        bg = scene["background"].lstrip("#")
        dark = "".join(f"{int(bg[i:i + 2], 16) * 2 // 5:02x}" for i in (0, 2, 4))
        fc.append(f"gradients=s={w}x{h}:c0=0x{bg}:c1=0x{dark}:speed=0.004:seed={idx}:rate={FPS}:duration={dur:.3f},"
                  f"vignette=PI/4,format=yuv420p[pic]")
    elif asset.kind == "image":
        inputs += ["-i", str(asset.path)]
        scale = 1 if s.preview else 2
        fc.append(_fit("0:v", asset, w, h, scale, "fit"))
        fc.append(f"[fit]{_motion(scene['motion'], frames, w, h)},{GRADE_FILTERS[plan['color_grade']]},format=yuv420p[pic]")
    else:
        inputs += ["-ss", f"{scene['source_start']:.3f}", "-t", f"{dur + 0.5:.3f}", "-i", str(asset.path)]
        fc.append(_fit("0:v", asset, w, h, 1, "fit"))
        fc.append(f"[fit]fps={FPS},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={dur:.3f},"
                  f"trim=duration={dur:.3f},{GRADE_FILTERS[plan['color_grade']]},format=yuv420p[pic]")

    text = _text_filters(scene, idx, work, w, h, plan["accent_color"], s)
    fc.append(f"[pic]{text}[v]" if text else "[pic]null[v]")

    # --- sound: original clip audio and/or voice-over ---
    stereo = "aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo"
    layers = []
    if scene["keep_audio"]:
        fc.append(f"[0:a]{stereo},asetpts=PTS-STARTPTS,volume=0.9[orig]")
        layers.append("[orig]")
    if scene["narration"]:
        f = work / f"s{idx:03}_n.txt"
        f.write_text(scene["narration"], encoding="utf-8")
        fc.append(f"flite=textfile={f.name}:voice={s.voice},{stereo},highpass=f=90,"
                  f"acompressor=threshold=0.1:ratio=3,volume=1.6,adelay=350|350[vo]")
        layers.append("[vo]")
    if not layers:
        fc.append(f"anullsrc=r=48000:cl=stereo,atrim=duration={dur:.3f}[a]")
    else:
        mix = f"{''.join(layers)}amix=inputs={len(layers)}:normalize=0," if len(layers) > 1 else f"{layers[0]}"
        fc.append(f"{mix}{'' if len(layers) > 1 else 'anull,'}apad,atrim=duration={dur:.3f}[a]")

    run([*inputs, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-t", f"{dur:.3f}",
         "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast" if s.preview else "medium", "-crf", "16",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out.name], work)
    return out


def _score(mood: str, total: float, work: Path) -> Path | None:
    if mood not in MOODS:
        return None
    step, chords = MOODS[mood]
    n = len(chords)
    k = f"mod(floor(t/{step}),{n})"
    voices = []
    for v in range(len(chords[0])):
        freq = "0"
        for ci in reversed(range(n)):
            freq = f"if(eq({k},{ci}),{chords[ci][v]},{freq})"
        voices.append(f"sin(2*PI*({freq})*t)+0.3*sin(4*PI*({freq})*t)")
        if v == 0:  # bass an octave below the root
            voices.append(f"0.8*sin(PI*({freq})*t)")
    env = f"pow(sin(PI*mod(t,{step})/{step}),0.6)"
    expr = f"0.05*({'+'.join(voices)})*{env}"
    if mood == "energetic":
        expr += "+0.25*sin(2*PI*55*t)*exp(-14*mod(t,0.5))"
    out = work / "score.wav"
    run(["-f", "lavfi", "-i", f"aevalsrc='{expr}':s=48000:d={total + 1:.2f}",
         "-af", f"lowpass=f=2800,aecho=0.8:0.6:70|140:0.3|0.2,aformat=channel_layouts=stereo,"
                f"afade=t=in:d=2,afade=t=out:st={max(total - 3, 0):.2f}:d=3",
         out.name], work)
    return out


def assemble(segments: list[Path], plan: dict, work: Path, output: Path, s: Settings) -> list[float]:
    """Join segments with transitions, add the score with ducking, master loudness. Returns scene start times."""
    scenes = plan["scenes"]
    inputs: list[str] = []
    for seg in segments:
        inputs += ["-i", seg.name]
    fc = []
    v_prev, a_prev = "[0:v]", "[0:a]"
    cum = scenes[0]["duration"]
    starts = [0.0]
    for i in range(1, len(segments)):
        name, td = XFADE[scenes[i]["transition_in"]]
        td = min(td, scenes[i]["duration"] / 2, scenes[i - 1]["duration"] / 2)
        offset = cum - td
        starts.append(offset)
        fc.append(f"{v_prev}[{i}:v]xfade=transition={name}:duration={td:.3f}:offset={offset:.3f}[v{i}]")
        fc.append(f"{a_prev}[{i}:a]acrossfade=d={td:.3f}:c1=tri:c2=tri[a{i}]")
        v_prev, a_prev = f"[v{i}]", f"[a{i}]"
        cum += scenes[i]["duration"] - td
    total = cum
    fc.append(f"{v_prev}fade=t=in:d=0.4,fade=t=out:st={max(total - 0.8, 0):.3f}:d=0.8,format=yuv420p[vout]")

    music = s.music
    if music is None and plan["music_mood"] != "none":
        music = _score(plan["music_mood"], total, work)
    if music is not None:
        idx = len(segments)
        loop = ["-stream_loop", "-1"] if s.music else []
        inputs += [*loop, "-i", str(Path(music).resolve())]
        fc.append(f"{a_prev}asplit[dry][sc]")
        fc.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=duration={total:.3f},"
                  f"afade=t=out:st={max(total - 2.5, 0):.3f}:d=2.5,volume={0.35 if s.music else 1.0}[mus]")
        fc.append("[mus][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=450[duck]")
        fc.append("[dry][duck]amix=inputs=2:normalize=0[mixed]")
        a_prev = "[mixed]"
    fc.append(f"{a_prev}loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[aout]")

    run([*inputs, "-filter_complex", ";".join(fc), "-map", "[vout]", "-map", "[aout]", "-t", f"{total:.3f}",
         "-c:v", "libx264", "-preset", "veryfast" if s.preview else "slow", "-crf", "26" if s.preview else "18",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
         str(output.resolve())], work)
    return starts


def sample_frames(video: Path, times: list[float]) -> list[tuple[float, bytes]]:
    frames = []
    for t in times:
        res = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1",
                              "-vf", "scale='min(768,iw)':-2", "-f", "image2pipe", "-vcodec", "mjpeg", "-"],
                             capture_output=True)
        if res.stdout:
            frames.append((t, res.stdout))
    return frames


def render(plan: dict, assets: dict[str, Asset], work: Path, output: Path, s: Settings,
           log=print) -> list[float]:
    segs = []
    for i, scene in enumerate(plan["scenes"]):
        log(f"  rendering scene {i + 1}/{len(plan['scenes'])}")
        segs.append(render_scene(i, scene, assets.get(scene["asset_id"]), plan, work, s))
    log("  assembling transitions, music and mastering")
    return assemble(segs, plan, work, output, s)
