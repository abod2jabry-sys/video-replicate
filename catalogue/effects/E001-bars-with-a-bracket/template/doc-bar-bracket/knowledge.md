# Documentary: bars with a bracket (`doc-bar-bracket`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

Bars rise one after the other while their numbers count up. Then a dashed line runs from the top of the first bar, and a bracket marks the gap up to the last one with your label. Write the bars as Label:number, separated by |.

- Size and length: 1920 x 1080, 6.0 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **dark archive** (thin light type and lines on black, cold blue accent).
- Copied from: IDK Show film, 5:05 and 11:18.

## When to use it

A comparison where the gap is the point.

## What happens, in order

- 0.5 s on: bars rise one after the other, 0.35 s apart, numbers counting
- then a dashed line runs from the top of the first bar
- then the bracket closes up to the last bar and its label appears

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `barTitle` | Title | Money spent on data centres, $ billion |
| `barData` | Bars: Label:number, separated by | | 2019:12|2021:28|2023:95|2025:310 |
| `barNote` | Label on the bracket | 26 times more |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| your numbers | Write the bars as Label:number, separated by |. | Check every number against its source before publishing. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
