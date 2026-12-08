# proactivity-paradox.github.io

Website for **ProDox — The Proactivity Paradox: Rethinking Initiative, Agency, and Control in Human–AI Interactions**, a workshop at CHI 2027.

Plain static site for GitHub Pages: `index.html` + `assets/css/style.css` + `assets/js/paradox.js` (hero starfield, the paradox demo: one calendar scenario at four levels of AI initiative, and the registration countdown) + `assets/js/site.js` (past-deadline strike-through, nav highlighting, back-to-top, fade-in on scroll), no build step.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Updating

- **Organizer photos:** see [`images/organizers/README.md`](images/organizers/README.md).
- **Hero background:** a faded Pittsburgh night skyline (public domain); source in [`images/hero/README.md`](images/hero/README.md).
- **Coming soon:** sections without confirmed details show a single `class="soon"` note (participant dates, submission instructions, keynote speakers). Replace each note when the details are final: `grep -n 'class="soon' index.html`.
