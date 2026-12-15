// node scripts/preparar-web.mjs <carpeta-nueva>
// Crea el contenido estático para la raíz del dominio. No lo publica.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'ruta-sur');
const host = readFileSync(join(root, 'CNAME'), 'utf8').trim();
const canonical = 'https://' + host + '/';
const read = file => readFileSync(join(source, file), 'utf8');
const html = read('index.html');
const seo = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));

assert(html.includes('rel="canonical" href="' + canonical + '"'));
assert(html.includes('name="robots" content="index,follow,'));
assert(!html.includes('noindex'));
assert(seo['@graph'].some(item => item['@type'] === 'WebSite' && item.url === canonical));
assert(read('robots.txt').includes('Sitemap: ' + canonical + 'sitemap.xml'));
assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), [canonical]);
for (const [, href] of read('llms.txt').matchAll(/\]\((https:[^)]+)\)/g)) {
  const link = new URL(href);
  if (link.host === host) assert(ids.has(link.hash.slice(1)), 'Sección ausente en la portada ' + href);
}

if (!process.argv[2]) throw Error('Indica una carpeta de salida nueva.');
const output = resolve(process.argv[2]);
mkdirSync(output);
mkdirSync(join(output, 'assets'));
const files = new Map();
function asset(path) {
  const relative = path.replace(/^\.\.\//, '');
  if (files.has(relative)) {
    assert.equal(files.get(relative), path, 'Colisión de recursos ' + path);
  } else {
    copyFileSync(join(source, path), join(output, relative));
    files.set(relative, path);
  }
  return relative;
}

// Se copian solo los recursos de la portada y las licencias de las fuentes.
const resources = /(?:\.\.\/)?(?:assets\/)?[\w.-]+\.(?:webp|png|svg|woff2|jpe?g)\b/g;
function render(file) {
  const content = read(file).replace(resources, (path, offset, text) => {
    if (text[offset - 1] === '/') return path; // URL absoluta de metadatos.
    return asset(path);
  });
  assert(!content.includes('../assets/'), 'Referencia externa en ' + file);
  return content;
}
const page = render('index.html').replace(/(href|src)="((?:\.\.\/)?[\w.-]+\.(?:css|js))"/g,
  (_, attr, file) => {
    const name = file.replace(/^\.\.\//, '');
    writeFileSync(join(output, name), render(file));
    return attr + '="' + name + '"';
  });
for (const path of [html.match(/property="og:image" content="([^"]+)"/)[1],
                    seo['@graph'].find(item => item['@type'] === 'Organization').logo]) {
  assert(path.startsWith(canonical) && files.has(path.slice(canonical.length)), 'Falta el recurso ' + path);
}
asset('../assets/dm-sans-OFL.txt');
for (const name of ['robots.txt', 'sitemap.xml', 'llms.txt']) asset(name);
writeFileSync(join(output, 'index.html'), page);
console.log('Portada verificada para', canonical, 'en', output);
