# Documentary: big figure card (`doc-big-figure`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

One huge number on white. It counts up fast and lands, a thick line draws under it, then one line says what it is and a small line names the source. For the number that must land.

- Size and length: 1920 x 1080, 4.5 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **paper desk** (ink on real paper, marker yellow or red accent).
- Copied from: IDK Show film, 12:02.

## When to use it

The single number the viewer must remember.

## What happens, in order

- 0.2 to 1.4 s: the number counts up fast and lands with a small overshoot
- 1.5 s: a thick line draws under it
- 1.8 s: the label; 2.3 s: the source line

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `figText` | The number (with its sign or unit) | $5.2 trillion |
| `figLabel` | What it is | promised to AI data centres by 2030 |
| `figSource` | Source, small | Source: company filings and analyst estimates, 2025 |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| your number | One figure with its unit, a label and a source. | The default figure is a placeholder, not a fact. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
