"""Measuring a video: shots, keyframes, contact sheets, motion per frame, colour, sound hits, loudness, OCR, words.

Every function returns plain data (lists and dicts) so it can be written to JSON and compared later.
"""

import array
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

from .common import die, ffmpeg, fold, media_info, need, run, settings, warn

# ----------------------------------------------------------------------------------------------- shots

def hard_cuts(video, threshold=0.3):
    """Times where ffmpeg's scene score passes the threshold (a straight cut)."""
    need("ffmpeg")
    res = run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-an",
               "-vf", f"scale=640:-2,select='gt(scene,{threshold})',showinfo", "-f", "null", "-"])
    return [round(float(t), 3) for t in re.findall(r"pts_time:([\d.]+)", res.stderr.decode(errors="replace"))]


def gray_frames(video, fps, w, h, start=None, dur=None):
    """Raw grey frames (bytes each) at a fixed rate and size."""
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error"]
    if start is not None:
        cmd += ["-ss", f"{start:.4f}"]
    cmd += ["-i", str(video)]
    if dur is not None:
        cmd += ["-t", f"{dur:.4f}"]
    cmd += ["-an", "-vf", f"fps={fps},scale={w}:{h}:flags=area,format=gray", "-f", "rawvideo", "-"]
    raw = run(cmd).stdout
    n = w * h
    return [raw[i * n:(i + 1) * n] for i in range(len(raw) // n)]


def soft_changes(video, threshold=18.0):
    """Changes spread over several frames (dissolves, zoom blurs, flashes, slides) that the scene score misses.
    Each frame (8 a second, 32x18 grey) is compared with the one half a second before; a local peak above the
    threshold (0-255 mean difference) is a change, timed at the middle of the transition."""
    fps, gap = 8, 4
    frames = gray_frames(video, fps, 32, 18)
    diff = [0.0] * len(frames)
    for i in range(gap, len(frames)):
        a, b = frames[i], frames[i - gap]
        diff[i] = sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    times = []
    for i in range(gap, len(frames)):
        window = diff[max(0, i - gap):i + gap + 1]
        if diff[i] >= threshold and diff[i] == max(window):
            t = round((i - gap / 2) / fps, 3)
            if not times or t - times[-1] > 0.6:
                times.append(t)
    return times


def shots(video, threshold=0.3, soft=True):
    info = media_info(video)
    hard = hard_cuts(video, threshold)
    changes = [(t, "hard") for t in hard]
    if soft:
        for t in soft_changes(video):
            if all(abs(t - h) > 0.5 for h in hard):
                changes.append((t, "soft"))
    changes.sort()
    bounds = [(0.0, "start")] + [c for c in changes if 0.2 < c[0] < info["duration"] - 0.1]
    out = []
    for i, (t, kind) in enumerate(bounds):
        end = bounds[i + 1][0] if i + 1 < len(bounds) else info["duration"]
        if end - t < 0.08:
            continue
        out.append({"n": len(out) + 1, "start": round(t, 3), "end": round(end, 3), "length": round(end - t, 3),
                    "cutIn": kind})
    return out


def without_flicker(shot_list, shortest=0.13):
    """The shots as a viewer counts them: flash and flicker frames (3 frames or fewer) belong to a transition, so
    each run of them is added to the shot that follows."""
    out, start = [], None
    for s in shot_list:
        start = s["start"] if start is None else start
        if s["length"] > shortest:
            out.append({"start": start, "end": s["end"], "length": round(s["end"] - start, 3)})
            start = None
    if out and start is not None:
        out[-1]["end"] = shot_list[-1]["end"]
        out[-1]["length"] = round(out[-1]["end"] - out[-1]["start"], 3)
    return out


def pace(shot_list, duration):
    flicker = len(shot_list)
    shot_list = without_flicker(shot_list) or shot_list
    flicker -= len(shot_list)
    lengths = sorted(s["length"] for s in shot_list) or [0]
    mid = lengths[len(lengths) // 2]
    return {
        "shots": len(shot_list),
        "flickerFrames": flicker,
        "shotsPerMinute": round(len(shot_list) / max(duration, 0.001) * 60, 1),
        "medianShot": round(mid, 2),
        "under1s": sum(1 for x in lengths if x < 1),
        "over6s": sum(1 for x in lengths if x > 6),
    }


def is_plain(palette):
    """A plain card (one flat colour, maybe with a few words on it) rather than a picture."""
    return bool(palette) and palette[0]["share"] >= 0.9


def sound_on_cuts(shot_list, hit_list, fps, frames=2):
    """Which cuts carry a sound. Copying an edit means copying its silent cuts too, so list both."""
    near = frames / (fps or 30) + 0.011            # hits are read every 10 ms
    on, silent = [], []
    for s in shot_list[1:]:
        (on if any(abs(h["t"] - s["start"]) <= near for h in hit_list) else silent).append(s["start"])
    return {"withSound": on, "silent": silent, "withinFrames": frames,
            "note": "a sound here may be a spoken word starting on the cut: check it against words.json"}


def flashes(video, size=(16, 16)):
    """Fast light/dark flashing that can harm people with photosensitive epilepsy (the WCAG 2.3.1 general limit: more
    than three flashes in any second). A flash is a pair of opposite brightness changes of 10% or more, where the
    darker side is below 80%, over at least a quarter of the picture. A screen, not a medical test."""
    fps = media_info(video)["fps"] or 30
    w, h = size
    lin = [(v / 255 / 12.92 if v <= 10 else ((v / 255 + 0.055) / 1.055) ** 2.4) for v in range(256)]
    frames = gray_frames(video, fps, w, h)
    if not frames:
        return {"worstPerSecond": 0, "at": None, "pass": True}
    n = w * h
    low = [lin[v] for v in frames[0]]
    high = low[:]
    way = [0] * n
    turns = [[] for _ in range(n)]                 # per cell: the times its brightness turned the other way
    for i, f in enumerate(frames[1:], 1):
        for c in range(n):
            v = lin[f[c]]
            if way[c] >= 0:
                high[c] = max(high[c], v)
            if way[c] <= 0:
                low[c] = min(low[c], v)
            if way[c] >= 0 and high[c] - v >= 0.1 and v < 0.8:
                turns[c].append(i); way[c] = -1; low[c] = v
            elif way[c] <= 0 and v - low[c] >= 0.1 and low[c] < 0.8:
                turns[c].append(i); way[c] = 1; high[c] = v
    worst, at = 0, None
    span = int(round(fps))
    for i in range(0, len(frames), max(1, span // 12)):
        counts = sorted((sum(1 for t in ts if i <= t < i + span) for ts in turns), reverse=True)
        k = counts[n // 4 - 1] // 2                # what at least a quarter of the picture does
        if k > worst:
            worst, at = k, round(i / fps, 2)
    return {"worstPerSecond": worst, "at": at, "pass": worst <= 3}


def missing_words(expected, got):
    """Words of the script that the finished video no longer says, in order: [{word, after}]. Speech-to-text also
    mishears, so each one is a place to listen, not proof of a bad cut."""
    from difflib import SequenceMatcher
    a = [w for w in expected if fold(w)]
    b = [w for w in got if fold(w)]
    out = []
    for op, i1, i2, j1, j2 in SequenceMatcher(None, [fold(w) for w in a], [fold(w) for w in b], autojunk=False).get_opcodes():
        if op in ("delete", "replace"):
            out.append({"words": " ".join(a[i1:i2]), "heard": " ".join(b[j1:j2]), "after": " ".join(a[max(0, i1 - 3):i1])})
    return out


def keyframes(video, shot_list, out_dir, height=360):
    """One jpg per shot, taken 40% into the shot (past any transition)."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    for s in shot_list:
        t = s["start"] + s["length"] * 0.4
        path = out_dir / f"{s['n']:04d}.jpg"
        ffmpeg("-ss", f"{t:.3f}", "-i", video, "-frames:v", "1", "-vf", f"scale=-2:{height}", "-q:v", "4", path)
        s["keyframe"] = path.name
    return shot_list


def has_filter(name):
    res = subprocess.run(["ffmpeg", "-hide_banner", "-filters"], capture_output=True)
    return f" {name} " in res.stdout.decode(errors="replace")


def contact_sheets(frame_dir, out_dir, count, cols=6, rows=5, start_number=1, label="shot"):
    """Grids of numbered frames. Returns [{sheet, first, last}]. Sheet k holds frames first..last."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    portrait = False
    try:
        first_img = Path(frame_dir) / f"{start_number:04d}.jpg"
        res = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0",
                              str(first_img)], capture_output=True)
        w, h = [int(v) for v in res.stdout.decode().strip().split(",")[:2]]
        portrait = h > w
    except (ValueError, OSError):
        pass
    cw, ch = (216, 384) if portrait else (320, 180)          # cells follow the video's shape (9:16 stays tall)
    if portrait and (cols * rows) % 3 == 0:
        cols, rows = (cols * rows) // 3, 3
    per = cols * rows
    sheets = []
    labelled = has_filter("drawtext")
    k = 0
    for first in range(start_number, start_number + count, per):
        k += 1
        last = min(first + per - 1, start_number + count - 1)
        vf = f"scale={cw}:{ch}:force_original_aspect_ratio=decrease,pad={cw}:{ch}:(ow-iw)/2:(oh-ih)/2:color=black"
        if labelled:
            vf += (",drawtext=text='%{eif\\:n+" + str(first) + "\\:d}':x=6:y=6:fontsize=22:fontcolor=yellow"
                   ":box=1:boxcolor=black@0.7")
        vf += f",tile={cols}x{rows}:padding=4:color=white"
        path = out_dir / f"sheet-{k:02d}.jpg"
        ffmpeg("-start_number", str(first), "-i", Path(frame_dir) / "%04d.jpg", "-vf", vf, "-frames:v", "1", "-q:v", "3", path)
        sheets.append({"sheet": path.name, "first": first, "last": last, "labelled": labelled,
                       "read": f"left to right, top to bottom: {label} {first} to {last}"})
    return sheets


# ----------------------------------------------------------------------------------------------- motion

def motion(video, start, end, fps=None, box=None, width=192, threshold=12):
    """Per-frame movement between start and end.

    For every frame: how much changed since the previous frame (0-255 mean), and the box (x, y, w, h in the
    video's own pixels) around the pixels that changed. From that: when movement starts, when it settles,
    and the frame of the biggest change. Used to time an animation to the frame and find where it happens."""
    info = media_info(video)
    fps = fps or info["fps"] or 30
    W, H = info["width"], info["height"]
    w = width
    h = max(2, int(round(H * w / W / 2)) * 2)
    sx, sy = W / w, H / h
    frames = gray_frames(video, fps, w, h, start=start, dur=end - start)
    rows = []
    bx0 = by0 = 0
    bx1, by1 = w, h
    if box:
        x, y, bw, bh = box
        bx0, by0 = int(x / sx), int(y / sy)
        bx1, by1 = int(math.ceil((x + bw) / sx)), int(math.ceil((y + bh) / sy))
    for i in range(1, len(frames)):
        a, b = frames[i - 1], frames[i]
        total = 0
        count = 0
        x0, y0, x1, y1 = w, h, -1, -1
        for yy in range(by0, by1):
            base = yy * w
            for xx in range(bx0, bx1):
                d = a[base + xx] - b[base + xx]
                if d < 0:
                    d = -d
                total += d
                if d > threshold:
                    count += 1
                    if xx < x0: x0 = xx
                    if xx > x1: x1 = xx
                    if yy < y0: y0 = yy
                    if yy > y1: y1 = yy
        area = max(1, (bx1 - bx0) * (by1 - by0))
        row = {"frame": i, "t": round(start + i / fps, 4), "change": round(total / area, 2),
               "moving": round(count / area, 4)}
        if x1 >= 0:
            row["box"] = [int(x0 * sx), int(y0 * sy), int((x1 - x0 + 1) * sx), int((y1 - y0 + 1) * sy)]
        rows.append(row)
    active = [r for r in rows if r["moving"] > 0.002]
    summary = {"fps": fps, "frames": len(rows), "from": start, "to": end}
    if active:
        summary["startsAt"] = active[0]["t"]
        summary["startsFrame"] = active[0]["frame"]
        summary["settlesAt"] = active[-1]["t"]
        summary["settlesFrame"] = active[-1]["frame"]
        peak = max(rows, key=lambda r: r["change"])
        summary["peakAt"] = peak["t"]
        summary["peakFrame"] = peak["frame"]
        boxes = [r["box"] for r in active if "box" in r]
        if boxes:
            summary["area"] = [min(b[0] for b in boxes), min(b[1] for b in boxes),
                               max(b[0] + b[2] for b in boxes) - min(b[0] for b in boxes),
                               max(b[1] + b[3] for b in boxes) - min(b[1] for b in boxes)]
    else:
        summary["still"] = True
    return {"summary": summary, "frames": rows}


# ----------------------------------------------------------------------------------------------- colour

def frame_rgb(video, t, width=None):
    info = media_info(video)
    W, H = info["width"], info["height"]
    if width and width < W:
        H = max(2, int(round(H * width / W / 2)) * 2)
        W = width
    raw = run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", f"{t:.4f}", "-i", str(video),
               "-frames:v", "1", "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]).stdout
    if len(raw) < W * H * 3:
        die(f"could not read a frame at {t}s from {video}")
    return raw, W, H


def hexc(rgb):
    return "#%02x%02x%02x" % tuple(int(round(c)) for c in rgb)


def unhex(text):
    text = text.lstrip("#")
    return tuple(int(text[i:i + 2], 16) for i in (0, 2, 4))


def lab(rgb):
    def lin(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (lin(float(c)) for c in rgb)
    x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047
    y = (r * 0.2126 + g * 0.7152 + b * 0.0722)
    z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883
    f = lambda v: v ** (1 / 3) if v > 0.008856 else 7.787 * v + 16 / 116
    fx, fy, fz = f(x), f(y), f(z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def delta_e(c1, c2):
    """CIE76 colour difference. Under 2: the eye can't tell. 2-5: close. Over 10: clearly different."""
    a, b = lab(unhex(c1) if isinstance(c1, str) else c1), lab(unhex(c2) if isinstance(c2, str) else c2)
    return round(math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b))), 2)


def sample(video, t, points=(), box=None):
    raw, W, H = frame_rgb(video, t)
    out = {"t": t, "size": [W, H], "points": []}
    for (x, y) in points:
        x, y = min(max(int(x), 0), W - 1), min(max(int(y), 0), H - 1)
        i = (y * W + x) * 3
        out["points"].append({"x": x, "y": y, "hex": hexc(raw[i:i + 3])})
    if box is not None:
        out["box"] = list(box)
        out["palette"] = palette_of(raw, W, H, box)
    return out


def palette_of(raw, W, H, box=None, k=5):
    """The main colours of a region: pixels quantised to 4 bits a channel, most common first."""
    x0, y0, bw, bh = box if box else (0, 0, W, H)
    counts = {}
    step = max(1, int(math.sqrt(bw * bh / 20000)))
    total = 0
    for y in range(max(0, y0), min(H, y0 + bh), step):
        for x in range(max(0, x0), min(W, x0 + bw), step):
            i = (y * W + x) * 3
            key = (raw[i] >> 4, raw[i + 1] >> 4, raw[i + 2] >> 4)
            acc = counts.setdefault(key, [0, 0, 0, 0])
            acc[0] += raw[i]; acc[1] += raw[i + 1]; acc[2] += raw[i + 2]; acc[3] += 1
            total += 1
    ranked = sorted(counts.values(), key=lambda a: -a[3])
    out = []
    for acc in ranked:
        c = hexc((acc[0] / acc[3], acc[1] / acc[3], acc[2] / acc[3]))
        if all(delta_e(c, o["hex"]) > 8 for o in out):
            out.append({"hex": c, "share": round(acc[3] / max(total, 1), 3)})
        if len(out) == k:
            break
    return out


def frame_palette(video, t, box=None):
    raw, W, H = frame_rgb(video, t, width=480)
    if box:
        info = media_info(video)
        s = W / info["width"]
        box = [int(v * s) for v in box]
    return palette_of(raw, W, H, box)


# ----------------------------------------------------------------------------------------------- sound

def pcm(path, start=None, end=None, rate=16000):
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error"]
    if start is not None:
        cmd += ["-ss", f"{start:.4f}"]
    cmd += ["-i", str(path)]
    if end is not None:
        cmd += ["-t", f"{end - (start or 0):.4f}"]
    cmd += ["-vn", "-ac", "1", "-ar", str(rate), "-f", "s16le", "-"]
    data = array.array("h")
    data.frombytes(run(cmd).stdout)
    if sys.byteorder == "big":
        data.byteswap()
    return data


def envelope(samples, rate=16000, hop=0.01):
    n = int(rate * hop)
    out = []
    for i in range(0, len(samples) - n + 1, n):
        chunk = samples[i:i + n]
        ms = sum(s * s for s in chunk) / n
        out.append(10 * math.log10(ms / (32768.0 ** 2) + 1e-12))
    return out


def hits(path, start=None, end=None, rise_db=9.0, floor_db=-45.0, min_gap=0.08):
    """Sound onsets: moments where the level jumps by rise_db within 50 ms and is above floor_db.
    Picks up effects (whoosh, click, impact) and the start of words. Times are in the file's own seconds."""
    samples = pcm(path, start, end)
    env = envelope(samples)
    base = start or 0.0
    found = []
    for i in range(5, len(env)):
        lo = min(env[max(0, i - 10):i - 4] or [env[i]])
        if env[i] > floor_db and env[i] - lo >= rise_db and env[i] >= max(env[i - 4:i + 1]):
            t = base + i * 0.01
            if found and t - found[-1]["t"] < min_gap:
                if env[i] > found[-1]["level"]:
                    found[-1].update({"t": round(t, 3), "level": round(env[i], 1), "rise": round(env[i] - lo, 1)})
                continue
            peak = max(env[i:i + 30] or [env[i]])
            found.append({"t": round(t, 3), "level": round(env[i], 1), "rise": round(env[i] - lo, 1),
                          "peak": round(peak, 1)})
    return found


def silences(path, noise_db=-35, min_len=0.35):
    res = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn",
               "-af", f"silencedetect=noise={noise_db}dB:d={min_len}", "-f", "null", "-"])
    text = res.stderr.decode(errors="replace")
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", text)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", text)]
    out = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else media_info(path)["duration"]
        out.append({"from": round(max(0.0, s), 3), "to": round(e, 3), "length": round(e - max(0.0, s), 3)})
    return out


