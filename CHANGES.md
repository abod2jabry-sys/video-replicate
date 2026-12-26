# Changes in this copy

The original skill, its catalogue and its effects are by **Vivek Mishra** (see `CREDITS.md`). This copy changes the
following (December 2026).

## Fixed
- **Arabic on-screen text was invisible.** `ocr`, `layers` and `study --ocr` read English only, and `layers` threw away
  every letter outside a-z. They now read Arabic and English (`config --ocr-languages` for others).
- **`privacy-check` could pass with a private Arabic name on screen**, for the same reason. It now finds it, also with
  different hamza, vowel marks or stretching. A reader that fails now stops the check instead of counting as "clean".
- **`doctor` hung for over two minutes** compiling a text reader, which failed on Macs whose Swift tools clash. The reader
  is now a script run by macOS itself: nothing to compile, no Xcode tools needed.
- **Every Arabic project name became `untitled`**, so one study overwrote another.
- **Speech-to-text gave up on the first broken install.** It now tries each one, supports mlx-whisper, looks in
  `~/.venvs`, and says "failed" when it failed instead of "not installed".
- **Flash and flicker frames counted as shots**, so pace came out far too fast. They are counted apart now.

## Added
- `sound --align peak|end`: a flash or impact lands on the cut by its loudest moment; a riser ends on it.
- `final-check`: loudness, true peak, unsafe flashing, and words lost in the cut.
- `study` also reports the share of plain cards, which cuts have a sound and which are silent, and unsafe flashing.
  `breakdown.md` starts with questions to answer before planning.
- `references/12-voice-over-montage.md` and `profiles/arabic-voiceover.md`.
- `tests/test_fixes.py`: run it after changing the scripts.

## Left out of the Git copy
Video clips, photos and MP3 files (other people's footage and sounds with no licence stated). The effects, their
settings and template code are all here. The sheet shows empty players for the missing clips, and a template that names a missing
clip, photo or sound needs one of your own put in its place.
