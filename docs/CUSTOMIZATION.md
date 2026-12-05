# Customize the portfolio

The site is a static HTML, CSS, and JavaScript project. It needs no package install, build step, API key, or backend. Open `index.html` directly for a quick visual check, or run a local static server from the repository root:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. ES modules work from a local HTTP server; browsers may block them when opened as a `file://` URL.

## Public content

`js/config.js` is the content configuration. It contains only information approved for this public portfolio. Edit the existing confirmed values there when they change. Keep unavailable or unapproved data empty; do not add disabled/private fields as a reminder.

- `name`, `status`, `university`, `graduation`, `website`, and `github` update the portfolio identity and education card.
- `skills` is empty until specific skills have been approved. If adding entries, use `{ name, category }`; do not invent proficiency ratings or years of experience.
- `projects` and `approvedRepositories` are empty. If adding an approved project, use `{ title, description, category, tags, repository, demo }` and leave unavailable links empty. Do not add project names, descriptions, results, datasets, or repository URLs without manual approval.
- `researchInterests` describes broad interests only; it is not evidence of research or expertise.
- `resume`, `email`, and `photo` remain empty until their owners approve a public file or detail.
- `demonstrationMode` controls whether the clearly labeled example gallery is shown.

The current demonstration cards are intentionally presentation examples, not claims about completed work. Their visualizations use abstract examples; the lab generates its data in the browser. Preserve the "Synthetic Data — Demonstration Only" labels and do not replace synthetic charts with project data.

## Appearance and behavior

Edit design tokens, dark/light themes, responsive layouts, and reduced-motion behavior in `css/style.css`. The interface defaults to dark mode; a visitor's choice is stored locally in their browser.

The scientific hero illustration is drawn with Canvas in `js/main.js`. Lab examples and their controls are implemented in `js/lab.js`; module-specific controls should remain functional and mathematically valid. Add no external library unless it is needed and reviewed.

## GitHub Pages

The repository root is ready for GitHub Pages deployment. No build command is required. Commit reviewed, public-safe changes to the deployment branch and allow the repository's Pages workflow to publish them. Verify the deployed page and links after deployment.

## Known limitations

- The skills and resume sections are intentionally unavailable because no approved skills list or resume was provided.
- Project cards are labeled visual demonstrations. The project configuration is empty and no real project/repository integration is enabled.
- Lab charts use browser-generated synthetic data and do not persist generated values.
- Fonts use installed system fonts and fallbacks; no remote font service is called.
