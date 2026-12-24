# Raunak Dey | Portfolio

Personal portfolio website for an Application Security Engineer (AppSec, Cloud Security, IAM).
A static site with no build step. Portfolio and recruiter CV content are maintained in separate JSON files.

**Live site:** https://portfolio-raunak-alpha.vercel.app

## Features

- Left sidebar navigation on desktop, top bar with a menu button on mobile
- Follows the system light/dark theme by default, with a small icon to switch (system, light, dark) that remembers your choice
- Typing effect in the hero, animated section titles, scroll progress bar, cursor glow on cards
- Command palette: press `Ctrl K` (or `Cmd K`) to jump to any section or open a link
- Project filter by tag
- Certifications grouped into expandable cards, each with issuer, dates and an image
- Awards and appreciation section with tabs for each group
- Compact recruiter CV view as the default, with the full portfolio at `/?view=fp`
- Resume button (opens in a new tab) with a download icon
- Contact form using Web3Forms with hCaptcha and a honeypot field, submitted without leaving the page
- Respects `prefers-reduced-motion`
- Fully responsive

## Tech stack

HTML, CSS and vanilla JavaScript. No frameworks and no build tools.
Fonts: Inter and JetBrains Mono (Google Fonts). Hosted on Vercel.

## Project structure

```
.
├── index.html
├── README.md
└── extras
    ├── css
    │   └── styles.css
    ├── js
    │   └── main.js
    ├── data
    │   ├── content.json      <- full portfolio content
    │   ├── content2.json     <- compact recruiter CV content
    │   └── resume.pdf        <- resume shown on the site
    └── img
        ├── work1.jpg ...     <- project images
        ├── certs/            <- certificate images
        └── awards/           <- award images
```

Edit `content.json` for the full portfolio and `content2.json` for the compact CV view. The compact CV is the default view; use `/?view=fp` for the full portfolio or switch with the header button.

## Run locally

The page loads `content.json` with `fetch`, so it must be served over HTTP. Opening `index.html` by double-clicking will not work.

1. Clone the repo
   ```
   git clone git@github.com:puredevrk/portfolio_raunak.git
   cd portfolio_raunak
   ```
2. Open the folder in VS Code and start the **Live Server** extension, or run any static server, for example:
   ```
   python -m http.server 5500
   ```
3. Visit `http://localhost:5500`

## Updating content

Everything is in `extras/data/content.json`.

| Field | What it controls |
| --- | --- |
| `name`, `logo`, `email` | Name, sidebar logo text, public email |
| `formKey` | Web3Forms access key for the contact form |
| `resume` | Path to the resume PDF (for example `extras/data/resume.pdf`) |
| `roles` | Lines cycled by the typing effect |
| `tagline` | Sentence under the hero title |
| `whoami` | Terminal-style summary in the About section |
| `about` | About paragraphs |
| `links` | Social links (shown in the sidebar and the command palette) |
| `skills` | Skill groups and their items |
| `projects` | Project cards |
| `certs` | Certification groups, plus plain link cards |
| `awards` | Award groups (each group becomes a tab) |

### Add a project

Add one object to `projects`. `image` and `link` are optional; without them the card shows text only.

```json
{ "title": "Project name", "desc": "One-line description.", "tags": ["Python", "Security"], "image": "extras/img/project.jpg", "link": "https://github.com/..." }
```

### Add a certification

Add an item inside a group in `certs`. An empty `expires` shows as "No expiry".

```json
{ "name": "Certificate name", "issuer": "Issuer", "issued": "Mon YYYY", "expires": "", "image": "extras/img/certs/file.jpg" }
```

### Add an award

Add an item inside a group in `awards`, or add a new group to get a new tab.

```json
{ "title": "Award name", "issuer": "Deloitte", "date": "Mon YYYY", "desc": "What you did and the impact.", "image": "extras/img/awards/file.jpg" }
```

### Image tips

- Use `.jpg` or `.png`, about 1200px wide and under 300 KB
- Use lowercase file names without spaces
- File names are case-sensitive on Vercel, so `Award.JPG` and `award.jpg` are different files
- Remove client names and confidential details before adding any image

## Contact form

The form posts to [Web3Forms](https://web3forms.com) and includes hCaptcha plus a hidden `botcheck` honeypot field.
The access key is public by design. Domain restriction is a paid Web3Forms feature, so the captcha and honeypot handle spam instead.

## Deployment

The site is deployed on Vercel as a static site with no configuration needed.

- Every push to `main` redeploys the live site
- Every other branch gets its own preview link, so work on a branch such as `redesign` and merge when ready

```
git checkout -b redesign
git add .
git commit -m "describe your change"
git push -u origin redesign
```

## License

All rights reserved. Personal portfolio; please do not copy the content, images or resume.
