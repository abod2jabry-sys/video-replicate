# Documentary: press page, then very close with a marker (`doc-press-close`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

A white press release seen whole: a small seal and office line, a serif headline, the date and grey paragraphs, with a slow push. Hard cut very close: the end of the headline at the top, a rule, and the first paragraph so large it runs off both sides, where a green-yellow marker runs along the key phrase.

- Size and length: 1920 x 1080, 5.0 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **paper desk** (ink on real paper, marker yellow or red accent).
- Copied from: IDK Show film, 5:35 (two shots: the page, then the close-up).

## When to use it

Official words that must be shown exactly: a court result, a government statement, a filing.

## What happens, in order

- 0 to 1.2 s: the whole page, slow push
- 1.2 s: hard cut very close; the paragraph is placed so the marked phrase sits just left of centre
- 1.75 to 3.25 s: the marker runs along the phrase
- to 5.0 s: slow drift

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `pressOrg` | Office line | Office of Public Affairs |
| `pressHead` | Headline | Former Engineer Found Guilty of Economic Espionage and Theft of Confidential Technology |
| `pressDate` | Date | January 30 |
| `pressBody` | First paragraph (mark the key phrase with [ ]) | Yesterday, a former [software engineer was convicted] on seven counts of economic espionag |
| `pressMore` | Second paragraph | This conviction exposes a calculated breach of trust involving some of the most advanced t |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| none | Typeset from your text. | Copy the real release word for word. The default text is an invented example, not a real case. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
