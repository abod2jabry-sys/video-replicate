# Documentary: layered story 2 (a life in six scenes) (`doc-story-two`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

A life story in six scenes with no cuts. A year fades in over a child's room, an old game screen rises, two children sit in front of it and the boy rises to face us. The whole scene shrinks into a TV set in a study, where the boy now sits at a computer among glowing lines of code. A plant sweeps past into a library: he reads, and two glowing words arrive from the sides. The picture dissolves to the same boy upset, and other children push in from both sides. A pan to a terrace at sunset, a drop through the floor, and the ending builds itself: a rocket, a building, the grown man, a tower and a car slide in, and the rocket lifts off. Every picture and word can be swapped.

- Size and length: 1920 x 1080, 26.0 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **layered story** (painted cut-out pictures on moving layers, bloom).
- Copied from: Vivek's 1984 recording (30 s).

## When to use it

A founder's or inventor's life from childhood to today, in six joined scenes.

## What happens, in order

- 0 to 3 s: the year tips in; an old monitor on a bench rises; two children sit before it
- 4.3 s: the boy rises to face us
- 6.0 to 8.4 s: the whole scene shrinks into a TV set in a study; the boy sits among glowing code
- 9.3 s: a plant crosses to a library; 10.4 s: a glowing word slides in, the second is typed
- 13.5 to 14.9 s: the room and the boy change in place to the upset boy
- 15.7 s: other children push in; 17.6 s: the pushing boy carries the scene away to a sunset terrace
- 19.3 s: drop through the floor; a building, the man, a tower and a car slide in; 22.4 s: the rocket lifts off

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `s2Year` | Year | 1984 |
| `s2Word1` | Glowing word, left | GENIUS |
| `s2Word2` | Glowing word, right | EXCEPTIONAL |
| `s2Room` | Room at the start | picture: assets/s2-room.jpg |
| `s2Crt` | Old monitor (cut-out) | picture: assets/s2-crt.png |
| `s2Bench` | Bench under the monitor (cut-out) | picture: assets/s2-bench.png |
| `s2KidL` | Child from behind, left (cut-out) | picture: assets/s2-kidl.png |
| `s2KidR` | Child from behind, right (cut-out) | picture: assets/s2-kidr.png |
| `s2Boy` | The boy, front (cut-out) | picture: assets/s2-boy.png |
| `s2Tv` | TV set the scene shrinks into (cut-out) | picture: assets/s2-tv.png |
| `s2Study` | Study room | picture: assets/s2-study.jpg |
| `s2BoyBack` | The boy from behind (cut-out) | picture: assets/s2-boyback.png |
| `s2Plant` | Plant that sweeps across (cut-out) | picture: assets/s2-plant.png |
| `s2Library` | Library | picture: assets/s2-library.jpg |
| `s2Reader` | The boy reading (cut-out) | picture: assets/s2-reader.png |
| `s2Formulas` | Glowing drawings (white on black) | picture: assets/s2-formulas.jpg |
| `s2Sad` | The boy, upset (cut-out) | picture: assets/s2-sad.png |
| `s2Wall` | Dark room | picture: assets/s2-wall.jpg |
| `s2Bully1` | Child at the left edge (cut-out) | picture: assets/s2-bully1.png |
| `s2Bully2` | Second child from the left (cut-out) | picture: assets/s2-bully2.png |
| `s2Bully3` | Child pushing from the right (cut-out) | picture: assets/s2-bully3.png |
| `s2Sunset` | Terrace at sunset | picture: assets/s2-sunset.jpg |
| `s2Stand` | The boy standing (cut-out) | picture: assets/s2-stand.png |
| `s2Sky` | Sky at the end | picture: assets/s2-sky.jpg |
| `s2Rocket` | Rocket (cut-out) | picture: assets/s2-rocket.png |
| `s2Sign` | Building from the left (cut-out) | picture: assets/s2-sign.png |
| `s2Man` | The grown man (cut-out) | picture: assets/s2-man.png |
| `s2Tower` | Tower from the right (cut-out) | picture: assets/s2-tower.png |
| `s2Car` | Car (cut-out) | picture: assets/s2-car.png |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| 26 pictures | All generated: 7 backgrounds and 19 cut-outs. Prompts in story/gen.py (names s2-...). | Each is an image setting. |
| assets/s2-tv-mask.png, s2-crt-mask.png | The shape of each screen's glass, made from the dark pixels of the TV and monitor pictures. | If you replace the TV picture, make a new mask the same way (ASSETS.md, part 4). |
| the man | A made-up inventor. No real person and no real logo is generated. | Supply your own licensed pictures if the story is about a real person. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
