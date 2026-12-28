// CLAUDE.md kurallarının otomatik denetlenebilen kısmı. Kullanım: node scripts/seo-check.mjs
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const errors = [];
const root = existsSync('public') ? 'public' : '.'; // site köküne giden statik dosyalar
const spa = existsSync('src/main.tsx'); // h1 React tarafından çizilir
const read = (f) => readFileSync(f, 'utf8');
const need = (ok, file, msg) => ok || errors.push(`${file}: ${msg}`);

for (const f of ['llms.txt', 'robots.txt']) need(existsSync(join(root, f)), join(root, f), 'dosya yok');
const llms = existsSync(join(root, 'llms.txt')) ? read(join(root, 'llms.txt')) : '';
need(/^# \S/.test(llms), 'llms.txt', '"# Başlık" ile başlamalı');

const base = existsSync('sitemap.xml') && read('sitemap.xml').match(/<loc>(https?:\/\/[^/]+)/)?.[1];
const pages = globSync('**/*.html', { exclude: (f) => /(^|\/)(node_modules|dist|build)$/.test(f) });
need(pages.length, '.', 'HTML sayfası bulunamadı');
const titles = new Map();

for (const f of pages) {
  const html = read(f).replace(/<!--[\s\S]*?-->/g, '');
  if (/http-equiv="refresh"/i.test(html)) continue; // yönlendirme sayfası
  const meta = (k) => html.match(new RegExp(`<meta\\s+(?:name|property)="${k}"\\s+content="([^"]*)"`, 'i'))?.[1] ?? '';

  need(/<html[^>]+lang="\w/.test(html), f, 'html lang yok');
  need(/width=device-width/.test(meta('viewport')), f, 'mobil viewport yok');
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1].trim() ?? '';
  need(title.length >= 10 && title.length <= 65, f, `title 10-65 karakter olmalı (${title.length})`);
  need(!titles.has(title), f, `title ${titles.get(title)} ile aynı`);
  titles.set(title, f);
  const desc = meta('description').length;
  need(desc >= 70 && desc <= 160, f, `description 70-160 karakter olmalı (${desc})`);
  for (const k of ['og:title', 'og:description', 'og:type']) need(meta(k), f, `${k} yok`);
  if (!spa) need((html.match(/<h1[\s>]/g) ?? []).length === 1, f, 'tam bir h1 olmalı');
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    need(/\balt="/.test(img), f, `alt yok: ${img}`);
    need(/\bwidth=/.test(img) && /\bheight=/.test(img), f, `boyut yok: ${img}`);
    const src = img.match(/\bsrc="([^":]+)"/)?.[1];
    const path = src && join(src.startsWith('/') ? '.' : join(f, '..'), src);
    if (path) need(existsSync(path) && statSync(path).size <= 300_000, f, `görsel yok veya 300 KB üstü: ${src}`);
  }

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  need(blocks.length, f, 'JSON-LD yok');
  for (const [, json] of blocks) {
    try {
      const d = JSON.parse(json);
      need(/schema\.org/.test(d['@context']) && (d['@type'] || d['@graph']), f, 'JSON-LD @context/@type eksik');
    } catch (e) {
      errors.push(`${f}: JSON-LD bozuk: ${e.message}`);
    }
  }

  if (base) {
    const url = `${base}/${f.replace(/(^|\/)index\.html$/, '$1')}`;
    need(html.includes(`<link rel="canonical" href="${url}"`), f, `canonical ${url} olmalı`);
    need(/^https:/.test(meta('og:image')), f, 'og:image tam adres olmalı');
    need(read('sitemap.xml').includes(`<loc>${url}</loc>`), f, 'sitemap.xml içinde yok');
    need(llms.includes(`(${url})`), f, 'llms.txt içinde yok');
  }
}

for (const e of errors) console.error(`HATA ${e}`);
console.log(errors.length ? `${errors.length} hata` : `Tamam: ${pages.length} HTML dosyası denetlendi`);
process.exit(errors.length ? 1 : 0);