def loudness(path, start=None, end=None):
    cmd = ["ffmpeg", "-hide_banner", "-nostats"]
    if start is not None:
        cmd += ["-ss", str(start)]
    cmd += ["-i", str(path)]
    if end is not None:
        cmd += ["-t", str(end - (start or 0))]
    cmd += ["-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]
    res = run(cmd, check=False)
    text = res.stderr.decode(errors="replace")
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", text)
    lra = re.findall(r"LRA:\s+(-?[\d.]+) LU", text)
    peak = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", text)
    if not i:
        return None
    return {"lufs": float(i[-1]), "range": float(lra[-1]) if lra else None, "truePeak": float(peak[-1]) if peak else None}


# ----------------------------------------------------------------------------------------------- text

OCR_JS = Path(__file__).with_name("ocr.js")


def ocr_engine():
    """macOS Vision (built into every Mac, run through osascript: nothing to compile), else tesseract, else None."""
    if sys.platform == "darwin" and shutil.which("osascript"):
        return ("vision", "osascript")
    if shutil.which("tesseract"):
        return ("tesseract", "tesseract")
    return None


def ocr_languages():
    """What the text reader on this computer can read, as its own language codes."""
    import json
    engine = ocr_engine()
    if engine is None:
        return []
    if engine[0] == "vision":
        res = subprocess.run(["osascript", "-l", "JavaScript", str(OCR_JS), "--langs"], capture_output=True)
        return json.loads(res.stdout.decode()) if res.returncode == 0 else []
    res = subprocess.run(["tesseract", "--list-langs"], capture_output=True)
    return res.stdout.decode(errors="replace").split()[1:]


def ocr_images(images):
    """Read many images: [[{text, confidence, box:[x,y,w,h]}...] per image], or None when there is no reader.
    A failed read stops the job: an empty answer would look like "no text", and privacy-check would pass wrongly."""
    import json
    engine = ocr_engine()
    if engine is None:
        return None
    if engine[0] == "tesseract":
        return [_tesseract(p) for p in images]
    out = []
    langs = ",".join(settings()["ocrLanguages"])
    for i in range(0, len(images), 100):
        chunk = [str(Path(p).resolve()) for p in images[i:i + 100]]
        res = subprocess.run(["osascript", "-l", "JavaScript", str(OCR_JS), langs, *chunk], capture_output=True)
        lines = res.stdout.decode(errors="replace").strip().split("\n")
        if res.returncode != 0 or len(lines) != len(chunk):
            die("the text reader failed: " + res.stderr.decode(errors="replace")[-400:])
        for line in lines:
            items = json.loads(line)
            for it in items:
                it["box"] = [int(round(v)) for v in it["box"]]
                it["confidence"] = round(float(it["confidence"]), 2)
            out.append(items)
    return out


def ocr_image(image):
    res = ocr_images([image])
    return res[0] if res is not None else None


TESSERACT_CODES = {"ar": "ara", "en": "eng", "fr": "fra", "de": "deu", "es": "spa", "tr": "tur", "hi": "hin", "ru": "rus"}


def _tesseract(image):
    have = ocr_languages()
    codes = [TESSERACT_CODES.get(x.split("-")[0], x) for x in settings()["ocrLanguages"]]
    use = [c for c in dict.fromkeys(codes) if c in have]
    for c in set(codes) - set(use):
        warn(f"tesseract has no '{c}' language data: text in it will not be read")
    res = subprocess.run(["tesseract", str(image), "-", *(["-l", "+".join(use)] if use else []), "tsv"], capture_output=True)
    if res.returncode != 0:
        die("the text reader failed: " + res.stderr.decode(errors="replace")[-400:])
    lines = {}
    for row in res.stdout.decode(errors="replace").splitlines()[1:]:
        cols = row.split("\t")
        if len(cols) == 12 and cols[11].strip() and float(cols[10]) > 40:
            key = (cols[2], cols[3], cols[4])
            x, y, w, h = (int(c) for c in cols[6:10])
            ln = lines.setdefault(key, {"text": [], "box": [x, y, x + w, y + h], "confidence": []})
            ln["text"].append(cols[11])
            ln["confidence"].append(float(cols[10]) / 100)
            b = ln["box"]
            ln["box"] = [min(b[0], x), min(b[1], y), max(b[2], x + w), max(b[3], y + h)]
    out = []
    for ln in lines.values():
        b = ln["box"]
        out.append({"text": " ".join(ln["text"]), "confidence": round(sum(ln["confidence"]) / len(ln["confidence"]), 2),
                    "box": [b[0], b[1], b[2] - b[0], b[3] - b[1]]})
    return out


def ocr_at(video, t, tmp_dir, box=None):
    tmp = Path(tmp_dir) / f"ocr-{t:.3f}.png"
    vf = []
    if box:
        x, y, w, h = box
        vf = ["-vf", f"crop={w}:{h}:{x}:{y}"]
    ffmpeg("-ss", f"{t:.4f}", "-i", video, "-frames:v", "1", *vf, tmp)
    items = ocr_image(tmp)
    if items is not None and box:
        for it in items:
            it["box"][0] += box[0]
            it["box"][1] += box[1]
    return items


WORDS_HELPER = r"""
import json, sys
path, lang, model = sys.argv[1], (sys.argv[2] or None), sys.argv[3]
out = []
def add(segments):
    for sg in segments:
        for w in sg.get("words", []):
            out.append({"word": w["word"].strip(), "from": round(float(w["start"]), 3), "to": round(float(w["end"]), 3)})
def has(name):
    import importlib.util
    return importlib.util.find_spec(name) is not None
if has("mlx_whisper"):
    import mlx_whisper
    repo = model if "/" in model else "mlx-community/whisper-" + model + ("" if model.endswith("turbo") else "-mlx")
    add(mlx_whisper.transcribe(path, path_or_hf_repo=repo, language=lang, word_timestamps=True)["segments"])
elif has("faster_whisper"):
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(path, language=lang, beam_size=5, word_timestamps=True, vad_filter=True)
    for sg in segs:
        for w in sg.words or []:
            out.append({"word": w.word.strip(), "from": round(w.start, 3), "to": round(w.end, 3)})
else:
    import whisper
    m = whisper.load_model(model)
    opts = {"word_timestamps": True}
    if lang:
        opts["language"] = lang
    add(m.transcribe(path, **opts).get("segments", []))
print(json.dumps(out))
"""


def speech_pythons():
    """Every Python here that has a Whisper package, best package first (it need not be the one running this): the
    `speechPython` setting, then mlx-whisper, faster-whisper, openai-whisper on the PATH and in ~/.venvs."""
    look = "import importlib.util as u; print(next((i for i, n in enumerate(('mlx_whisper','faster_whisper','whisper')) if u.find_spec(n)), 9))"
    chosen = settings().get("speechPython")
    names = ["python3", "python3.13", "python3.12", "python3.11", "python3.10", "python"]
    names += sorted(str(p) for p in (Path.home() / ".venvs").glob("*/bin/python"))
    found, seen = [], set()
    for name in ([str(Path(chosen).expanduser())] if chosen else []) + names:
        exe = shutil.which(name)
        if not exe or exe in seen:
            continue
        seen.add(exe)
        rank = subprocess.run([exe, "-c", look], capture_output=True).stdout.decode().strip()
        if rank in ("0", "1", "2"):
            found.append((-1 if chosen and len(seen) == 1 else int(rank), exe))
    return [exe for _, exe in sorted(found, key=lambda x: x[0])]


def words(path, language=None, model="small"):
    """Word timings from Whisper (mlx, faster-whisper or openai-whisper), or None when none is installed. When one
    install fails (often: it cannot download its model), the next one is tried.
    Arabic dialects: use model "large-v3-turbo" (small gets many words wrong) and correct the words by eye.
    Tip: for speech that mixes two languages, English mode gives the most reliable word times."""
    import json
    errors = []
    for exe in speech_pythons():
        res = subprocess.run([exe, "-c", WORDS_HELPER, str(path), language or "", model], capture_output=True)
        if res.returncode == 0:
            return json.loads(res.stdout.decode().strip().splitlines()[-1])
        errors.append(f"{exe}: " + res.stderr.decode(errors="replace").strip()[-300:])
    if errors:
        die("speech-to-text is installed but failed:\n" + "\n".join(errors))
    return None
