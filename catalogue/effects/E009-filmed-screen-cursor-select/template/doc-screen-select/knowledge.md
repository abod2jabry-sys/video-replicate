# Documentary: filmed screen, cursor select (`doc-screen-select`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

A full page of typed text on a black screen, close enough that the lines run off both sides. The cursor travels to two marked phrases and selects each in solid blue, and the page slides so the selected words stay in the middle. Put the phrases to mark in [square brackets].

- Size and length: 1920 x 1080, 6.0 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **dark archive** (thin light type and lines on black, cold blue accent).
- Copied from: IDK Show film, 0:22.

## When to use it

Two numbers or phrases inside one written source: a review, a report, an old web page.

## What happens, in order

- 0.0 s: the page is already there, close, white type on black, running off both sides
- 1.0 s: the cursor reaches the first marked phrase and a solid blue block grows over it
- 2.6 to 3.4 s: the page slides so the second phrase comes to the middle
- 3.5 s: the second phrase is selected
- to 6.0 s: slow push

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `pageText` | The lines that matter (mark two phrases with [ ]) | the browser most people used. you could buy a shrink-wrapped box at a software store. it c |
| `pageRest` | Text for the rest of the page | this period was short. the bigger company shipped its own browser in august, bundled with  |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| none | The page is typed text; nothing to collect. | Write the real sentence from your source, word for word. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
