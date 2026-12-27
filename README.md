# demo

Website redesign concept for Refresh IV Lounge. Not the live website.

- `index.html` is the whole site in one file. GitHub Pages serves it from the `main` branch.
- `src/` holds the editable CSS, JavaScript, photos and fonts. After a change, run `python3 src/build.py` to rebuild `index.html`.
- Search engines are told not to index the demo.

## Shane Cheng, Bay Area Homes

`shane-cheng/` is a second concept: a homepage redesign for a Bay Area REALTOR®. Not the live website.

- Served at `/demo/shane-cheng/`. Plain HTML, CSS and JavaScript, with no build step.
- The forms open the visitor's email app. The support chat is scripted and sends nothing.
