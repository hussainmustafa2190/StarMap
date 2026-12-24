# Learning Star Map

A personal learning website: every topic is a star you light once it clicks. Built with React and Vite, and compiled into one self-contained `index.html`.

## What's inside

- `src/data.js`: the topics, YouTube links, prerequisites and the suggested route. Edit this to add stars or videos.
- `src/store.js`: everything the page remembers (lit stars, revisits, notes, links, calendar) and the logic for picks and revisits.
- `src/sync.js`: saving to Firebase with Google sign-in.
- `src/App.jsx`, `src/Topics.jsx`, `src/Sections.jsx`, `src/Sky.jsx`, `src/ui.jsx`: the website.
- `src/figures.js`: the real constellation shapes for the sky, one per subject, in month order from December. Credits are in `public/THIRD-PARTY.txt`.
- `src/styles.css`: the moonlit theme.

## Run it on your computer

```
npm install
npm run dev
```

## How it goes live

The repo holds the React source. When you commit, GitHub Actions (`.github/workflows/deploy.yml`) installs the packages, runs the build and publishes the result to GitHub Pages. Browsers can't run `.jsx` files directly, so the build turns them into plain HTML, CSS and JavaScript first.

One-time setup: in the repo, open Settings, then Pages, and set Source to "GitHub Actions".

## Build it yourself (optional)

```
npm run build
```

This writes `dist/index.html`, one self-contained file with the whole site in it.

Your saved data uses the same keys and records as the older single-file version, so nothing is lost when you switch.
