# Documentary: company report, then down the table (`doc-report-table`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

A white data page: a small source line, the company name with its ticker, a price line, and a card with a table. After a beat it cuts closer and glides down the table, a green-yellow marker lands on one row, and the page blurs away at the end.

- Size and length: 1920 x 1080, 4.6 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **paper desk** (ink on real paper, marker yellow or red accent).
- Copied from: IDK Show film, 12:56 and 13:00 (two shots).

## When to use it

One line in a company's accounts.

## What happens, in order

- 0 to 1.3 s: the whole data page, slow push
- 1.3 s: cut closer; the view glides down the table (1.9 s)
- 2.5 s: the marker lands on the chosen row
- 4.1 s: the page blurs away

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `repSource` | Source (small, top) | REUTERS |
| `repName` | Company | Apple Inc |
| `repTicker` | Ticker | AAPL.O |
| `repPrice` | Price line | 316.85 |
| `repTable` | Table title | Margins (%) |
| `repRows` | Rows: Name:value, separated by | | Gross Margin (5Y):44.53|Gross Margin (Annual):46.91|Gross Margin (TTM):48.65|Net Profit Ma |
| `repMark` | Which row to mark (number, 0 for none) | 6 |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| none | Typeset from your text. | Copy the numbers from the real source and keep its link. The default rows are examples and may be out of date. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
