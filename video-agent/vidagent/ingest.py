"""Discover and analyse input media: photos, raw video clips and text files."""

from __future__ import annotations

import base64
import io
import json
import shutil
import subprocess
from dataclasses import dataclass, field
from pathlib import Path

from PIL import Image, ImageOps

IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff", ".heic"}
VIDEO_EXT = {".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi", ".mts", ".3gp"}
TEXT_EXT = {".txt", ".md"}


@dataclass
class Asset:
    id: str
    kind: str  # "image" | "video"
    path: Path  # path the renderer should read (normalised copy for images)
    original: Path
    width: int
    height: int
    duration: float = 0.0  # seconds, videos only
    has_audio: bool = False
    previews: list[bytes] = field(default_factory=list)  # small JPEGs for the planner

    def manifest(self) -> dict:
        d = {
            "asset_id": self.id,
            "kind": self.kind,
            "file": self.original.name,
            "width": self.width,
            "height": self.height,
            "orientation": "portrait" if self.height > self.width else "landscape" if self.width > self.height else "square",
        }
        if self.kind == "video":
            d["duration_seconds"] = round(self.duration, 2)
            d["has_audio"] = self.has_audio
        return d


def _ffprobe(path: Path) -> dict:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout
    return json.loads(out)


def _jpeg(img: Image.Image, max_side: int = 768) -> bytes:
    img = img.convert("RGB")
    img.thumbnail((max_side, max_side))
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=80)
    return buf.getvalue()


def _video_frame(path: Path, t: float) -> bytes | None:
    res = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", str(path), "-frames:v", "1",
         "-vf", "scale='min(768,iw)':-2", "-f", "image2pipe", "-vcodec", "mjpeg", "-"],
        capture_output=True,
    )
    return res.stdout or None


def collect(inputs: list[str], work: Path) -> tuple[list[Asset], list[str]]:
    """Return (media assets, text snippets) from files and directories."""
    files: list[Path] = []
    for raw in inputs:
        p = Path(raw).expanduser()
        if p.is_dir():
            files.extend(sorted(f for f in p.rglob("*") if f.is_file()))
        elif p.is_file():
            files.append(p)
        else:
            raise FileNotFoundError(f"Input not found: {raw}")

    norm_dir = work / "normalized"
    norm_dir.mkdir(parents=True, exist_ok=True)
    assets: list[Asset] = []
    texts: list[str] = []
    n_img = n_vid = 0

    for f in files:
        ext = f.suffix.lower()
        if ext in IMAGE_EXT:
            try:
                img = ImageOps.exif_transpose(Image.open(f))
            except Exception as e:  # unreadable / unsupported codec
                print(f"  ! skipping {f.name}: {e}")
                continue
            n_img += 1
            aid = f"img{n_img}"
            out = norm_dir / f"{aid}.png"
            img.convert("RGB").save(out)  # bake EXIF rotation; ffmpeg ignores it for stills
            assets.append(Asset(aid, "image", out, f, img.width, img.height, previews=[_jpeg(img)]))
        elif ext in VIDEO_EXT:
            try:
                info = _ffprobe(f)
            except subprocess.CalledProcessError:
                print(f"  ! skipping {f.name}: ffprobe could not read it")
                continue
            v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
            if not v:
                continue
            w, h = int(v["width"]), int(v["height"])
            rot = _rotation(v)
            if rot in (90, 270):
                w, h = h, w
            dur = float(info["format"].get("duration") or v.get("duration") or 0)
            has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
            n_vid += 1
            aid = f"vid{n_vid}"
            frames = [fr for t in (0.1, 0.5, 0.9) if (fr := _video_frame(f, dur * t))]
            assets.append(Asset(aid, "video", f, f, w, h, dur, has_audio, frames))
        elif ext in TEXT_EXT:
            texts.append(f.read_text(encoding="utf-8", errors="replace").strip())
    return assets, texts


def _rotation(stream: dict) -> int:
    rot = stream.get("tags", {}).get("rotate")
    if rot is None:
        for sd in stream.get("side_data_list", []):
            if "rotation" in sd:
                rot = sd["rotation"]
    try:
        return abs(int(float(rot))) % 360 if rot is not None else 0
    except ValueError:
        return 0


def b64(data: bytes) -> str:
    return base64.standard_b64encode(data).decode()


def require_ffmpeg() -> None:
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            raise SystemExit(f"'{tool}' was not found on PATH. Install FFmpeg first (https://ffmpeg.org).")
