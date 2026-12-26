# Documentary: market squares, then line chart push (`doc-chart-push`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

A market grid of sixty small coloured squares, green to red. Seven of them turn blue one after the other, grow into big tiles with a blue glow while the rest go dark, and hold. Cut to a thin line chart on black with a serif title: the line draws itself flat, the camera pushes into the last part, a label marks where the rise starts, and a blue band grows with the line as it shoots up to the top label.

- Size and length: 1920 x 1080, 10.1 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **dark archive** (thin light type and lines on black, cold blue accent).
- Copied from: IDK Show film, 0:55 to 1:05 (two shots: the market squares, then the chart).

## When to use it

A few names that carry a whole market, then the one line that took off.

## What happens, in order

- 0 to 0.4 s: sixty small squares pop in, green on the left to red on the right
- 0.75 s on: seven squares turn blue, one every 0.09 s
- 1.55 to 2.2 s: the seven grow into big tiles (four in a left column, three in a right one); the other squares go dark and lose their names; a blue glow rises around the block
- to 3.9 s: hold with a slow push
- 3.92 s: hard cut to the chart: serif title, scale on the left, years below
- 4.3 to 6.5 s: the line draws itself, flat
- 6.4 to 6.9 s: the camera pushes in on the last part; the title leaves; a dot and the first label appear
- 6.8 to 8.7 s: the line shoots up and the blue band grows with it
- 8.9 s: a dot and the top label land

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `gridKeys` | The seven big names (separated by |) | META|MSFT|AMZN|GOOG|AAPL|TSLA|NVDA |
| `gridRest` | Names on the small squares (separated by spaces) | V FLTR ORCL COST ADBE CSCO PEP KO JNJ XOM WMT HD BAC DELL ANET INTC IBM QCOM TXN AMD CRM N |
| `chartTitle` | Chart title | Nvidia Market Capitalisation |
| `chartYears` | Years under the chart (first and last) | 2018 2026 |
| `chartTop` | Top of the scale | $5T |
| `chartA` | Label where the rise starts | $600 Billion |
| `chartB` | Label at the top | $5 Trillion |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| none | Squares, tiles and chart are drawn in code. The line is a shape, not your data. | Type your own names, title, years and labels. Check the labels against a source. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
