# Personal Website — Dylan Brown

A single-page personal site (plain HTML/CSS/JS, no build step) covering about, experience, education, achievements, photos, and contact.

## Preview locally

```bash
open index.html
```

## Filling in content

All placeholder text is wrapped in `[square brackets]` inside `index.html` — search for `[` to find everything that needs replacing. Also:

- Drop your resume at `assets/resume.pdf`
- Drop your headshot at `assets/headshot.jpg` (until then, an initials circle shows automatically)
- Add gallery images to `assets/photos/` and swap the placeholder tiles in the Photos section (or delete that section)
- Replace the LinkedIn `href="#"` links and `mailto:you@example.com` addresses (they appear in both the hero and the contact section)

## Deploy to GitHub Pages

```bash
gh repo create dylanbrown-cell.github.io --public --source . --push
```

Then in the GitHub repo: Settings → Pages → deploy from `main` branch, root folder. The site serves at <https://dylanbrown-cell.github.io>.
