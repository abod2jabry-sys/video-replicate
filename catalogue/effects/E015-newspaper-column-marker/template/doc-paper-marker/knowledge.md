# Documentary: newspaper column, marker (`doc-paper-marker`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

One newspaper column, very close and full from top to bottom, with a rule and the blurred neighbouring columns at both sides. A marker runs over the words you put in [square brackets]. Use | for a new paragraph. The columns around it are filled from the second text.

- Size and length: 1920 x 1080, 5.0 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **paper desk** (ink on real paper, marker yellow or red accent).
- Copied from: IDK Show film, 0:27.

## When to use it

A figure or a sentence that comes from the press, a court paper or a company statement.

## What happens, in order

- 0.0 s: one justified column, very close, with a rule and blurred columns at both sides
- 0.6 s: the marker runs over the first marked words (0.5 s)
- each further mark 0.9 s later
- to 5.0 s: slow drift up and left

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `paperText` | The column (mark the key words with [ ], new paragraph with |) | The bankers, led by two of the largest firms on the street, increased their offer for the  |
| `paperFill` | Text for the columns around it | she said the lodge had never asked her lawyers for it both ways. The lawyers, she held, to |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| assets/paper.jpg | Real crumpled paper, a public-domain photo from Wikimedia Commons, toned by make_assets.py. | Any paper photo, 1920 x 1080, light; set it as Background image. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
