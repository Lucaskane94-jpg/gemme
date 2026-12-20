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

// Su Google il titolo si taglia oltre ~60 caratteri: il nome si aggiunge solo se ci sta
const SUFFIX = ' | Gianmarco Monaco';
const seoTitle = t => (t + SUFFIX).length <= 60 ? t + SUFFIX : t;

// Legge larghezza e altezza di PNG, JPEG e WebP senza dipendenze
function imageSize(src) {
  try {
    const b = fs.readFileSync(path.join(OUTPUT_DIR, decodeURI(src.split('?')[0])));
    if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
      const k = b.toString('latin1', 12, 16);
      if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      if (k === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
      if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1]; }
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2, rot = false; // rot: foto da telefono ruotata via EXIF
      while (i < b.length - 9) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m === 0xff) { i++; continue; }
        if (m === 0xe1 && b.toString('latin1', i + 4, i + 8) === 'Exif') {
          const o = i + 10, le = b.toString('latin1', o, o + 2) === 'II';
          const r16 = p => le ? b.readUInt16LE(p) : b.readUInt16BE(p);
          const d = o + (le ? b.readUInt32LE(o + 4) : b.readUInt32BE(o + 4));
          for (let n = 0; n < r16(d); n++) if (r16(d + 2 + n * 12) === 0x112) rot = r16(d + 10 + n * 12) >= 5;
        }
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { const w = b.readUInt16BE(i + 7), h = b.readUInt16BE(i + 5); return rot ? [h, w] : [w, h]; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch (e) { /* immagine non trovata: nessuna dimensione */ }
  return null;
}
const sizeAttrs = src => { const s = imageSize(src); return s ? ` width="${s[0]}" height="${s[1]}"` : ''; };
// Dimensioni (niente salti di layout) e caricamento differito per le immagini nel testo
const slugify = s => s.replace(/<[^>]+>/g, '').replace(/&[^;]+;/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Ancore su h2/h3 e, dove il testo contiene [[indice]], un indice degli argomenti
function anchorsAndToc(html) {
  const used = {}, list = [];
  html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, l, inner) => {
    let id = slugify(inner) || 'sezione'; used[id] = (used[id] || 0) + 1; if (used[id] > 1) id += '-' + used[id];
    list.push({ l, id, text: inner.replace(/<[^>]+>/g, '') });
    return `<h${l} id="${id}">${inner}</h${l}>`;
  });
  const toc = () => '<details class="toc"><summary>Indice dell\'articolo</summary><ul>' + list.map(h => `<li class="toc-${h.l}"><a href="#${h.id}">${h.text}</a></li>`).join('') + '</ul></details>';
  return html.replace(/<p>\[\[indice\]\]<\/p>/, toc);
}
const enhanceImages = html => html.replace(/<img src="(\/images\/[^"]+)"/g,
  (_, src) => `<img src="${src}"${sizeAttrs(src)} loading="lazy" decoding="async"`);

// Configure marked for clean HTML
marked.setOptions({ breaks: true, gfm: true });

const posts = [];

