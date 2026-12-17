const fs   = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const POSTS_DIR    = path.join(__dirname, '..', 'posts');
const OUTPUT_DIR   = path.join(__dirname, '..');
const TEMPLATE     = fs.readFileSync(path.join(__dirname, 'post-template.html'), 'utf8');
const INDEX_OUTPUT = path.join(__dirname, '..', 'posts-index.json');
const BASE = 'https://www.gianmarcomonaco.org';
const DEFAULT_OG = '/images/og/og-default.png';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Configure marked for clean HTML
marked.setOptions({ breaks: true, gfm: true });

const posts = [];

fs.readdirSync(POSTS_DIR).forEach(file => {
  if (!file.endsWith('.md')) return;

  const raw     = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
  const { data, content } = matter(raw);
  const slug     = file.replace('.md', '');
  const category = data.category || '';
  const html    = marked.parse(content || '');
  const date    = data.date ? new Date(data.date).toLocaleDateString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
  const dateISO = data.date ? new Date(data.date).toISOString().split('T')[0] : '';
  const image   = data.image || '';
  const desc    = data.description || '';
  const title   = data.title || 'Articolo';
  const words   = String(content || '').split(/\s+/).filter(Boolean).length;
  const readMin = Math.max(1, Math.round(words / 200));
  const imgUrl  = image ? BASE + encodeURI(image) : BASE + DEFAULT_OG;
  const jsonld  = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: title, description: desc, image: imgUrl,
    datePublished: dateISO || undefined, dateModified: dateISO || undefined,
    inLanguage: 'it-IT', wordCount: words, keywords: category || undefined,
    mainEntityOfPage: `${BASE}/${slug}.html`,
    author: { '@type': 'Person', name: 'Gianmarco Monaco', url: `${BASE}/` },
    publisher: { '@type': 'Person', name: 'Gianmarco Monaco', url: `${BASE}/` }
  };

  // Generate full HTML page from template
  let page = TEMPLATE
    .replace(/{{TITLE}}/g,       title)
    .replace(/{{DESCRIPTION}}/g, desc)
    .replace(/{{DATE}}/g,        date)
    .replace(/{{DATE_ISO}}/g,    dateISO)
    .replace(/{{SLUG}}/g,        slug)
    .replace(/{{IMAGE}}/g,       image)
    .replace(/{{CATEGORY}}/g,    category)
    .replace(/{{CATEGORY_TAG}}/g, category ? `<span class="card-tag" style="margin-right:8px">${category}</span>` : '')
    .replace(/{{CONTENT}}/g,     html)
    .replace(/{{CANONICAL}}/g,   `${BASE}/${slug}.html`)
    .replace(/{{READING_TIME}}/g, String(readMin))
    .replace('{{JSONLD}}', `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>`);

  // Hero image block
  const imgBlock = image
    ? `<img src="${image}" alt="${title}" class="post-hero-img">`
    : '';
  page = page.replace('{{IMAGE_BLOCK}}', imgBlock);

  // OG image meta
  const ogImg = `<meta property="og:image" content="${esc(imgUrl)}">\n  <meta name="twitter:image" content="${esc(imgUrl)}">`;
  page = page.replace('{{OG_IMAGE}}', ogImg);

  fs.writeFileSync(path.join(OUTPUT_DIR, `${slug}.html`), page);
  console.log(`✓ Generated ${slug}.html`);

  posts.push({ slug, title, description: desc, date: dateISO, image, category });
});

// Sort by date descending
posts.sort((a, b) => new Date(b.date) - new Date(a.date));

// Write index JSON for blog.html to consume
fs.writeFileSync(INDEX_OUTPUT, JSON.stringify(posts, null, 2));
console.log(`✓ Generated posts-index.json (${posts.length} posts)`);

// Generate sitemap.xml automatically
const sitemapUrls = [
  { loc: `${BASE}/`, priority: '1.0' },
  { loc: `${BASE}/blog.html`, priority: '0.8' },
  { loc: `${BASE}/svelo/`, priority: '0.8' },
  { loc: `${BASE}/svelo/privacy.html`, priority: '0.3' },
  ...posts.map(p => ({ loc: `${BASE}/${p.slug}.html`, priority: '0.7', lastmod: p.date }))
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

fs.writeFileSync(path.join(OUTPUT_DIR, 'sitemap.xml'), sitemap);
console.log(`✓ Generated sitemap.xml (${sitemapUrls.length} URLs)`);
