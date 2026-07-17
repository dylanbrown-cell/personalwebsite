# Personal Website — Dylan Brown

A personal portfolio site (plain HTML/CSS/JS, no build step). The home page
(`index.html`) covers about, experience, skills, education, achievements,
photos, and contact. Each role in the experience timeline links to a dedicated
**detail page** under `experience/` with a company overview, workflow diagrams,
an in-depth account of the work, and external sources.

## Structure

```
index.html                  Home / single-scroll portfolio
                            (About, Experience, Skills, Education,
                             Service, Additional Projects, Photos, Contact)
experience/                 One detail page per role / activity
  billiontoone.html
  tushir-singh-lab.html
  scripps-pandit.html       Scripps — Digital Medicine (Summer 2025)
  scripps-ward.html         Scripps — Vaccine Research (Summer 2024)
  handshake-ai.html
  express-diesel.html
  tapnit-tech.html
  partners-in-health.html   Founder, PIH Engage (Service)
css/style.css               All styling (light + dark themes via [data-theme])
js/main.js                  Theme toggle, mobile nav, scroll-spy, scroll-reveal,
                            scroll-progress bar, back-to-top button
assets/
  resume.pdf                Linked from the hero and footers
  img/                      Web-ready images used across the site
```

## Preview locally

```bash
open index.html
```

Click any **"View full breakdown ↗"** link on an experience card to open that
role's detail page in a new tab.

## Editing content

- Text content lives directly in the HTML — home content in `index.html`,
  per-role content in the matching `experience/*.html`.
- Drop the resume at `assets/resume.pdf`.
- The headshot is `assets/img/headshot.jpg` (until then, an initials circle
  shows automatically).
- Gallery images live in `assets/img/`; originals can be kept in
  `assets/photos/` (gitignored).
- Shared components (workflow flow diagrams, definition callouts, link lists,
  detail-page layout) are defined once in `css/style.css` and reused across all
  detail pages.

## Deploy to GitHub Pages

The repository is `dylanbrown-cell/personalwebsite`. Push to `main`, then in the
GitHub repo: **Settings → Pages → deploy from `main` branch, root folder**.

```bash
git push origin main
```

Because the repo is a project page (not `dylanbrown-cell.github.io`), the site
serves at <https://dylanbrown-cell.github.io/personalwebsite/>. Relative asset
paths (`css/…`, `js/…`, `experience/…`, and `../` from detail pages) are all
project-relative, so they resolve correctly under that subpath.
