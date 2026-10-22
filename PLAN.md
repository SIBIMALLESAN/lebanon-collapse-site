# Lebanon's 2019 Economic Collapse — Website Plan

Class project. This file is the plan. The site structure is built, and every
page holds placeholders only. You write the content.

---

## 1. Goals

- An interactive website about Lebanon's economic collapse that began in 2019.
- About **ten pages of essay content** in total. At ~300 words per
  double-spaced page, that is about **3,000 words** across all tabs.
- Text and images on every tab, plus interactive pieces: a timeline, stat cards,
  charts and quote cards.
- Both you and Claude can edit it. The content is plain text files, kept
  separate from the code.

---

## 2. Tabs and word budget

| # | Tab              | File                          | Target words | Images | Extras                      |
|---|------------------|-------------------------------|-------------:|-------:|-----------------------------|
| 1 | Overview         | content/overview.md           |          350 |      1 | Hero image, 3 stat cards    |
| 2 | Timeline         | data/timeline.json            |          400 |    3–5 | ~12 events, category filter |
| 3 | Middle Class     | content/middle-class.md       |          500 |    2–3 | Stat cards, optional chart  |
| 4 | Healthcare       | content/healthcare.md         |          500 |    2–3 | Stat cards, optional chart  |
| 5 | Education        | content/education.md          |          500 |    2–3 | Stat cards, optional chart  |
| 6 | Financial Crisis | content/financial-crisis.md   |          500 |    2–3 | Exchange-rate chart         |
| 7 | Voices           | data/voices.json              |          250 |    0–6 | 5–6 quote cards             |
| 8 | Sources          | content/sources.md            |            — |      — | Citations and image credits |
|   | **Total**        |                               |   **~3,000** |        |                             |

Each tab shows a live word count against its target at the bottom of the page.
The targets are set in `js/app.js` (the `TABS` list), so you can change them.

### Suggested outline for each essay tab (about 500 words)
1. **Intro** (~75 words): what this part of society looked like before 2019.
2. **Section A** (~125 words): the first major impact.
3. **Section B** (~125 words): the second major impact.
4. **Section C** (~100 words): the human or long-term consequences.
5. **Conclusion** (~75 words): where things stand now, and links to other tabs.

Topic ideas to research (prompts only, not facts):
- **Middle Class:** savings trapped in banks, wages vs. prices, poverty rates,
  emigration, changes in daily life.
- **Healthcare:** medicine shortages, staff emigration, hospital finances,
  patient costs.
- **Education:** teacher pay, strikes and closures, dropouts, the shift from
  private to public schools, universities and brain drain.
- **Financial Crisis:** causes (debt, the currency peg, the banking system),
  sovereign default, currency collapse, inflation, reform and IMF talks.

---

## 3. Research workflow

1. **Ledger first.** Every fact goes into `research/sources.csv` before it goes
   on the site. Record the claim, the source, the URL, the date accessed and
   any notes.
2. **Source tiers.** Prefer these in order:
   - International institutions: World Bank, IMF, UN agencies (UNDP, UNICEF,
     WHO, ESCWA), ILO.
   - Research centers and NGOs: AUB institutes, Carnegie Middle East Center,
     Human Rights Watch.
   - Reputable journalism: Reuters, AP, BBC, L'Orient Today.
   - Peer-reviewed articles, found through Google Scholar or your school
     library.
3. **Two sources** for every key statistic, where possible.
4. **Cite on the page.** Use footnote-style links, such as `[1]`, that point to
   the Sources tab.
5. **Images.** Use only images that are licensed for reuse: Wikimedia Commons,
   UN Photo, Unsplash, or your own. Log each one in the Image Credits section of
   `content/sources.md`.
6. **Optional.** Ask Claude to find sources for a specific tab and add them to
   the ledger for you to review.

---

## 4. Site structure

```
lebanon-collapse-site/
├── PLAN.md               ← this plan
├── README.md             ← how to run and edit the site
├── serve.sh              ← starts the local server
├── index.html            ← page shell (header, tabs, footer)
├── css/style.css         ← all styling (light and dark mode, mobile)
├── js/app.js             ← tab routing, Markdown rendering, timeline,
│                           voices, charts, word counts
├── content/              ← YOUR ESSAY TEXT (Markdown)
│   ├── overview.md
│   ├── middle-class.md
│   ├── healthcare.md
│   ├── education.md
│   ├── financial-crisis.md
│   └── sources.md
├── data/                 ← structured content (JSON)
│   ├── timeline.json     ← timeline events
│   ├── voices.json       ← quote cards
│   └── charts.json       ← chart numbers (empty until you add data)
├── images/               ← one folder per tab
│   ├── overview/  middle-class/  healthcare/  education/
│   ├── financial-crisis/  timeline/  voices/
└── research/
    └── sources.csv       ← research ledger (not shown on the site)
```

### Special blocks you can use in the Markdown files
- **Stat cards:**
  ````
  ```stats
  VALUE | Label for the number
  VALUE | Another label
  ```
  ````
- **Image with caption:** `![Caption text](images/healthcare/photo.jpg)`
- **Chart:**
  ````
  ```chart
  chart-id-from-charts.json
  ```
  ````
- **Pull quote:** start a line with `>`.

---

## 5. How we both edit

- **You:** open the folder in VS Code and edit the files in `content/` and
  `data/`. Save, then refresh the browser.
- **Claude:** ask in chat (for example, "add a chart to Healthcare" or "restyle
  the timeline"). Claude edits the same files directly.
- **History and undo:** turn the folder into a Git repository, so every change
  is saved and can be undone. Claude can set this up when you are ready.
- **Rule of thumb:** you own the words in `content/`, `data/` and `research/`.
  Claude handles the layout and code (`css/`, `js/`, `index.html`), unless you
  ask otherwise.

---

## 6. Running it locally

From this folder, in a terminal:

```
./serve.sh
```

Then open http://localhost:8000. Pages load from files, so the site needs this
small local server. Double-clicking `index.html` will not work.

---

## 7. Phases and checklist

- [x] **Phase 1 – Structure:** folders, tabs, styling, placeholders, local server
- [ ] **Phase 2 – Research:** fill `research/sources.csv` (aim for 25–40 entries)
- [ ] **Phase 3 – Draft Overview and Financial Crisis tabs:** these give the
      context the other tabs need
- [ ] **Phase 4 – Draft Middle Class, Healthcare, Education**
- [ ] **Phase 5 – Timeline events and Voices**
- [ ] **Phase 6 – Images and credits**
- [ ] **Phase 7 – Charts:** add numbers to `data/charts.json`
- [ ] **Phase 8 – Review:** check the word counts, check every fact against the
      ledger, proofread, test on a phone-sized window
- [ ] **Phase 9 – (Optional) Publish:** GitHub Pages or a zip file for submission
