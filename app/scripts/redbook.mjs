import { build } from 'esbuild';
import { zipSync } from 'fflate';
import { readFileSync, mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { relative, join } from 'node:path';

const preview = process.argv.includes('--preview');
const closeup = process.argv.includes('--closeup');
const variant = closeup ? '-closeup' : '';
const outdir = 'dist/redbook' + variant + (preview ? '-preview' : '');
let html = readFileSync('src/redbook/index.html', 'utf8');
const bag = {
  'sources.json': readFileSync('src/redbook/sources.json'),
};
const result = await build({
  entryPoints: { app: 'src/redbook/main.tsx' },
  bundle: true,
  outdir,
  write: false,
  platform: 'browser',
  target: ['chrome61', 'es2017'],
  format: 'iife',
  define: {
    __BROWSER_PREVIEW__: String(preview),
    __CLOSEUP__: String(closeup),
    'process.env.NODE_ENV': '"production"',
  },
  assetNames: 'assets/[name]-[hash]',
  entryNames: '[name]-[hash]',
  plugins: [{
    name: 'offline-sound',
    setup(builder) {
      // Web Audio needs the encoded samples without a network request.
      builder.onLoad({ filter: /\.mp3$/ }, ({ path, suffix }) =>
        suffix === '?inline' ? { contents: readFileSync(path), loader: 'dataurl' } : undefined);
    },
  }],
  minify: true,
  jsx: 'automatic',
  loader: {
    '.png': preview ? 'dataurl' : 'file',
    '.webp': preview ? 'dataurl' : 'file',
    '.mp3': 'file',
  },
});
for (const f of result.outputFiles) bag[relative(outdir, f.path).replaceAll('\\', '/')] = f.contents;
for (const ext of ['js', 'css']) {
  const entries = Object.keys(bag).filter((path) => path.startsWith('app-') && path.endsWith('.' + ext));
  const template = './app.' + ext;
  if (entries.length !== 1 || !html.includes(template)) throw new Error('入口资源不匹配 ' + ext);
  html = html.replace(template, './' + entries[0]);
}
bag['index.html'] = Buffer.from(html);
for (const [path, buf] of Object.entries(bag)) {
  mkdirSync(join(outdir, path, '..'), { recursive: true });
  writeFileSync(join(outdir, path), buf);
}
// The simulator reads this directory directly. Retire only previous generated entry files.
for (const file of readdirSync(outdir)) {
  if (/^app(?:-[A-Z0-9]{8})?\.(?:css|js)$/.test(file) && !bag[file]) unlinkSync(join(outdir, file));
}
if (!preview) {
  const zip = zipSync(bag, { level: 9 });
  if (zip.length > 10 * 1024 * 1024) throw new Error('小工具超过 10 MB');
  const artifact = 'dist/tingyao' + variant + '.zip';
  writeFileSync(artifact, zip);
  console.log(artifact, zip.length, 'bytes');
}
console.log(outdir + '/index.html');
