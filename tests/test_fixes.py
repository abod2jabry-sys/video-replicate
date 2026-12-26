"""Checks for the faults fixed in this copy. Run: python3 tests/test_fixes.py  (needs ffmpeg; no internet)"""
import math
import os
import struct
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path

TMP = Path(tempfile.mkdtemp(prefix="vr-test-"))
os.environ["VR_CONFIG"] = str(TMP / "config.json")
os.environ["VR_WORK"] = str(TMP / "work")
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
from vrlib import edit, layers, measure, privacy  # noqa: E402
from vrlib.common import fold, read_json, slugify  # noqa: E402


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


class Arabic(unittest.TestCase):
    def test_names_stay_apart(self):
        self.assertEqual(slugify("الفكرة عليك"), "الفكرة-عليك")
        self.assertNotEqual(slugify("الفكرة عليك"), slugify("بيت مسكون"))
        self.assertEqual(slugify("3 AI side hustles!"), "3-ai-side-hustles")
        self.assertEqual(slugify("../.."), "untitled")

    def test_same_word_matches(self):
        self.assertEqual(fold("فكـــرتك"), fold("فكرتك"))
        self.assertEqual(fold("أحمد ٣"), fold("احمد 3"))
        self.assertTrue(layers._norm("قص السكتات"))

    def test_private_arabic_name_is_found(self):
        item = {"text": "مرحبا أحمد سالم", "box": [0, 0, 300, 40]}
        self.assertTrue(privacy.matches(item, ["احمد سالم"], False))

    def test_missing_words(self):
        said = "قص السكتات بضغطة وحدة".split()
        self.assertEqual(measure.missing_words("قصّ السكتات بضغطة وحدة".split(), said), [])
        self.assertEqual(measure.missing_words(said, ["قص", "بضغطة", "وحدة"])[0]["words"], "السكتات")


class Pace(unittest.TestCase):
    def test_flicker_is_not_a_shot(self):
        cuts = [0, 1.0, 1.08, 1.16, 2.0, 2.08]
        shots = [{"start": a, "end": b, "length": b - a} for a, b in zip(cuts, cuts[1:])]
        real = measure.without_flicker(shots)
        self.assertEqual([(s["start"], s["end"]) for s in real], [(0, 1.0), (1.0, 2.08)])
        self.assertEqual(measure.pace(shots, 2.08)["flickerFrames"], 3)


class Flashing(unittest.TestCase):
    def test_limit(self):
        for rate, ok in ((2, True), (8, False)):
            f = TMP / f"flash{rate}.mp4"
            ff("-f", "lavfi", "-i", f"color=black:s=320x180:r=24:d=3,format=gray,geq=lum='if(lt(mod(T*{rate},1),0.5),235,16)'",
               "-pix_fmt", "yuv420p", f)
            res = measure.flashes(f)
            self.assertEqual(res["pass"], ok, res)
            self.assertAlmostEqual(res["worstPerSecond"], rate, delta=1)


class SoundLandsOnTheCut(unittest.TestCase):
    def rise(self, seconds, name):
        """A sound that grows until its last moment, as a riser does."""
        path, n = TMP / name, int(seconds * 48000)
        with wave.open(str(path), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
            w.writeframes(b"".join(struct.pack("<h", int(20000 * (i / n) ** 3 * math.sin(i * 0.1))) for i in range(n)))
        return path

    def test_peak_and_end(self):
        video = TMP / "v.mp4"
        ff("-f", "lavfi", "-i", "color=gray:s=320x180:r=24:d=5", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
           "-shortest", "-pix_fmt", "yuv420p", video)
        for name, seconds, align, skipped in (("one", 1, "peak", 0), ("two", 1, "end", 0), ("long", 4, "end", 1)):
            edit.load_project(name, create_with=video)
            path, item = edit.add_sound(name, self.rise(seconds, name + ".wav"), 3.0, -6, align=align)
            self.assertAlmostEqual(item["at"] + item["hitLead"], 3.0, delta=0.02)
            self.assertAlmostEqual(item.get("skip", 0), skipped, delta=0.03)
            out = TMP / (name + ".mp4")
            edit.compose_project(read_json(path) | {"source": str(video)}, out, height=180, normalise=False)
            env = measure.envelope(measure.pcm(out))
            self.assertAlmostEqual(env.index(max(env)) * 0.01, 3.0, delta=0.06)


class Reader(unittest.TestCase):
    @unittest.skipUnless(sys.platform == "darwin", "the Mac's own reader")
    def test_a_broken_image_stops_the_job(self):
        bad = TMP / "bad.png"
        bad.write_text("not an image")
        with self.assertRaises(SystemExit):
            measure.ocr_images([bad])


if __name__ == "__main__":
    unittest.main()
