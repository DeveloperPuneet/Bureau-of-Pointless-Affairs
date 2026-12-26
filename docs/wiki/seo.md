# SEO and search indexing

The project includes descriptive page titles, a search-focused homepage description, social preview metadata, crawlable informational pages, and configurable robots and sitemap endpoints.

## Configure the live domain

The production domain is https://bureau-of-pointless-affairs.onrender.com. The server now uses it as the default, so the sitemap and robots directive work without manually setting an environment variable. If you later connect a custom domain, set `SITE_URL` in the production environment to that exact public HTTPS origin, without a trailing slash. Example:

```text
SITE_URL=https://bureau-of-pointless-affairs.onrender.com
```

The application then serves:

- `/robots.txt`
- `/sitemap.xml`

The sitemap lists the homepage, About, Privacy, Terms, Contact and Accessibility pages. The generator is interactive, so search engines should be directed toward useful explanatory content rather than parameterized or generated permit URLs.

## Google Search Console

1. Add the exact live domain or URL-prefix property in Google Search Console.
2. Verify ownership using one of Google's offered verification methods.
3. Submit `https://your-real-domain.example/sitemap.xml`.
4. Inspect the homepage and request indexing after deployment.
5. Check the Pages/Indexing report for crawl errors and excluded URLs.

Indexing and ranking are controlled by Google. A sitemap and metadata help discovery but cannot guarantee indexing, a particular ranking or immediate results.

## Content quality

Publish useful, original descriptions of the generator, custom activities, downloadable certificate formats and the fictional nature of the project. Avoid keyword stuffing, fake reviews, fabricated backlinks or misleading government claims. Keep each page useful to visitors first.
