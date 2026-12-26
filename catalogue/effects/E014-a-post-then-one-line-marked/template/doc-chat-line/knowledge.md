# Documentary: a post, then one line marked (`doc-chat-line`)

Made by `apps/doc-edit/make_templates.py` (notes: `template_notes.py`). Do not edit this folder by hand: change the generator and run it again. This file is for an AI or a person who adapts the template.

## What it is

A small post card sits on black with a slow push. Hard cut very close on the reply inside it: a pale card, the app name, a small status line, and the reply running off the right edge, where a green-yellow marker lands on its first words.

- Size and length: 1920 x 1080, 4.2 s, 30 frames a second. Every frame is a pure function of time.
- Look family: **paper desk** (ink on real paper, marker yellow or red accent).
- Copied from: IDK Show film, 4:09 (two shots: the post, then the close-up).

## When to use it

What a product, a chatbot or a person actually wrote, with the telling words marked.

## What happens, in order

- 0 to 1.0 s: a small post card on black, slow push
- 1.0 s: hard cut very close on the reply: pale card, app name, status line, the reply running off the right
- 1.38 s: the marker lands on the marked words (0.28 s)
- to 4.2 s: slow drift

## What you can change in the editor

| Setting | What it is | Default |
|---|---|---|
| `chatWho` | Who posted (small, first view) | Posted by a user |
| `chatSay` | Their comment (small, first view) | It still calls itself by another name. |
| `chatAsk` | The question asked | What's your name? |
| `chatApp` | App name | Orbit AI |
| `chatStatus` | Small status line | Thought |
| `chatLine` | The reply (mark the key words with [ ]) | [I'm Atlas,] an AI assistant made by another company. |
| `chatLine2` | Second line of the reply | What can I help you with today? |
| `chatFoot` | Footer (time, views) | 10:42 AM · 878.4K Views |

Also: the three theme colours, the position and size of the part, the background (the template's own, a colour, an image or a video), and each sound.

## Files it needs and where they come from

| File | What it is and where it came from | To replace it |
|---|---|---|
| none | The post is drawn from your text; no screenshot is used. | Type the real words from the real post, and keep the source link in your notes. The default words are an invented example. |

Sounds: short effects from Vivek's Epidemic Sound account (see ASSETS.md, part 6). Each is a setting; swap or mute it in the editor.

Full method for finding or making every kind of file: `apps/doc-edit/ASSETS.md`. Index of all documentary templates: `apps/doc-edit/TEMPLATES.md`.
