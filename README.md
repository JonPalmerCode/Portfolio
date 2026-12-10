# Jonathan Palmer — portfolio

A branching map of the tools and games I build with AI, with live demos.
Live at https://jonathan-palmer-portfolio.vercel.app

## Adding a project

Everything on the map comes from `src/data/projects.json`. Copy an entry in `projects` and change it:

| Field | What to put |
| --- | --- |
| `id` | short unique name, lowercase with dashes (`my-new-tool`) |
| `branch` | `work`, `games` or `misc` |
| `title`, `summary` | name and one line on what it is |
| `demo` | `/demos/my-new-tool/` (files go in `public/demos/my-new-tool/index.html`) or a full `https://` link |
| `thumbnail` | `/thumbs/my-new-tool.png` (put the image in `public/thumbs/`), used when there's no live preview |
| `status` | `live` or `soon` |
| `writeup` | `problem`, `what` and `how`, a sentence or two each |

Save, commit and push: Vercel rebuilds and the new node appears on the map.
Anything in `[square brackets]` shows in red on the site as a placeholder still to fill in.
The About me sections live in the same file under `about`.

## Running it locally

```
npm install
npm run dev
```
