# Documentary: photo cards, very fast (`doc-card-burst`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

Five photos, one after the other, each a rounded card with a thin light edge on black, each held for a fraction of a second with a hard cut between them and a tiny push inside each. It says: all of these, everyone, everywhere. Put in your own pictures.

- Size and length: 1920 x 1080, 3.0 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **dark archive** (thin light type and lines on black, cold blue accent).
- Copied from: IDK Show film, 0:54.

## When to use it

A list of people, companies or places named in one breath.

## What happens, in order

- every 0.2 s (a setting): the next photo, hard cut, a tiny push inside the card
- a shutter and a click together on every cut, balance changing from cut to cut
- the last card holds to the end

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `card1` | Picture 1 | picture: assets/s1-street.jpg |
| `card2` | Picture 2 | picture: assets/s2-library.jpg |
| `card3` | Picture 3 | picture: assets/s1-wide.jpg |
| `card4` | Picture 4 | picture: assets/s2-sunset.jpg |
| `card5` | Picture 5 | picture: assets/s1-grand.jpg |
| `cardHold` | Seconds each card stays | 0.2 |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| 5 pictures | The defaults are our own generated backgrounds, as placeholders. | Your own photos, landscape. For real people use pictures you have the right to use. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
