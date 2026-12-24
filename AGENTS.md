# Portfolio Notes

- Portfolio site: `index.html`, `css/styles.css`, `js/main.js`, `assets/`, `resume.pdf`.
- Backend: `server.py` serves the static site and handles `POST /api/contact`.
- Contact email uses SMTP via environment variables or `.env` (see `.env.example`). Never commit `.env`.
- No package dependencies; Python standard library only.
- Run locally with `python server.py` from the repo root.
- JS syntax check: `node --check js/main.js`.
- `resume.pdf` is linked directly for resume downloads.
