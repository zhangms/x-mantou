import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const distDir = join(root, 'dist');
const publicDir = join(root, 'public');
const destRoot = process.env.DEST_WSL || '/mnt/c/workproject';
const destDir = join(destRoot, 'models');
const destFile = join(destDir, 'index.html');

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
const datasets = {};

for (const file of publicFiles) {
  const rel = relative(publicDir, file).split('\\').join('/');
  if (!rel.startsWith('datasets/')) {
    continue;
  }
  const fileName = rel.slice('datasets/'.length);
  datasets[fileName] = JSON.parse(await readFile(file, 'utf8'));
}

let html = await readFile(join(distDir, 'index.html'), 'utf8');

const cssLinkPattern = /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/i;
const cssMatch = html.match(cssLinkPattern);
if (!cssMatch) throw new Error('Could not find built CSS link in dist/index.html');
const cssFile = resolve(distDir, cssMatch[1].replace(/^\.\//, ''));
const css = (await readFile(cssFile, 'utf8')).replace(/<\/style/gi, '<\\/style');
html = html.replace(cssLinkPattern, () => `<style>${css}</style>`);

const scriptPattern = /<script\s+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/i;
const scriptMatch = html.match(scriptPattern);
if (!scriptMatch) throw new Error('Could not find built JS script in dist/index.html');
const scriptFile = resolve(distDir, scriptMatch[1].replace(/^\.\//, ''));
const js = (await readFile(scriptFile, 'utf8')).replace(/<\/script/gi, '<\\/script');
html = html.replace(
  scriptPattern,
  () =>
    `<script>globalThis.__MODELS_DATASETS__=${JSON.stringify(datasets).replace(/</g, '\\u003c')};</script>\n<script type="module">${js}</script>`,
);

await writeFile(join(distDir, 'index.html'), html, 'utf8');

await rm(join(distDir, 'assets'), { recursive: true, force: true });
for (const file of publicFiles) {
  const rel = relative(publicDir, file);
  await rm(join(distDir, rel), { force: true });
}
for (const rel of ['datasets']) {
  await rm(join(distDir, rel), { recursive: true, force: true });
}

await mkdir(destDir, { recursive: true });
try {
  await writeFile(destFile, html, 'utf8');
  console.log(`已输出到 ${destDir}/（Windows 下为 C:\\workproject\\models\\）`);
} catch {
  const fallback = `${destFile}.new`;
  await writeFile(fallback, html, 'utf8');
  console.warn(`警告: ${destFile} 被占用，已写入 ${fallback}；关闭占用进程后再替换`);
}
console.log(`Built single-file HTML: ${join(distDir, 'index.html')} (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB)`);
