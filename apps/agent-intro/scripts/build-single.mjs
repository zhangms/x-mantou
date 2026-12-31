import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const distDir = join(root, 'dist');
const publicDir = join(root, 'public');
const destRoot = process.env.DEST_WSL || '/mnt/c/workproject';
const destDir = join(destRoot, 'agent-intro');
const destFile = join(destDir, 'index.html');

const MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

const publicFiles = await walk(publicDir);
const dataUris = new Map();

for (const file of publicFiles) {
  const rel = relative(publicDir, file).split('\\').join('/');
  const mime = MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';
  const buffer = await readFile(file);
  dataUris.set(rel, `data:${mime};base64,${buffer.toString('base64')}`);
}

function inlinePublicRefs(text) {
  let output = text;
  for (const [rel, uri] of [...dataUris.entries()].sort((a, b) => b[0].length - a[0].length)) {
    output = output.split(`./${rel}`).join(uri);
  }
  return output;
}

let html = await readFile(join(distDir, 'index.html'), 'utf8');

const cssLinkPattern = /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/i;
const cssMatch = html.match(cssLinkPattern);
if (!cssMatch) throw new Error('Could not find built CSS link in dist/index.html');
const cssFile = resolve(distDir, cssMatch[1].replace(/^\.\//, ''));
const css = inlinePublicRefs(await readFile(cssFile, 'utf8')).replace(/<\/style/gi, '<\\/style');
html = html.replace(cssLinkPattern, () => `<style>${css}</style>`);

const scriptPattern = /<script\s+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/i;
const scriptMatch = html.match(scriptPattern);
if (!scriptMatch) throw new Error('Could not find built JS script in dist/index.html');
const scriptFile = resolve(distDir, scriptMatch[1].replace(/^\.\//, ''));
const js = inlinePublicRefs(await readFile(scriptFile, 'utf8')).replace(/<\/script/gi, '<\\/script');
html = html.replace(scriptPattern, () => `<script type="module">${js}</script>`);

html = inlinePublicRefs(html);

await writeFile(join(distDir, 'index.html'), html, 'utf8');

await rm(join(distDir, 'assets'), { recursive: true, force: true });
for (const file of publicFiles) {
  const rel = relative(publicDir, file);
  await rm(join(distDir, rel), { force: true });
}
for (const rel of ['images', 'icons']) {
  await rm(join(distDir, rel), { recursive: true, force: true });
}

await mkdir(destDir, { recursive: true });
try {
  await writeFile(destFile, html, 'utf8');
  console.log(`已输出到 ${destDir}/（Windows 下为 C:\\workproject\\agent-intro\\）`);
} catch {
  const fallback = `${destFile}.new`;
  await writeFile(fallback, html, 'utf8');
  console.warn(`警告: ${destFile} 被占用，已写入 ${fallback}；关闭占用进程后再替换`);
}
console.log(`Built single-file HTML: ${join(distDir, 'index.html')} (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB)`);
