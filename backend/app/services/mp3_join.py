"""
Join MP3 files that share one format (here: ElevenLabs lines of one sankalp) into one file.

Plain Python, no ffmpeg, so it runs the same on the live server. Each file's tags are
dropped, and so is its "Xing"/"Info" frame: that frame gives the length of its own file
only, and a player that read it from the joined file would stop after the first line.
"""
import os
from pathlib import Path
from typing import Iterable, List, Optional

_BITRATES_KBPS = {
    1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],  # MPEG-1 Layer III
    2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],  # MPEG-2 / 2.5 Layer III
}
_SAMPLE_RATES = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}


def _frame_length(header: bytes) -> Optional[int]:
    """Bytes in the Layer III frame that starts with this 4-byte header, or None if it is not one."""
    if len(header) < 4 or header[0] != 0xFF or (header[1] & 0xE0) != 0xE0:
        return None
    version = (header[1] >> 3) & 0x03  # 3 = MPEG-1, 2 = MPEG-2, 0 = MPEG-2.5
    layer = (header[1] >> 1) & 0x03  # 1 = Layer III
    bitrate_index = header[2] >> 4
    rate_index = (header[2] >> 2) & 0x03
    if version == 1 or layer != 1 or bitrate_index in (0, 15) or rate_index == 3:
        return None
    padding = (header[2] >> 1) & 0x01
    kbps = _BITRATES_KBPS[1 if version == 3 else 2][bitrate_index]
    rate = _SAMPLE_RATES[version][rate_index]
    per_frame = 144 if version == 3 else 72
    return per_frame * kbps * 1000 // rate + padding


def _frame_seconds(header: bytes) -> float:
    """How long one Layer III frame plays (call only on a header _frame_length accepts)."""
    version = (header[1] >> 3) & 0x03
    rate = _SAMPLE_RATES[version][(header[2] >> 2) & 0x03]
    return (1152 if version == 3 else 576) / rate


def _seconds(frames: bytes) -> float:
    """How long these MP3 frames play."""
    pos, total = 0, 0.0
    while pos + 4 <= len(frames):
        length = _frame_length(frames[pos:pos + 4])
        if not length:
            break
        total += _frame_seconds(frames[pos:pos + 4])
        pos += length
    return total


def _audio_frames(data: bytes) -> bytes:
    """The MP3 frames of one file, without ID3 tags and without a leading Xing/Info frame."""
    start = 0
    if data[:3] == b"ID3" and len(data) >= 10:
        size = (data[6] << 21) | (data[7] << 14) | (data[8] << 7) | data[9]
        start = 10 + size + (10 if data[5] & 0x10 else 0)  # footer flag
    end = len(data) - 128 if data[-128:-125] == b"TAG" else len(data)

    # The first real frame: a header whose next frame also starts where it should
    pos = start
    while pos < end - 4:
        length = _frame_length(data[pos:pos + 4])
        if length and (pos + length >= end or _frame_length(data[pos + length:pos + length + 4])):
            break
        pos += 1
    else:
        return b""

    # The Xing/Info tag sits right after the header and side information
    mpeg1 = (data[pos + 1] >> 3) & 0x03 == 3
    mono = data[pos + 3] >> 6 == 3
    tag_at = pos + 4 + ((17 if mono else 32) if mpeg1 else (9 if mono else 17))
    if data[tag_at:tag_at + 4] in (b"Xing", b"Info"):
        pos += _frame_length(data[pos:pos + 4]) or 0
    return data[pos:end]


def join_mp3(parts: Iterable[Path], out_path: Path) -> List[float]:
    """Write the parts one after another into out_path (through a side file, so a half-written
    file is never taken for a finished one). Returns when each part starts, in seconds."""
    out_path = Path(out_path)
    part_path = out_path.with_name(f"{out_path.name}.{os.urandom(4).hex()}.part")
    starts: List[float] = []
    at = 0.0
    with open(part_path, "wb") as out:
        for part in parts:
            frames = _audio_frames(Path(part).read_bytes())
            starts.append(round(at, 3))
            at += _seconds(frames)
            out.write(frames)
    part_path.replace(out_path)
    return starts
