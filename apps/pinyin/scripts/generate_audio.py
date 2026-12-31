#!/usr/bin/env python3
"""Regenerate the offline pinyin voice clips from audio-config.json.

All clips, readings, voices and ffmpeg filters live in
scripts/audio-config.json. The script only reads that config and renders files.

Setup:
  cd apps/pinyin
  python3 -m venv .venv-tts
  .venv-tts/bin/pip install -r scripts/requirements.txt
  # ffmpeg must be available on PATH

Examples:
  # regenerate every clip configured in audio-config.json
  .venv-tts/bin/python scripts/generate_audio.py

  # try another voice into a temporary directory without touching the repo
  .venv-tts/bin/python scripts/generate_audio.py \\
      --voice zh-CN-XiaoyiNeural --out /tmp/pinyin-audio

  # regenerate with a new voice, update config + manifest filenames, clean old clips
  .venv-tts/bin/python scripts/generate_audio.py \\
      --voice zh-CN-XiaoyiNeural --cache-bust

  # inspect or regenerate selected keys only
  .venv-tts/bin/python scripts/generate_audio.py --list
  .venv-tts/bin/python scripts/generate_audio.py --only final:a,final:o,天鹅

Config format (scripts/audio-config.json):
  {
    "voice": "zh-CN-XiaoxiaoNeural",
    "rate": "-5%",
    "pitch": "+0Hz",
    "manifest": "src/lib/audioManifest.ts",
    "audioDir": "public/audio",
    "trimSilence": "silenceremove=...",
    "clips": [
      {"key": "阿姨", "file": "f8b10657485f.mp3"},
      {"key": "final:a", "file": "...", "text": "阿妹", "rate": "-50%",
       "filter": "atrim=...,atempo=...,afade=...,volume=..."}
    ]
  }

Per-clip fields override top-level defaults:
  key        required; lookup key used by the app / audioManifest.ts
  file       required; output filename (relative to audioDir / --out)
  text       optional; TTS input text (defaults to key)
  voice      optional; Edge TTS voice (defaults to top-level voice)
  rate       optional; Edge TTS rate (defaults to top-level rate)
  pitch      optional; Edge TTS pitch (defaults to top-level pitch)
  filter     optional; ffmpeg audio filter (defaults to trimSilence)

Note: the six single-final clips (final:a/o/e/i/u/ü) are cut from slow
carrier words and stretched with WSOLA. Those trim timestamps are calibrated
for XiaoxiaoNeural at -50%; when changing voices, preview with --out first
and adjust their filter values in audio-config.json if needed.
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

try:
    import edge_tts
except ImportError:  # pragma: no cover - helpful setup error
    print(
        "edge-tts is required. Create a venv and run:\n"
        "  pip install -r scripts/requirements.txt",
        file=sys.stderr,
    )
    raise SystemExit(1)

APP_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CONFIG = Path(__file__).with_name("audio-config.json")
OUTPUT_SAMPLE_RATE = 24000
OUTPUT_BITRATE = "48k"
PIPELINE_VERSION = "2027-01-01-edge-tts-v2"


@dataclass(frozen=True)
class ClipSpec:
    key: str
    file: str
    text: str
    voice: str
    rate: str
    pitch: str
    audio_filter: str


@dataclass
class AudioConfig:
    path: Path
    voice: str
    rate: str
    pitch: str
    manifest: Path
    audio_dir: Path
    clips: list[ClipSpec]
    raw: dict


def resolve_app_path(value: str) -> Path:
    path = Path(value).expanduser()
    return path if path.is_absolute() else (APP_ROOT / path)


def load_config(path: Path, voice_override: str | None, rate_override: str | None, pitch_override: str | None) -> AudioConfig:
    if not path.exists():
        raise SystemExit(f"Config not found: {path}")
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise SystemExit(f"Invalid JSON in {path}: {exc}") from exc
    if not isinstance(raw, dict):
        raise SystemExit(f"Config root must be an object: {path}")

    voice_default = voice_override or raw.get("voice")
    rate_default = rate_override or raw.get("rate")
    pitch_default = pitch_override or raw.get("pitch")
    trim_silence = raw.get("trimSilence")
    if not isinstance(voice_default, str) or not voice_default:
        raise SystemExit("Config is missing a voice")
    if not isinstance(rate_default, str) or not rate_default:
        raise SystemExit("Config is missing a rate")
    if not isinstance(pitch_default, str) or not pitch_default:
        raise SystemExit("Config is missing a pitch")
    if not isinstance(trim_silence, str) or not trim_silence:
        raise SystemExit("Config is missing trimSilence")
    manifest_raw = raw.get("manifest")
    audio_dir_raw = raw.get("audioDir")
    if not isinstance(manifest_raw, str) or not manifest_raw:
        raise SystemExit("Config is missing manifest path")
    if not isinstance(audio_dir_raw, str) or not audio_dir_raw:
        raise SystemExit("Config is missing audioDir path")

    clips_raw = raw.get("clips")
    if not isinstance(clips_raw, list) or not clips_raw:
        raise SystemExit("Config needs a non-empty clips array")

    clips: list[ClipSpec] = []
    seen_keys: set[str] = set()
    seen_files: set[str] = set()
    for index, item in enumerate(clips_raw):
        if not isinstance(item, dict):
            raise SystemExit(f"clips[{index}] must be an object")
        key = item.get("key")
        file_name = item.get("file")
        if not isinstance(key, str) or not key:
            raise SystemExit(f"clips[{index}] is missing key")
        if not isinstance(file_name, str) or not file_name.endswith(".mp3"):
            raise SystemExit(f"clips[{index}] ({key}) needs an .mp3 file")
        if "/" in file_name or "\\" in file_name or file_name in {".", ".."}:
            raise SystemExit(f"clips[{index}] ({key}) file must be a plain filename")
        if key in seen_keys:
            raise SystemExit(f"Duplicate key in config: {key}")
        if file_name in seen_files:
            raise SystemExit(f"Duplicate file in config: {file_name}")
        seen_keys.add(key)
        seen_files.add(file_name)

        text = item.get("text", key)
        voice = item.get("voice", voice_default)
        rate = item.get("rate", rate_default)
        pitch = item.get("pitch", pitch_default)
        audio_filter = item.get("filter", trim_silence)
        for field_name, value in (("text", text), ("voice", voice), ("rate", rate), ("pitch", pitch), ("filter", audio_filter)):
            if not isinstance(value, str) or not value:
                raise SystemExit(f"clips[{index}] ({key}) has invalid {field_name}")
        clips.append(
            ClipSpec(
                key=key,
                file=file_name,
                text=text,
                voice=voice,
                rate=rate,
                pitch=pitch,
                audio_filter=audio_filter,
            )
        )

    return AudioConfig(
        path=path,
        voice=voice_default,
        rate=rate_default,
        pitch=pitch_default,
        manifest=resolve_app_path(manifest_raw),
        audio_dir=resolve_app_path(audio_dir_raw),
        clips=clips,
        raw=raw,
    )


def write_config(config: AudioConfig, updated_files: dict[str, str]) -> None:
    by_key = {item["key"]: item for item in config.raw["clips"]}
    for key, file_name in updated_files.items():
        by_key[key]["file"] = file_name
    config.path.write_text(json.dumps(config.raw, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_manifest(config: AudioConfig) -> None:
    lines = [
        "// Generated from scripts/audio-config.json. Run scripts/generate_audio.py to update.",
        "export const AUDIO_MANIFEST: Record<string, string> = {",
    ]
    for clip in config.clips:
        key = json.dumps(clip.key, ensure_ascii=False)
        file_name = json.dumps(clip.file, ensure_ascii=False)
        lines.append(f"  {key}: {file_name},")
    lines.append("};")
    config.manifest.parent.mkdir(parents=True, exist_ok=True)
    config.manifest.write_text("\n".join(lines) + "\n", encoding="utf-8")


def cache_bust_filename(clip: ClipSpec) -> str:
    fingerprint = "\0".join(
        [clip.key, clip.voice, clip.rate, clip.pitch, clip.text, clip.audio_filter, PIPELINE_VERSION]
    )
    return f"{hashlib.sha1(fingerprint.encode('utf-8')).hexdigest()[:12]}.mp3"


def run_ffmpeg(raw_path: Path, out_path: Path, audio_filter: str) -> None:
    command = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        str(raw_path),
        "-af",
        audio_filter,
        "-ar",
        str(OUTPUT_SAMPLE_RATE),
        "-ac",
        "1",
        "-c:a",
        "libmp3lame",
        "-b:a",
        OUTPUT_BITRATE,
        str(out_path),
    ]
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode != 0:
        raise RuntimeError(f"ffmpeg failed for {out_path.name}: {result.stderr.strip()}")


async def synthesize(clip: ClipSpec, out_path: Path, semaphore: asyncio.Semaphore) -> None:
    async with semaphore:
        with tempfile.TemporaryDirectory(prefix="pinyin-tts-") as temp_dir:
            raw_path = Path(temp_dir) / "raw.mp3"
            last_error: Exception | None = None
            for attempt in range(3):
                try:
                    communicate = edge_tts.Communicate(
                        clip.text,
                        clip.voice,
                        rate=clip.rate,
                        pitch=clip.pitch,
                    )
                    await communicate.save(str(raw_path))
                    last_error = None
                    break
                except Exception as exc:  # noqa: BLE001 - network retries
                    last_error = exc
                    if attempt < 2:
                        await asyncio.sleep(1.5 * (attempt + 1))
            if last_error is not None:
                raise RuntimeError(f"TTS failed for {clip.key!r}: {last_error}")

            tmp_out = out_path.with_suffix(".tmp.mp3")
            try:
                run_ffmpeg(raw_path, tmp_out, clip.audio_filter)
                os.replace(tmp_out, out_path)
            finally:
                if tmp_out.exists():
                    tmp_out.unlink()


async def generate_clips(
    specs: list[ClipSpec],
    out_dir: Path,
    concurrency: int,
    skip_existing: bool,
) -> dict[str, str]:
    semaphore = asyncio.Semaphore(max(1, concurrency))
    total = len(specs)
    completed = 0
    generated: dict[str, str] = {}

    async def worker(clip: ClipSpec) -> None:
        nonlocal completed
        target = out_dir / clip.file
        if skip_existing and target.exists():
            generated[clip.key] = clip.file
        else:
            await synthesize(clip, target, semaphore)
            generated[clip.key] = clip.file
        completed += 1
        prefix = "skip" if skip_existing else "done"
        print(f"[{completed}/{total}] {prefix} {clip.key} -> {clip.file}", flush=True)

    tasks = [asyncio.create_task(worker(clip)) for clip in specs]
    try:
        await asyncio.gather(*tasks)
    except BaseException:
        for task in tasks:
            task.cancel()
        raise
    return generated


async def main_async(args: argparse.Namespace) -> int:
    config_path = Path(args.config).expanduser().resolve() if args.config else DEFAULT_CONFIG
    config = load_config(config_path, args.voice, args.rate, args.pitch)

    if args.list:
        print("\n".join(clip.key for clip in config.clips))
        return 0

    selected = config.clips
    if args.only:
        wanted = [item.strip() for item in args.only.split(",") if item.strip()]
        by_key = {clip.key: clip for clip in config.clips}
        missing = [key for key in wanted if key not in by_key]
        if missing:
            print(f"Unknown config key(s): {', '.join(missing)}", file=sys.stderr)
            return 1
        selected = [by_key[key] for key in wanted]

    preview_dir = Path(args.out).expanduser().resolve() if args.out else None
    if preview_dir:
        out_dir = preview_dir
        cache_bust = False
    else:
        out_dir = config.audio_dir
        cache_bust = bool(args.cache_bust)

    if cache_bust:
        selected = [
            ClipSpec(
                key=clip.key,
                file=cache_bust_filename(clip),
                text=clip.text,
                voice=clip.voice,
                rate=clip.rate,
                pitch=clip.pitch,
                audio_filter=clip.audio_filter,
            )
            for clip in selected
        ]

    if args.dry_run:
        for clip in selected:
            print(
                f"{clip.key} -> {clip.file} "
                f"(voice={clip.voice}, text={clip.text!r}, rate={clip.rate}, pitch={clip.pitch})"
            )
        return 0

    if shutil.which("ffmpeg") is None:
        print("ffmpeg is required on PATH", file=sys.stderr)
        return 1

    out_dir.mkdir(parents=True, exist_ok=True)
    await generate_clips(selected, out_dir, args.concurrency, args.skip_existing)

    if preview_dir:
        print(f"Preview clips written to {preview_dir}; manifest/config not modified.")
        return 0

    updated: dict[str, str] = {clip.key: clip.file for clip in selected}
    old_files = {clip.key: clip.file for clip in config.clips if clip.key in updated and clip.file != updated[clip.key]}

    if cache_bust:
        write_config(config, updated)
        new_clips = []
        for clip in config.clips:
            file_name = updated.get(clip.key, clip.file)
            new_clips.append(
                ClipSpec(
                    key=clip.key,
                    file=file_name,
                    text=clip.text,
                    voice=clip.voice,
                    rate=clip.rate,
                    pitch=clip.pitch,
                    audio_filter=clip.audio_filter,
                )
            )
        config.clips = new_clips
        write_manifest(config)

        referenced = {clip.file for clip in config.clips}
        for old_file in old_files.values():
            if old_file not in referenced and old_file != "silence.mp3":
                old_path = config.audio_dir / old_file
                if old_path.exists():
                    old_path.unlink()
        try:
            manifest_label = config.manifest.relative_to(APP_ROOT)
        except ValueError:
            manifest_label = config.manifest
        print(f"Updated {config.path.name}, {manifest_label}; removed {len(old_files)} old clip(s)")
    else:
        write_manifest(config)
        print(
            "Clips overwritten with config filenames. If the voice changed, "
            "hard-refresh the browser or rerun with --cache-bust."
        )

    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Regenerate offline pinyin voice clips from a JSON config (edge-tts + ffmpeg).",
    )
    parser.add_argument(
        "--config",
        default=str(DEFAULT_CONFIG),
        help=f"Path to audio config JSON (default: {DEFAULT_CONFIG})",
    )
    parser.add_argument("--voice", help="Override top-level TTS voice for clips without an explicit voice")
    parser.add_argument("--rate", help="Override top-level TTS rate for clips without an explicit rate")
    parser.add_argument("--pitch", help="Override top-level TTS pitch for clips without an explicit pitch")
    parser.add_argument(
        "--only",
        help="Comma-separated config keys to regenerate, e.g. final:a,final:o,天鹅 (default: all)",
    )
    parser.add_argument(
        "--out",
        help="Write clips to this directory; config and manifest are not modified (for previews)",
    )
    parser.add_argument(
        "--cache-bust",
        action="store_true",
        help="Generate hashed filenames, update audio-config.json and audioManifest.ts, and remove replaced clips",
    )
    parser.add_argument("--concurrency", type=int, default=4, help="Parallel TTS requests (default: 4)")
    parser.add_argument("--skip-existing", action="store_true", help="Skip clips whose output file already exists")
    parser.add_argument("--dry-run", action="store_true", help="Print resolved clip settings without generating")
    parser.add_argument("--list", action="store_true", help="List configured keys and exit")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    try:
        return asyncio.run(main_async(args))
    except KeyboardInterrupt:
        print("Interrupted", file=sys.stderr)
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
