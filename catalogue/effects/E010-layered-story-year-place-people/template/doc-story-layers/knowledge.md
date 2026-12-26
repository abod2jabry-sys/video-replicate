# Documentary: layered story (year, place, people) (`doc-story-layers`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

A short story told with cut-out pictures on layers, in one smooth run. A huge year fades in digit by digit over the sky, the building rises from below as the camera pulls back and the year shrinks away, and a person slides in to look at it. The sky turns red and a second person rises to block the way. The two stand face to face and a speech bubble pops. The whole scene pans away behind a blurred tree to a wide view of the place, where the person rises again, years later, easing back with the background. Smoke opens on a map of India dotted with small buildings, then a gold sign fills the frame and the camera pulls back to the hotel of today, the man steps in and the title wipes in. Every picture and every word can be swapped.

- Size and length: 1920 x 1080, 14.3 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **layered story** (painted cut-out pictures on moving layers, bloom).
- Copied from: Vivek's 1922 hotel recording (15 s) and its tutorial (METHOD-STORY-LAYERS.md).

## When to use it

An origin story with a year, a place and two people, when there is no footage.

## What happens, in order

- 0 to 1.3 s: the year tips in digit by digit over a drifting sky, the building rises and the camera pulls back while the year shrinks
- 0.8 s: a person slides in from the right, seen from behind
- 3.7 s: the sky turns red; 4.2 s: a guard rises with his hand up
- 5.2 s: cut to the two face to face; 5.9 s: speech bubble
- 6.8 to 7.6 s: a blurred tree crosses and the wide view slides in under it
- 8.8 s: the man, years later, rises and eases back with the background
- 10.6 s: smoke opens on a map of India with small buildings
- 12.4 s: a gold sign fills the frame, the camera pulls back to today's hotel, a man steps in, the title wipes in

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `stYear` | Year | 1922 |
| `stSign` | Words on the building's sign | CECIL HOTEL |
| `stSay` | Speech bubble, big word | STOP! |
| `stSay2` | Speech bubble, small line | DON'T COME HERE |
| `stBrand` | Name on the gold sign | Oberoi |
| `stTitle` | Title at the end | THE OBEROI STORY |
| `stGrand` | The place today | picture: assets/s1-grand.jpg |
| `stSuit` | Person at the very end (cut-out) | picture: assets/s1-suit.png |
| `stSky` | Sky | picture: assets/s1-sky.jpg |
| `stHotel` | Building (cut-out) | picture: assets/s1-hotel.png |
| `stManBack` | Person from behind (cut-out) | picture: assets/s1-manback.png |
| `stGuard` | Second person, front (cut-out) | picture: assets/s1-guard.png |
| `stStreet` | Second place | picture: assets/s1-street.jpg |
| `stManFront` | Person from the front (cut-out) | picture: assets/s1-manfront.png |
| `stGuardBack` | Second person from behind (cut-out) | picture: assets/s1-guardback.png |
| `stTree` | Tree that sweeps across (cut-out) | picture: assets/s1-tree.png |
| `stWide` | Wide view of the place | picture: assets/s1-wide.jpg |
| `stOwner` | Person at the end (cut-out) | picture: assets/s1-owner.png |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| 12 pictures | All generated: 5 backgrounds and 7 cut-outs with see-through backgrounds. Prompts are in story/gen.py (names s1-...). | Each is an image setting; replace with your own png or jpg of about the same framing. |
| assets/map-relief.jpg, map-data.js | Same map files as doc-map-states. |  |
| fonts | Montserrat Black (year, title), Bangers (speech bubble). Both open licence. |  |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
