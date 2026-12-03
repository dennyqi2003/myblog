# DennyQi's Blog

English · [中文](README-CN.md)

A static blog built from the `notes/` folder. Vue 3 + Vite, pre-rendered to plain
HTML at build time — no server, no runtime framework, no database. Publishing a
note means adding a markdown file and running one command.

There is no Hexo here, and no theme to configure: the layout, typography and
colours are implemented directly in `src/`.

## Requirements

- Node 20 or newer (`node -v`)

## Publishing

```bash
git pull          # fetch new or edited notes
npm install       # first time only
npm run build     # regenerate content/ and write dist/
```

Point your web server at `dist/`. Because every route is pre-rendered, the site
works on any static host, and a plain file server (nginx, Caddy, `python -m
http.server`) is enough.

For local preview:

```bash
npm run dev       # http://127.0.0.1:5173, hot reload
npm run preview   # serve the built dist/ on http://127.0.0.1:4173
```

## Adding a note

Drop a `.md` file anywhere under `notes/` — at the top level or in a
subdirectory, it makes no difference. The file opens with three metadata lines,
then one blank line, then the body:

```
[^Date]: 2025.12.16
[^Title]: 01 Representing and Manipulating Information
[^Tag]: Informatics, Computer Systems, Computer Architecture
```

- **`[^Date]`** — `YYYY.MM.DD` (also accepts `-` or `/` as the separator);
  shown as "Posted …".
- **`[^Title]`** — the title, shown everywhere and used for sorting.
- **`[^Tag]`** — comma-separated, **order matters**: `A, B, C` files the note
  under `A/B/C` in the tag tree. `tmp`, `old`, `old1`, `old2`, `Category` and
  `other` are treated as workflow markers and hidden from the tree.

More lines are optional, usually placed after those three (the header is
every `[^Key]: value` line at the top, in any order):

```
[^Modified]: 2026.10.04
[^Summary]: The note in one line — **markdown** and $\LaTeX$ work here.
[^Visible]: 0
[^Order]: 3
```

- **`[^Modified]`** — when the note was last changed, same formats as
  `[^Date]`. Shown as "· Modified …" after the posted date on the post list and
  the post page (left out when it is the same day as `[^Date]`). Without it,
  the date of the note's last git commit is used — not the file's mtime, which
  a clone or `git pull` resets on the server. A note not committed yet falls
  back to its file time. (A shallow clone on the server would give every note
  the same date; use a full clone.)
- **`[^Summary]`** — the excerpt on the post list, rendered like the body
  (markdown and maths) and shown in full however long it is. Without it (or
  when it is empty) the list shows the opening text of the note, cut off after
  two lines with "…".
- **`[^Visible]`** — `0` hides the note completely: it is left out of the post
  list, archive, categories and search, and gets no page. Omit it, or set `1`,
  to publish. The build lists hidden notes in its report.
- **`[^Order]`** — an integer. Within one category, notes with an `[^Order]`
  come first, smallest first; notes without one follow, by title. Ties are
  broken by title too.

Older notes may still have `[^Author]` and `[^ERT ]` lines; they are accepted
and ignored.

### Category order

The order of categories on the Categories page comes from
`src/data/category-order.txt` — an indented outline of category names, two
spaces per level, listed in the order you want:

```
Mathematics
  Calculus
  Linear Algebra
Physics
```

Only the order of lines matters; nothing in the file is displayed. Categories
the file does not mention come after the listed ones, alphabetically. The build
warns about names it lists that no note uses (usually a typo) and names listed
twice.

### Category names

Categories are filed and linked by their English names, but shown under the
names in `src/data/category-names.txt`, one `English = 中文` per line (e.g.
`Music = 音乐`). A category the file does not list is shown by its English
name; to keep one in English, map it to itself. The file is read by the
frontend only and takes effect on the next build.

The **file name and folder carry no metadata** — they are only a way for you to
find the file. Renaming or moving a note does change its URL, though: the post
id is a hash of the note's path relative to `notes/`.

A file whose header is missing or malformed is skipped with a warning during the
build rather than breaking it. Posts are listed newest first; `src/site.js` sets
the title, subtitle, author, avatar and page size.

The header lines never reach the page. Markdown reads `[^X]: …` as a footnote
definition, which renders as nothing — and even so the build strips the header
before rendering, so nothing depends on that. The header is also removed before
the excerpt is taken and before the note is indexed for search.

## Images

Write image paths however Typora wrote them — `![](C:\Users\...\image-123.png)`
or `![](image%5Cfoo.png)` both resolve to the same thing: a file named
`image-123.png` in `notes/image/`. Paths are not resolved relative to the note's
own folder; only the file name is used. The build copies every referenced image
into `public/image/` and rewrites the `src`. Absolute `http(s)` and `data:` URLs
are left untouched.

## How it works

