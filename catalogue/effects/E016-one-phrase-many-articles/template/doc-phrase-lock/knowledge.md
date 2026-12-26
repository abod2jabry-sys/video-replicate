# Documentary: one phrase, many articles (`doc-phrase-lock`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

One phrase sits in a highlight and never moves, while the article around it is swapped about nine times a second, each time in another typeface, on crumpled paper with soft edges. It says: everybody wrote this. The last article holds for a moment.

- Size and length: 1920 x 1080, 6.5 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **paper desk** (ink on real paper, marker yellow or red accent).
- Copied from: Vivek's screen recording, 2026-10-10 (2.5 s loop).

## When to use it

A phrase the whole press repeated, a label that stuck to a person, company or country.

## What happens, in order

- every 2 to 4 frames (about 9 a second): a new article in a new typeface; the phrase and its highlight never move
- lines blur more the further they are from the phrase; letters have a red and blue fringe
- last 0.9 s: the last article holds and the camera eases in

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `lockPhrase` | The phrase that stays | happy nation |
| `lockLines` | Words around it, one article per | (put [] where the phrase goes) | declared itself a [] After years|the idea of a [] in the modern|concept of a [] has puzzle |
| `lockFill` | Filler text for the other lines | has declared itself after years of internal debate and philosophers for centuries with fac |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| assets/paper.jpg | Real crumpled paper (Wikimedia Commons, public domain). | Any light paper photo. |
| assets/sfx/dd-run.mp3 | One sound for the whole run: a click on every swap, a shutter on every fourth. Built by make_assets.py from the swap times. | If you change the swap rhythm, run make_assets.py again. |
| typefaces | Ten typefaces from the Mac (Rockwell, American Typewriter, Futura and others) plus Outfit. | On another computer missing ones fall back to a default. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
