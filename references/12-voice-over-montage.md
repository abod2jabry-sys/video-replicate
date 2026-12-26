# Voice over pictures: ads and stories with nobody talking to the camera

For a short vertical video built on a recorded voice. This is a **method for any subject** (a product, a service, a
story, an odd idea). Learned on a real ad that took seven versions (December 2026); each point below was a correction.

## 1. Before planning

- Fill "What kind of video is it" at the top of `breakdown.md` from the sheets. The first plan of that ad had a
  presenter in it, and nobody talks to the camera anywhere in the reference.
- Write two lists: the **method** (keep it) and the **subject** (leave it behind). Pace, plain cards, stretched words and
  where sound lands are method. Lamps, a colour or a logo belong to that one video.
- When sources disagree: what the owner says now, then their profile, then this video's reference, then older examples.

## 2. The voice decides the edit

`words VOICE --language ar --model large-v3-turbo`, correct the words by eye, then give each sentence its job:

| The sentence is | Edit it as |
|---|---|
| the hook (first 1.5 s) | strongest picture, moving from the first frame, one big word |
| a problem, tension | shorter shots, sound rising |
| a pause | a picture with no text at all |
| a linking phrase | plain card, small text |
| a name | plain card, the name holds still |
| a list | one picture per item, 0.7-1.2 s |
| a number, proof | one longer shot, the number is the big word |
| the peak | a pause, a shot unlike the others, the biggest hit |

- A cut falls on the start of a word or in a pause, never inside a word. Leave 0.05 s before and 0.1 s after a word.
- Pauses over 0.4 s come down to 0.1-0.3 s; the one before the peak stays at 0.6-0.9 s. Never add pauses.
- Median shot 0.7-1.0 s (`study` prints it without the flicker frames); 1.2-2 s for a calm or sad subject.
- One picture per sentence, understood with the sound off. Change shot size every cut. No shot twice.

## 3. Text

Captions small, word by word, each word on its spoken time. At most one big word per sentence, the one that carries the
meaning. Blended text must stay readable on both the light and dark parts of the picture. Arabic: stretch with kashida
only after letters that join the next one (not after ا أ إ آ د ذ ر ز و ؤ ة ى ء). Never cover a face or the product.

## 4. Sound

- **The loudest moment lands on the cut, not the start of the file:** `sound P flash.wav --at 12.40 --align peak`.
- **A riser must arrive somewhere:** `--align end` puts its last loud moment on the cut.
- About half the cuts stay silent. Copy that from `soundOnCuts` in `study.json`; a sound on every cut kills the big one.
- One biggest hit per video, on the peak. Caption ticks are a separate, quiet layer.
- If the owner edits sound themselves, read their timeline (read only) and learn from it: which sounds, how loud, on
  which events. Their hand is a better guide than any table.

## 5. Making pictures

The owner's footage first, then their photos, then generated ones. For paid generation say the cost and wait for a yes.
No text inside generated pictures. Look at every picture before using it.

## 6. Before sending

```bash
python3 scripts/vr.py final-check FINAL.mp4 --script words.json --language ar --model large-v3-turbo
```
Loudness, true peak, unsafe flashing and words lost in the cut. Then look at the contact sheets for clipped text, a
word over a face and stray frames. Say which seconds the owner should listen to, since you can't hear them. Save each
version under a new number; never write over an older one.
