# Documentary: chapter card (`doc-chapter-card`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

A small numbered chapter title on black: the number, a thin line that draws itself, the title wiping in, then a short note. Quiet on purpose, so the film can breathe before the next part.

- Size and length: 1920 x 1080, 3.5 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **dark archive** (thin light type and lines on black, cold blue accent).
- Copied from: IDK Show film, 6:21.

## When to use it

The start of a chapter.

## What happens, in order

- 0.15 s: the number types in
- 0.3 to 1.0 s: a line draws itself
- 0.5 to 1.1 s: the title wipes in
- 1.2 s: the note appears

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `chapNo` | Number | 02 |
| `chapTitle` | Title | The money loop |
| `chapNote` | Small note under it | Who is paying whom |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| none | Type only. |  |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
