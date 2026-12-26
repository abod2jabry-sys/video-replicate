# Documentary: India map, state by state (`doc-map-states`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

Clouds part on a dark relief map. India is lit green and a glowing white outline draws itself around it, under a red badge and a glowing title. Then, for each state: the camera pulls back to the whole country, the state flickers on in its own colour, the camera pushes in with a slight tilt, and an icon badge rises out of the state. Every state stays lit, and it ends on the whole country with a closing line. Write the stops as State:Word:Icon:Colour, separated by |.

- Size and length: 1920 x 1080, 34.0 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **map** (dark relief map, bright state colours, glow).
- Copied from: Vivek's map recording and the Videotrix tutorial (METHOD-VIDEOTRIX.md).

## When to use it

A ranking or a tour across Indian states: top ten, who makes what, where something happened.

## What happens, in order

- 0 to 2.2 s: real clouds part over a dark relief map
- 1.2 s: a red badge flies up from below, then the title appears word by word and a light sweeps the badge
- 2.1 to 4.2 s: a glowing white outline draws itself around India
- then for each state (about 2.6 s): pull back to the whole country, the state flickers on, the camera pushes in with a tilt, the name shows and an icon badge rises out of the state
- last 3.4 s: pull back, every state lit, the closing line wipes in

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `mapTitle` | Title at the start | KNOWN FOR |
| `mapIcon` | Icon above the title (icon name) | Wheat |
| `mapStops` | Stops: State:Word:Icon:Colour, separated by | | Madhya Pradesh:Soybean:Bean:#ffc21a|Jharkhand:Coal:Pickaxe:#ff7a1a|Kerala:Spices:Flame:#9c |
| `mapEnd` | Line at the end | WHICH ONE IS YOURS ? |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| assets/map-relief.jpg, map-india.jpg | NASA Blue Marble shaded relief (public domain), toned grey for the world and green for India by make_map.py. | Run make_map.py to re-tone. |
| assets/map-data.js | Outline of India and of each state, joined from district shapes by make_map.py. | The source collection states no licence; swap for an official set before commercial use. |
| assets/m-clouds.jpg | A generated photo of clouds from above (story/gen.py, name m-clouds). | Any cloud photo. |
| icons | Names from the editor's own icon set (Wheat, Coffee, Sun ...). | Any icon name the editor lists. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
