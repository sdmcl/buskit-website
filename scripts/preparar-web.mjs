// node scripts/preparar-web.mjs <carpeta-nueva>
// Crea el contenido estático para la raíz del dominio. No lo publica.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'ruta-sur');
const host = readFileSync(join(root, 'CNAME'), 'utf8').trim();
const canonical = 'https://' + host + '/';
const read = file => readFileSync(join(source, file), 'utf8');
const html = read('index.html');
const seo = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));

assert.equal(host, 'www.bus-kit.com');
assert(html.includes('rel="canonical" href="' + canonical + '"'));
assert(html.includes('name="robots" content="index,follow,'));
assert(!html.includes('noindex'));
assert(seo['@graph'].some(item => item['@type'] === 'WebSite' && item.url === canonical));
const company = seo['@graph'].find(item => item['@type'] === 'Organization');
assert.equal(company.contactPoint.url, canonical + '#contact');
const chat = html.match(/id="whatsapp-directo" href="(https:\/\/wa\.me\/569\d{5}750)"/);
assert(chat, 'Comprueba el WhatsApp comercial de BUSKIT.');
assert(read('assets/qr-whatsapp.svg').includes('<title>' + chat[1] + '</title>'), 'Revisa el destino del QR comercial.');
assert.doesNotMatch(html + read('llms.txt') + read('whatsapp.js'), /mailto:|[\w.+-]+@bus-kit\.com|<form\b|\/api\/contacto/i);
assert(!html.includes('Demo sin envío'));
for (const [, id] of html.matchAll(/<a\b[^>]*href="#([^"]+)"/g)) {
  assert(ids.has(id), 'Enlace interno sin destino ' + id);
}
assert(read('robots.txt').includes('Sitemap: ' + canonical + 'sitemap.xml'));
assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), [canonical]);
for (const [, href] of read('llms.txt').matchAll(/\]\((https:[^)]+)\)/g)) {
  const link = new URL(href);
  if (link.host === host && href !== canonical) assert(ids.has(link.hash.slice(1)), 'Sección ausente en la portada ' + href);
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
// Mantener el orden de la cascada y de las dependencias de las animaciones.
// Una solicitud por tipo, con versión por contenido para renovar la caché.
function bundle(page, pattern, name, tag) {
  const matches = [...page.matchAll(pattern)];
  assert(matches.length, 'Faltan recursos para ' + name);
  const contents = matches.map(([, file]) => render(file)).join(name.endsWith('.js') ? '\n;\n' : '\n');
  if (name.endsWith('.js')) new Script(contents, { filename: name });
  const version = createHash('sha256').update(contents).digest('hex').slice(0, 12);
  writeFileSync(join(output, name), contents);
  let first = true;
  return page.replace(pattern, () => {
    if (!first) return '';
    first = false;
    return tag(name + '?v=' + version);
  });
}
const styles = bundle(render('index.html'), /<link rel="stylesheet" href="([\w./-]+\.css)">/g,
  'buskit.css', href => '<link rel="stylesheet" href="' + href + '">');
const page = bundle(styles, /<script src="([\w./-]+\.js)" defer><\/script>/g,
  'buskit.js', src => '<script src="' + src + '" defer></script>');
for (const path of [html.match(/property="og:image" content="([^"]+)"/)[1],
                    company.logo]) {
  assert(path.startsWith(canonical) && files.has(path.slice(canonical.length)), 'Falta el recurso ' + path);
}
asset('../assets/dm-sans-OFL.txt');
for (const name of ['robots.txt', 'sitemap.xml', 'llms.txt']) asset(name);
copyFileSync(join(root, 'CNAME'), join(output, 'CNAME'));
writeFileSync(join(output, '.nojekyll'), '');
writeFileSync(join(output, 'index.html'), page.replace(/^[ \t]+\r?\n/gm, ''));
console.log('Portada verificada para', canonical, 'en', output);
