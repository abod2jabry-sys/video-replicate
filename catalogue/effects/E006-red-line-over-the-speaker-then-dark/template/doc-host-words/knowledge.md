# Documentary: red line over the speaker, then dark (`doc-host-words`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

One red sentence appears all at once over the speaker: the key words in heavy capitals, the rest in light italic. After a beat the room cuts in one frame to a near-black ground with moving film grain and dark corners, and the same red line stays exactly where it was. No bounce, no fade. Mark the key words with [square brackets]. Set Background to your own video to replace the sample speaker.

- Size and length: 1920 x 1080, 5.0 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **dark archive** (thin light type and lines on black, cold blue accent).
- Copied from: IDK Show film, 2:15 to 2:18.

## When to use it

The one sentence of a section, said to camera.

## What happens, in order

- 0.25 s: the whole red line appears at once over the speaker (key words heavy capitals, the rest light italic)
- 2.0 s: the room cuts in one frame to near-black with moving film grain and dark corners; the line does not move
- to 5.0 s: hold
- Sound: one soft low hit at the cut and nothing else, as in the reference

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `hostWords` | Sentence (mark the key words with [ ]) | [CHINA] has already [WON] |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| assets/hw-talk.mp4 | Five silent seconds of Vivek's own talk footage, as a sample speaker. | Set Background to your own video; the sample then hides. |
| assets/grain.png | Film grain, shifted every frame. |  |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
