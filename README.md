# Paper Trail (working name)

A small offline web app that helps a New York health plan member keep track of a claim or prior-authorization denial:
guided intake, NY appeal deadlines with sources, fill-in drafts, an evidence log, and a library of documented patterns.

- Plain HTML/CSS/JS. No build step, no server, no tracking.
- All data stays in the browser (localStorage). Export/Import uses a JSON file.
- All paths are relative, so it works from any subpath (e.g. `/papertrail/` on GitHub Pages).
- Information, not legal advice.

## Run locally

    python3 -m http.server 8000
    # open http://localhost:8000/

## Test

    node tests/deadlines.test.cjs

## Files

- `index.html` - app shell
- `js/deadlines.js` - NY/federal deadline rules (pure functions, with source links)
- `js/tactics.js` - pattern library seed (verbatim, dated quotes; staff names replaced with labels)
- `js/templates.js` - draft templates
- `js/app.js` - screens, storage, export/import
- `css/style.css`, `sw.js` (offline cache), `manifest.webmanifest`, `icons/`
- `screens/` - screenshots (sample data only)