fs.readdirSync(POSTS_DIR).forEach(file => {
  if (!file.endsWith('.md')) return;

  const raw     = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
  const { data, content } = matter(raw);
  const slug     = file.replace('.md', '');
  const category = data.category || '';
  const html    = anchorsAndToc(enhanceImages(marked.parse(content || '')));
  const date    = data.date ? new Date(data.date).toLocaleDateString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
  const dateISO = data.date ? new Date(data.date).toISOString().split('T')[0] : '';
  const modISO  = data.updated ? new Date(data.updated).toISOString().split('T')[0] : dateISO;
  const image   = data.image || '';
  const desc    = data.description || '';
  const title   = data.title || 'Articolo';
  // il codice non conta nel tempo di lettura
  const words   = String(content || '').replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length;
  const readMin = Math.max(1, Math.round(words / 200));
  const imgUrl  = image ? BASE + encodeURI(image) : BASE + DEFAULT_OG;
  const size    = image ? imageSize(image) : null;
  const person  = { '@type': 'Person', '@id': `${BASE}/#person`, name: 'Gianmarco Monaco', url: `${BASE}/`, sameAs: ['https://www.linkedin.com/in/gianmarco-m-58ba71167/'] };
  const posting = {
    '@type': 'BlogPosting', '@id': `${BASE}/${slug}.html#article`,
    headline: title, description: desc,
    image: size ? { '@type': 'ImageObject', url: imgUrl, width: size[0], height: size[1] } : imgUrl,
    datePublished: dateISO || undefined, dateModified: modISO || undefined,
    inLanguage: 'it-IT', wordCount: words, keywords: category || undefined,
    mainEntityOfPage: `${BASE}/${slug}.html`,
    author: person, publisher: person
  };
  const jsonld = { '@context': 'https://schema.org', '@graph': [posting, {
    '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE}/blog.html` },
      { '@type': 'ListItem', position: 3, name: title }
    ] }] };

  // Generate full HTML page from template
  let page = TEMPLATE
    .replace(/{{SEO_TITLE}}/g,   seoTitle(title))
    .replace(/{{TITLE}}/g,       title)
    .replace(/{{DESCRIPTION}}/g, desc)
    .replace(/{{DATE}}/g,        date)
    .replace(/{{DATE_ISO}}/g,    dateISO)
    .replace(/{{SLUG}}/g,        slug)
    .replace(/{{IMAGE}}/g,       image)
    .replace(/{{CATEGORY}}/g,    category)
    .replace(/{{CATEGORY_TAG}}/g, category ? `<span class="card-tag" style="margin-right:8px">${category}</span>` : '')
    .replace(/{{CONTENT}}/g,     () => html)
    .replace(/{{CANONICAL}}/g,   `${BASE}/${slug}.html`)
    .replace(/{{READING_TIME}}/g, String(readMin))
    .replace('{{JSONLD}}', `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>`);

  // Hero image block
  const imgBlock = image
    ? `<img src="${image}" alt="${esc(data.image_alt || title)}" class="post-hero-img"${sizeAttrs(image)} fetchpriority="high">`
    : '';
  page = page.replace('{{IMAGE_BLOCK}}', imgBlock);

  // OG image meta
  const ogImg = `<meta property="og:image" content="${esc(imgUrl)}">\n  <meta name="twitter:image" content="${esc(imgUrl)}">`;
  const ogExtra = (size ? `\n  <meta property="og:image:width" content="${size[0]}">\n  <meta property="og:image:height" content="${size[1]}">` : '')
    + (dateISO ? `\n  <meta property="article:published_time" content="${dateISO}">\n  <meta property="article:modified_time" content="${modISO}">` : '');
  page = page.replace('{{OG_IMAGE}}', () => ogImg + ogExtra);

  fs.writeFileSync(path.join(OUTPUT_DIR, `${slug}.html`), page);
  console.log(`✓ Generated ${slug}.html`);

  posts.push({ slug, title, description: desc, date: dateISO, updated: modISO === dateISO ? undefined : modISO, image, category });
});

// Sort by date descending
posts.sort((a, b) => new Date(b.date) - new Date(a.date));

// Write index JSON for blog.html to consume
fs.writeFileSync(INDEX_OUTPUT, JSON.stringify(posts, null, 2));
console.log(`✓ Generated posts-index.json (${posts.length} posts)`);

// Elenco articoli scritto direttamente in blog.html: subito visibile e leggibile da Google
const BLOG = path.join(OUTPUT_DIR, 'blog.html');
const fmt = d => d ? new Date(d).toLocaleDateString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
const cards = posts.map((p, i) => `        <a class="post-card" href="${encodeURI(p.slug)}.html">` +
  (p.image ? `<img class="post-card-img" src="${esc(encodeURI(p.image))}" alt=""${sizeAttrs(p.image)} ${i === 0 ? 'fetchpriority="high" ' : i < 3 ? '' : 'loading="lazy" '}decoding="async">` : '<div class="post-card-img-placeholder">&#10022;</div>') +
  `<div class="post-card-body"><span class="post-card-date">${fmt(p.date)}</span><h2 class="post-card-title">${esc(p.title)}</h2>` +
  (p.description ? `<div class="post-card-desc">${esc(p.description)}</div>` : '') +
  '<span class="post-card-read">Leggi &#8594;</span></div></a>').join('\n');
const blogHtml = fs.readFileSync(BLOG, 'utf8');
const blogNew = blogHtml.replace(/(<!-- POSTS:START[^>]*-->)[\s\S]*?(\s*<!-- POSTS:END -->)/, (_, s, e) => `${s}\n      <div id="posts" class="blog-grid">\n${cards}\n      </div>${e}`);
if (blogNew === blogHtml && !blogHtml.includes('POSTS:START')) throw new Error('blog.html: segnaposto POSTS mancanti');
fs.writeFileSync(BLOG, blogNew);
console.log(`✓ Updated blog.html (${posts.length} cards)`);

// Generate sitemap.xml automatically
const sitemapUrls = [
  { loc: `${BASE}/`, priority: '1.0' },
  { loc: `${BASE}/blog.html`, priority: '0.8' },
  { loc: `${BASE}/svelo/`, priority: '0.8' },
  { loc: `${BASE}/svelo/privacy.html`, priority: '0.3' },
  ...posts.map(p => ({ loc: `${BASE}/${p.slug}.html`, priority: '0.7', lastmod: p.updated || p.date }))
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
