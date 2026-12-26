const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { validatePermit } = require('./src/permit');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const SITE_URL = String(process.env.SITE_URL || '').replace(/\/+$/, '');

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "https://fonts.googleapis.com"],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      connectSrc: ["'self'"],
      upgradeInsecureRequests: isProduction ? [] : null
    }
  },
  crossOriginEmbedderPolicy: false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
app.use(express.json({ limit: '8kb', strict: true }));
app.use(express.urlencoded({ extended: false, limit: '8kb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'The Department is overwhelmed. Please try again shortly.' }
});

app.use('/api', apiLimiter);
app.use('/api/permit', (req, res, next) => {
  if (req.method !== 'POST') return res.set('Allow', 'POST').status(405).json({ error: 'Method not allowed.' });
  next();
});

app.post('/api/permit', (req, res) => {
  const result = validatePermit(req.body || {});
  if (!result.ok) return res.status(400).json({ error: result.error });
  res.set('Cache-Control', 'no-store');
  res.json({ permit: result.permit, notice: 'Fictional permit. Not an official document or authorization.' });
});

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'Bureau of Pointless Affairs' }));

const publicPages = ['/', '/about.html', '/privacy.html', '/terms.html', '/contact.html', '/accessibility.html'];
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}`);
    (SITE_URL ? 'Sitemap: ' + SITE_URL + '/sitemap.xml\\n' : ''));
});
app.get('/sitemap.xml', (_req, res) => {
  if (!SITE_URL || !SITE_URL.startsWith('https://')) {
    return res.status(503).type('text/plain').send('Set SITE_URL to your public HTTPS website URL to publish the sitemap.');
  }
  const urls = publicPages.map((page, index) =>
    '<url><loc>' + SITE_URL + page + '</loc><changefreq>' + (index === 0 ? 'weekly' : 'monthly') +
    '</changefreq><priority>' + (index === 0 ? '1.0' : '0.5') + '</priority></url>'
  ).join('');
  res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + '</urlset>');
});
app.use(express.static(path.join(__dirname, 'public'), {
  extensions: ['html'],
  maxAge: isProduction ? '1h' : 0,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  }
}));

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error: 'Please send valid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That request is far too substantial for this office.' });
  res.status(500).json({ error: 'An administrative hiccup occurred. Please try again.' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Bureau open at http://localhost:${PORT}`));
}
module.exports = app;