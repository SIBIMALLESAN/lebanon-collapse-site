# Lebanon in Collapse

An interactive class-project website about Lebanon's 2019 economic collapse.
See **PLAN.md** for the full plan and checklist.

## Run it

```
./serve.sh
```

Then open http://localhost:8000. Press Ctrl+C in the terminal to stop the server.

## Edit it

| To change…                  | Edit this file                                |
|-----------------------------|-----------------------------------------------|
| Essay text on a tab         | `content/<tab>.md`                            |
| Timeline events             | `data/timeline.json`                          |
| Quote cards (Voices)        | `data/voices.json`                            |
| Chart numbers               | `data/charts.json`                            |
| Citations and image credits | `content/sources.md`                          |
| Images                      | add files to `images/<tab>/`                  |
| Tab names or word targets   | `TABS` at the top of `js/app.js`              |
| Site title                  | `index.html`                                  |

After you save a file, refresh the browser to see the change.

**Placeholders:** text in `[square brackets]` is a placeholder. It is not counted
in the word-count bars at the bottom of each page. Replace it with your own
writing.

**Images:** a missing image shows a dashed "Image goes here" box with the file
path it expects. Drop a file with that name into the folder, or change the path.

**Charts:** fill in `labels` and `data` in `data/charts.json`. For example:

```json
"labels": ["2019", "2020", "2021"],
"datasets": [{ "label": "Series name", "data": [10, 20, 30] }],
"source": "Organization name, [1](#sources)"
```

**Timeline / Voices:** copy an existing `{ ... }` entry, paste it after a comma,
and edit it. Leave `"image": ""` empty if there is no image.