```
notes/*.md
   │  scripts/build-content.mjs
   ▼
src/generated/               manifest.json · content/<hash>.html · faq.html
public/image/                images referenced by the notes
public/search.json           client-side search index
   │  vite build
   ▼
dist/assets/                 client bundle
   │  scripts/prerender.mjs   (SSR bundle → HTML per route → throw away the bundle)
   ▼
dist/                        index.html · categories/ · archive/ · search/ · about/
                             page/N/ · post/<hash>/ · 404.html
```

| Path | |
|---|---|
| `scripts/lib/notes.mjs` | File-name parsing, and the markdown → HTML pipeline |
| `scripts/build-content.mjs` | Reads the corpus, writes `src/generated/` + `public/` |
| `scripts/prerender.mjs` | Renders every route to static HTML after `vite build` |
| `src/site.js` | Site title, author, avatar, posts per page |
| `src/data.js` | Manifest → post lists, tag tree, pagination, neighbours |
| `src/router.js` | Routes; `titleFor()` sets `<title>` without loading post bodies |
| `src/views/` | One component per section of the sidebar |
| `src/toc.js` | Heading anchors + the sidebar outline, derived from the rendered body |
| `src/components/PostToc.vue` | The outline ("Contents") column, scroll tracking, jumps |
| `src/components/PostCategoryTree.vue` | Category tree beside a post, opened to that post |
| `src/components/SiteSidebar.vue` | Overview card and back-to-top (classic skin) |
| `src/components/CornerButtons.vue` | Corner switches: day/night (and the hidden skin switches) |
| `src/categoryNames.js` | Display names for categories, from `src/data/category-names.txt` |
| `src/styles/` | Layout tokens, note typography, syntax theme; `minimal.css` is the minimal skin |

### Markdown

The pipeline lives in `scripts/lib/notes.mjs` and mirrors
`markdown-rendering/source/markdown.tsx`: `remark-parse`, GFM tables and
checkboxes, `$…$` / `$$…$$` maths via KaTeX, single newlines as `<br>`.
`\[…\]` and `\(…\)` are rewritten to `$…$` before parsing, so half-typed LaTeX
still renders.

Two deliberate deviations from the reference renderer:

- Raw HTML is **kept** (`rehype-raw`) instead of dropped — the notes contain
  `<img>`, `<u>` and `<div align="center">`.
- Code is highlighted with highlight.js using the Tokyo Night Dark theme ported
  verbatim from `markdown-rendering/source/highlight.scss`.

### Search

`Intl.Segmenter` word-segmenting over title, tags and body, indexed in the
browser the first time the Search page is opened; only `public/search.json` is
fetched. Chinese and English both work — a query is segmented the same way, and
matches are scored by inverse document frequency.

### Client-side extras

Copy buttons on code blocks (always shown in full, never folded),
and Mermaid diagrams — the diagram renderer is downloaded only if a page
actually contains one.

### Skins

The site has two looks, chosen by `data-skin` on `<html>`:

- **Minimal** (`html[data-skin='minimal']`, `src/styles/minimal.css`) — the
  look every reader gets. A single white sheet after the Claude Code docs: the
  site name over its motto in a sticky bar across the top; on the left the
  menu, or on a post the category tree opened to that post; the article in
  the middle; on the right the outline ("Contents"), every level unfolded,
  current section darkened. The only corner button is day/night.
  Headings are numbered 1, 1.1, 1.1.1 (references headings excepted); a note
  containing `<div title="no-number"></div>` is not numbered at all, and the
  Typora theme `qxz-idx.css` honours the same marker.
- **Classic** (no `data-skin`) — the earlier hexo-theme-next (Pisces/Gemini)
  look: grey page, cards, a brand + menu card and overview card on the left,
  the outline card on the right, and an optional full-screen background
  picture (`public/background.jpg`) behind translucent cards.

**The classic skin and the background picture are switched off, not
removed.** Their corner buttons are hidden and the reader's stored choice is
ignored while `skinSwitch` is `false` in `src/site.js` *and* `SKIN_SWITCH` is
`false` in the inline script in `index.html` (the two must agree — the script
runs before the app to avoid a flash). Set both to `true` to bring back the
skin switch (minimal stays the default; choosing classic is remembered under
`localStorage.look`) and, in the classic skin, the background-picture switch.
All the classic CSS (`src/styles/base.css`) and components are still in use
underneath — the minimal skin is written as overrides on top of them — so
nothing needs restoring.

Night mode works in both skins and is remembered in `localStorage.theme`.

## Notes on the build

- Route output is deterministic: a post's URL is a 6-character hash of its path
  relative to `notes/`, so renaming or moving a note is the only thing that
  changes its link.
- The build fails loudly on an unreadable note, but a note with a missing or
  malformed header is reported and skipped.
- `dist/` is roughly the size of the corpus, because the notes are image-heavy
  and every referenced image is copied. It is not committed.
