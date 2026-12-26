# Development and self-hosting

## Requirements

- Node.js 20+
- npm

## Setup

```sh
git clone https://github.com/DeveloperPuneet/Bureau-of-Pointless-Affairs.git
cd Bureau-of-Pointless-Affairs
npm install
npm run dev
```

Open http://localhost:3000.

## Commands

- `npm start` — production server
- `npm run dev` — development server with watch mode
- `npm test` — unit tests
- `npm run check` — syntax checks

## Environment variables

- `PORT` — HTTP port (default 3000)
- `NODE_ENV=production` — production security and caching behavior
- `TRUST_PROXY=1` — only when deployed behind exactly one trusted reverse proxy
- `SITE_URL=https://your-domain.example` — public HTTPS origin used to publish the XML sitemap and Sitemap directive in robots.txt

## Architecture

- `server.js` — Express application, security headers, API, sitemap and robots endpoints
- `src/permit.js` — validation and stateless novelty permit generation
- `public/index.html` — website and application form
- `public/js/app.js` — browser interactions, PNG and print-to-PDF actions
- `public/css/styles.css` — responsive UI and print stylesheet
- `test/permit.test.js` — permit validation tests

Please read CONTRIBUTING.md and CODE_OF_CONDUCT.md before contributing.
