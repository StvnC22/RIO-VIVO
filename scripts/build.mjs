import { mkdir, copyFile, cp, rm } from 'node:fs/promises';
import { build } from 'esbuild';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await Promise.all(
  ['index.html', 'online.html', 'style.css', 'art.js', 'game.js', 'sim.js'].map(file =>
    copyFile(file, `dist/${file}`)
  )
);
await cp('docs', 'dist/docs', { recursive: true });
await build({
  entryPoints: ['online.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  outfile: 'dist/online.bundle.js',
});
