#!/usr/bin/env python3
"""Sync pinyin unit MP3s and generate teacher-voice TTS clips, then update manifest.

Hybrid model (configured in scripts/audio-config.json):
  - single pinyin / single character clips: copied directly from
    github/mp3-chinese-pinyin-sound/mp3 into public/audio/pinyin/
  - multi-character words and phrases: generated with Edge TTS
    zh-CN-XiaoxiaoNeural into public/audio/teacher/

The manifest maps every text key to an array of files; teacher clips are a
single file (played as one natural sentence), single pinyin clips are copied
unit files.

Setup:
  python3 -m venv .venv-tts
  .venv-tts/bin/pip install -r scripts/requirements.txt
  # ffmpeg required on PATH for teacher TTS clips

Examples:
  # generate everything (existing teacher files are kept unless --force)
  .venv-tts/bin/python scripts/generate_audio.py

  # verify that every configured file exists
  .venv-tts/bin/python scripts/generate_audio.py --verify

  # preview into a temporary directory, manifest untouched
  .venv-tts/bin/python scripts/generate_audio.py --out /tmp/pinyin-audio

  # regenerate one teacher clip or pinyin key
  .venv-tts/bin/python scripts/generate_audio.py --only 阿姨,天鹅 --force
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

APP_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CONFIG = Path(__file__).with_name("audio-config.json")
TEACHER_PIPELINE_VERSION = "2027-01-01-teacher-tts-v1"


@dataclass(frozen=True)
class ClipSpec:
    key: str
    group: str
    subgroup: str | None
    pinyin: tuple[str, ...] | None
    tts_text: str | None


@dataclass(frozen=True)
class TeacherConfig:
    subdir: str
    voice: str
    rate: str
    pitch: str
    sample_rate: int
    bitrate: str
    trim_silence: str


@dataclass
class AudioConfig:
    path: Path
    source_dir: Path
    fallback_dir: Path | None
    manifest: Path
    audio_dir: Path
    pinyin_subdir: str
    teacher: TeacherConfig
    clips: list[ClipSpec]


def resolve_app_path(value: str) -> Path:
    path = Path(value).expanduser()
    return path if path.is_absolute() else (APP_ROOT / path)


def validate_pinyin_name(name: str) -> None:
    if not name or "/" in name or "\\" in name or name in {".", ".."}:
        raise SystemExit(f"Invalid pinyin unit name: {name!r}")


def load_config(path: Path, source_override: str | None) -> AudioConfig:
    if not path.exists():
        raise SystemExit(f"Config not found: {path}")
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise SystemExit(f"Invalid JSON in {path}: {exc}") from exc
    if not isinstance(raw, dict):
        raise SystemExit("Config root must be an object")

    source_dir_raw = source_override or raw.get("sourceDir")
    if not isinstance(source_dir_raw, str) or not source_dir_raw:
        raise SystemExit("Config is missing sourceDir")
    source_dir = (
        Path(source_override).expanduser().resolve()
        if source_override
        else resolve_app_path(source_dir_raw)
    )
    if not source_dir.is_dir():
        raise SystemExit(f"sourceDir not found: {source_dir}")

    fallback_raw = raw.get("fallbackDir")
    fallback_dir = resolve_app_path(fallback_raw) if isinstance(fallback_raw, str) and fallback_raw else None

    manifest_raw = raw.get("manifest")
    audio_dir_raw = raw.get("audioDir")
    pinyin_subdir = raw.get("pinyinSubdir", "pinyin")
    if not isinstance(manifest_raw, str) or not manifest_raw:
        raise SystemExit("Config is missing manifest path")
    if not isinstance(audio_dir_raw, str) or not audio_dir_raw:
        raise SystemExit("Config is missing audioDir path")
    if not isinstance(pinyin_subdir, str) or not pinyin_subdir or "/" in pinyin_subdir:
        raise SystemExit("Config pinyinSubdir must be a single directory name")

    teacher_raw = raw.get("teacher")
    if not isinstance(teacher_raw, dict):
        raise SystemExit("Config is missing teacher object")
    trim_silence = teacher_raw.get("trimSilence")
    teacher = TeacherConfig(
        subdir=str(teacher_raw.get("subdir") or "teacher"),
        voice=str(teacher_raw.get("voice") or "zh-CN-XiaoxiaoNeural"),
        rate=str(teacher_raw.get("rate") or "-5%"),
        pitch=str(teacher_raw.get("pitch") or "+0Hz"),
        sample_rate=int(teacher_raw.get("sampleRate") or 24000),
        bitrate=str(teacher_raw.get("bitrate") or "48k"),
        trim_silence=str(trim_silence or ""),
    )
    if not teacher.trim_silence:
        raise SystemExit("Config teacher.trimSilence is required")
    if "/" in teacher.subdir or not teacher.subdir:
        raise SystemExit("Config teacher.subdir must be a single directory name")

    clips_raw = raw.get("clips")
    if not isinstance(clips_raw, list) or not clips_raw:
        raise SystemExit("Config needs a non-empty clips array")

    clips: list[ClipSpec] = []
    seen_keys: set[str] = set()
    for index, item in enumerate(clips_raw):
        if not isinstance(item, dict):
            raise SystemExit(f"clips[{index}] must be an object")
        key = item.get("key")
        pinyin = item.get("pinyin")
        tts = item.get("tts")
        group = item.get("group", "text")
        subgroup = item.get("subgroup")
        if not isinstance(key, str) or not key:
            raise SystemExit(f"clips[{index}] is missing key")
        if key in seen_keys:
            raise SystemExit(f"Duplicate key in config: {key}")
        if group not in {"pinyin", "text"}:
            raise SystemExit(f"clips[{index}] ({key}) group must be pinyin or text")
        if subgroup is not None and not isinstance(subgroup, str):
            raise SystemExit(f"clips[{index}] ({key}) subgroup must be a string")
        has_pinyin = pinyin is not None
        has_tts = tts is not None
        if has_pinyin == has_tts:
            raise SystemExit(f"clips[{index}] ({key}) needs exactly one of pinyin or tts")
        if has_pinyin:
            if not isinstance(pinyin, list) or not pinyin or not all(isinstance(s, str) for s in pinyin):
                raise SystemExit(f"clips[{index}] ({key}) pinyin must be a non-empty string array")
            for name in pinyin:
                validate_pinyin_name(name)
            clips.append(ClipSpec(key=key, group=group, subgroup=subgroup, pinyin=tuple(pinyin), tts_text=None))
        else:
            if not isinstance(tts, str) or not tts:
                raise SystemExit(f"clips[{index}] ({key}) tts must be a non-empty string")
            clips.append(ClipSpec(key=key, group=group, subgroup=subgroup, pinyin=None, tts_text=tts))
        seen_keys.add(key)

    return AudioConfig(
        path=path,
        source_dir=source_dir,
        fallback_dir=fallback_dir,
        manifest=resolve_app_path(manifest_raw),
        audio_dir=resolve_app_path(audio_dir_raw),
        pinyin_subdir=pinyin_subdir,
        teacher=teacher,
        clips=clips,
    )


def teacher_filename(clip: ClipSpec, teacher: TeacherConfig) -> str:
    fingerprint = "\0".join(
        [
            "teacher",
            clip.key,
            clip.tts_text or "",
            teacher.voice,
            teacher.rate,
            teacher.pitch,
            teacher.trim_silence,
            str(teacher.sample_rate),
            teacher.bitrate,
            TEACHER_PIPELINE_VERSION,
        ]
    )
    return f"{hashlib.sha1(fingerprint.encode('utf-8')).hexdigest()[:12]}.mp3"


def clip_files(clip: ClipSpec, config: AudioConfig) -> list[str]:
    if clip.pinyin is not None:
        return [f"{config.pinyin_subdir}/{name}.mp3" for name in clip.pinyin]
    return [f"{config.teacher.subdir}/{teacher_filename(clip, config.teacher)}"]


def manifest_entries(clips: list[ClipSpec], config: AudioConfig) -> list[str]:
    lines: list[str] = []
    for clip in clips:
        key = json.dumps(clip.key, ensure_ascii=False)
        files = [json.dumps(f, ensure_ascii=False) for f in clip_files(clip, config)]
        lines.append(f"  {key}: [{', '.join(files)}],")
    return lines


def write_manifest(config: AudioConfig) -> None:
    pinyin_clips = [clip for clip in config.clips if clip.group == "pinyin"]
    text_clips = [clip for clip in config.clips if clip.group == "text"]
    lines = [
        "// Generated from scripts/audio-config.json. Run scripts/generate_audio.py to update.",
        "",
        "// 声母、韵母、整体认读音节及带调韵母的拼音发音",
        "export const PINYIN_AUDIO: Record<string, string[]> = {",
    ]
    last_subgroup: str | None = None
    for clip in pinyin_clips:
        if clip.subgroup and clip.subgroup != last_subgroup:
            lines.append(f"  // {clip.subgroup}")
            last_subgroup = clip.subgroup
        lines.extend(manifest_entries([clip], config))
    lines.extend(["};", "", "// 文字、词语和提示语的发音", "export const TEXT_AUDIO: Record<string, string[]> = {"])
    lines.extend(manifest_entries(text_clips, config))
    lines.extend(
        [
            "};",
            "",
            "export const AUDIO_MANIFEST: Record<string, string[]> = {",
            "  ...PINYIN_AUDIO,",
            "  ...TEXT_AUDIO,",
            "};",
        ]
    )
    config.manifest.parent.mkdir(parents=True, exist_ok=True)
    config.manifest.write_text("\n".join(lines) + "\n", encoding="utf-8")


def pinyin_source(config: AudioConfig, name: str) -> Path:
    candidates = [config.source_dir / f"{name}.mp3"]
    if config.fallback_dir is not None:
        candidates.append(config.fallback_dir / f"{name}.mp3")
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    raise SystemExit(f"Pinyin audio not found: {name}.mp3 (searched {config.source_dir})")


def trim_and_encode(raw_path: Path, out_path: Path, teacher: TeacherConfig) -> None:
    tmp_out = out_path.with_suffix(".tmp.mp3")
    try:
        result = subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(raw_path),
                "-af",
                teacher.trim_silence,
                "-ar",
                str(teacher.sample_rate),
                "-ac",
                "1",
                "-c:a",
                "libmp3lame",
                "-b:a",
                teacher.bitrate,
                str(tmp_out),
            ],
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            raise RuntimeError(f"ffmpeg failed for {out_path.name}: {result.stderr.strip()}")
        os.replace(tmp_out, out_path)
    finally:
        if tmp_out.exists():
            tmp_out.unlink()


async def generate_teacher_clips(
    clips: list[ClipSpec],
    config: AudioConfig,
    teacher_dir: Path,
    force: bool,
    concurrency: int,
) -> None:
    pending: list[ClipSpec] = []
    for clip in clips:
        target = teacher_dir / teacher_filename(clip, config.teacher)
        if target.exists() and not force:
            print(f"skip {clip.key} -> {config.teacher.subdir}/{target.name}")
        else:
            pending.append(clip)

    if not pending:
        return

    try:
        import edge_tts
    except ImportError:
        print(
            "edge-tts is required for teacher clips. Install:\n"
            "  pip install -r scripts/requirements.txt",
            file=sys.stderr,
        )
        raise SystemExit(1)
    if shutil.which("ffmpeg") is None:
        print("ffmpeg is required on PATH for teacher clips", file=sys.stderr)
        raise SystemExit(1)

    semaphore = asyncio.Semaphore(max(1, concurrency))
    total = len(pending)
    completed = 0

    async def worker(clip: ClipSpec) -> None:
        nonlocal completed
        async with semaphore:
            with tempfile.TemporaryDirectory(prefix="pinyin-tts-") as temp_dir:
                raw_path = Path(temp_dir) / "raw.mp3"
                last_error: Exception | None = None
                for attempt in range(3):
                    try:
                        communicate = edge_tts.Communicate(
                            clip.tts_text or clip.key,
                            config.teacher.voice,
                            rate=config.teacher.rate,
                            pitch=config.teacher.pitch,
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
                target = teacher_dir / teacher_filename(clip, config.teacher)
                trim_and_encode(raw_path, target, config.teacher)
            completed += 1
            print(f"[{completed}/{total}] teacher {clip.key} -> {config.teacher.subdir}/{target.name}", flush=True)

    await asyncio.gather(*(worker(clip) for clip in pending))


def prune_unreferenced(config: AudioConfig) -> int:
    referenced_by_dir: dict[str, set[str]] = {}
    for clip in config.clips:
        for rel in clip_files(clip, config):
            directory, _, filename = rel.partition("/")
            referenced_by_dir.setdefault(directory, set()).add(filename)
    removed = 0
    for subdir in (config.pinyin_subdir, config.teacher.subdir):
        directory = config.audio_dir / subdir
        if not directory.is_dir():
            continue
        keep = referenced_by_dir.get(subdir, set())
        for path in directory.glob("*.mp3"):
            if path.name not in keep:
                path.unlink()
                removed += 1
    return removed


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Copy single pinyin units and generate teacher-voice multi-character clips from JSON config.",
    )
    parser.add_argument(
        "--config",
        default=str(DEFAULT_CONFIG),
        help=f"Path to audio config JSON (default: {DEFAULT_CONFIG})",
    )
    parser.add_argument("--source", help="Override sourceDir from config")
    parser.add_argument(
        "--only",
        help="Comma-separated config keys to process, e.g. 阿姨,天鹅,final:a",
    )
    parser.add_argument(
        "--out",
        help="Write files under this directory instead of audioDir; manifest is not modified",
    )
    parser.add_argument("--force", action="store_true", help="Regenerate teacher clips even if they exist")
    parser.add_argument("--concurrency", type=int, default=4, help="Parallel teacher TTS requests (default: 4)")
    parser.add_argument("--verify", action="store_true", help="Only verify that every configured file exists")
    parser.add_argument("--dry-run", action="store_true", help="Print resolved files without generating/copying")
    parser.add_argument("--list", action="store_true", help="List configured keys and exit")
    args = parser.parse_args()

    config_path = Path(args.config).expanduser().resolve() if args.config else DEFAULT_CONFIG
    config = load_config(config_path, args.source)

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

    target_root = Path(args.out).expanduser().resolve() if args.out else config.audio_dir
    pinyin_clips = [clip for clip in selected if clip.pinyin is not None]
    teacher_clips = [clip for clip in selected if clip.tts_text is not None]

    unique_pinyin = sorted({name for clip in pinyin_clips for name in (clip.pinyin or ())})
    pinyin_sources = {name: pinyin_source(config, name) for name in unique_pinyin}

    if args.dry_run:
        for clip in selected:
            print(f"{clip.key}: {' + '.join(clip_files(clip, config))}")
        for name, source in pinyin_sources.items():
            print(f"  {config.pinyin_subdir}/{name}.mp3 <- {source}")
        return 0

    if args.verify:
        missing_files: list[str] = []
        for clip in selected:
            for rel in clip_files(clip, config):
                if not (target_root / rel).is_file():
                    missing_files.append(rel)
        if missing_files:
            print("Missing audio files:", file=sys.stderr)
            for rel in missing_files:
                print(f"  {rel}", file=sys.stderr)
            return 1
        print(
            f"Verified {len(selected)} clips "
            f"({len(pinyin_clips)} pinyin, {len(teacher_clips)} teacher)."
        )
        return 0

    pinyin_dir = target_root / config.pinyin_subdir
    teacher_dir = target_root / config.teacher.subdir
    if pinyin_clips:
        pinyin_dir.mkdir(parents=True, exist_ok=True)
        for index, name in enumerate(unique_pinyin, start=1):
            target = pinyin_dir / f"{name}.mp3"
            shutil.copyfile(pinyin_sources[name], target)
            print(f"[{index}/{len(unique_pinyin)}] {config.pinyin_subdir}/{name}.mp3 <- {pinyin_sources[name]}")

    if teacher_clips:
        teacher_dir.mkdir(parents=True, exist_ok=True)
        asyncio.run(generate_teacher_clips(teacher_clips, config, teacher_dir, args.force, args.concurrency))

    if args.out:
        print(f"Wrote {len(selected)} clip(s) to {target_root}; manifest not modified.")
        return 0

    write_manifest(config)
    removed = prune_unreferenced(config) if not args.only else 0
    manifest_label = (
        config.manifest.relative_to(APP_ROOT)
        if config.manifest.is_relative_to(APP_ROOT)
        else config.manifest
    )
    print(f"Updated {manifest_label} ({len(config.clips)} clips); removed {removed} unreferenced file(s).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
