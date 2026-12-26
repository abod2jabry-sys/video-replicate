# Documentary: two cubes, one sinks (`doc-cube-compare`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

Two glowing cubes on black, blue on the left and red on the right, each under a small spaced label, with a row of icons floating above and a mark of three signs on its face. The red cube sinks and its signs drop to two, then one; the icons follow it down. Then the blue one sinks a little. In the second half both cubes stand level again, a white tile lands on each, and the red one's tile lifts and becomes nine.

- Size and length: 1920 x 1080, 14.5 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **dark archive** (thin light type and lines on black, cold blue accent).
- Copied from: IDK Show film, 16:56 to 17:12.

## When to use it

Two sides compared: cost falling on one, then output multiplying on it.

## What happens, in order

- 0.1 s: two cubes rise, blue left and red right; 0.6 s: icons appear above each
- 1.8 to 2.9 s: the red cube sinks; its signs go from three to two to one; its icons follow
- 5.5 to 6.6 s: the blue cube sinks a little
- 8.1 s: cut: both level again; a white tile lands on each
- 10.5 s: the red cube's tile lifts; 13.2 s: it becomes nine tiles
- Sounds sit on the moments measured from the reference's audio

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `cubeLeft` | Left label | U.S.A |
| `cubeRight` | Right label | CHINA |
| `cubeIconsL` | Icons above the left cube (icon names, separated by |) | Sparkles|Sun|Star |
| `cubeIconsR` | Icons above the right cube | Zap|Cpu|Atom|Bot |
| `cubeSign` | The sign on the cubes | $ |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| icons | Names from the editor's icon set. His film uses company logos here; we do not. | Any icon names the editor lists. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
