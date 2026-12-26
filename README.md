# Bureau of Pointless Affairs 🏛️

**The official office for unofficial nonsense.** Generate novelty permits for harmless everyday activities, because apparently even doing nothing deserves paperwork.

> **Important:** This is an independent fictional satire and entertainment project. It is not a government body, has no government affiliation or authority, and its generated permits have no legal effect. They do not grant permissions, rights, exemptions, licences or official status.

![Project status](https://img.shields.io/badge/status-community%20project-315b50)
![Node](https://img.shields.io/badge/Node.js-20%2B-315b50)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- Responsive, calm administrative-inspired interface.
- Stateless novelty permit generation.
- Download a generated novelty certificate as a high-resolution PNG or print-ready PDF.
- No user accounts, login, database or application-level permit storage.
- About, Privacy, Terms, Contact and Accessibility pages.
- Express security headers, request limits, validation and rate limiting.
- Tests, GitHub Actions CI, issue templates and contribution guidance.

## Project wiki

See the [project wiki](docs/wiki/README.md) for the overview, generator guide, privacy and generation details, development notes, and SEO checklist.

## Requirements

- Node.js 20 or later
- npm

## Run locally

```bash
git clone https://github.com/DeveloperPuneet/Bureau-of-Pointless-Affairs.git
cd Bureau-of-Pointless-Affairs
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For production:

```bash
npm start
```

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Express server |
| `npm run dev` | Start with Node watch mode |
| `npm test` | Run unit tests |
| `npm run check` | Check JavaScript syntax |

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | unset | Set to `production` for production headers and static caching |
| `TRUST_PROXY` | `0` | Set to `1` only behind one trusted reverse proxy |\n| `SITE_URL` | unset | Public HTTPS origin, e.g. `https://example.com`; enables the XML sitemap and sitemap reference in robots.txt |

Do not enable proxy trust unless your deployment topology requires it.

## Privacy and data handling

The application does not use accounts, cookies for tracking, an application database or persistent permit storage. Form fields are sent to the server to validate and generate a response, then discarded by application code. Share links encode permit details in the URL; anyone with the link can read them, and the query string may be included in hosting-provider access logs. Hosting providers may independently retain technical access/security logs such as IP addresses and request metadata. The site currently loads fonts from Google Fonts; see [Privacy Policy](public/privacy.html) for details.

## Project structure

```text
.
├── public/                 # Static pages, styles, browser JavaScript
│   ├── css/styles.css
│   ├── js/app.js
│   ├── index.html
│   └── *.html              # Legal and information pages
├── src/permit.js           # Stateless permit validation and generation\n├── docs/wiki/              # Project wiki and contributor documentation
├── test/permit.test.js
├── .github/                # CI, issue and pull request templates
├── server.js
└── package.json
```

## Deployment

Deploy to any Node.js hosting provider that supports Node 20+. Set the start command to `npm start` and configure `NODE_ENV=production`. If the host runs behind a reverse proxy, configure `TRUST_PROXY=1` only when exactly one trusted proxy is in front of the app. Configure HTTPS at the hosting layer.

The `/health` endpoint returns a small health-check response.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), follow the [Code of Conduct](CODE_OF_CONDUCT.md), and report vulnerabilities using [SECURITY.md](SECURITY.md).

## License

The source code is licensed under the [MIT License](LICENSE).

---

Made for harmless nonsense. **No authority. No legal effect. Just pointless fun.**
