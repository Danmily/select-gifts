import { build, context } from 'esbuild'
import { mkdir, cp, readFile, writeFile, readdir } from 'node:fs/promises'

const dev = process.argv.includes('--serve')
const config = {
  entryPoints: ['src/app.tsx'],
  bundle: true,
  outdir: 'dist',
  target: 'es2020',
  minify: !dev,
  banner: {
    js: '/*!\n' + (await readFile('THIRD_PARTY_NOTICES.txt', 'utf8')) + '\n*/',
  },
  legalComments: 'inline',
  define: { 'process.env.NODE_ENV': JSON.stringify(dev ? 'development' : 'production') },
}
await mkdir('dist', { recursive: true })
await cp('public', 'dist', { recursive: true })
await cp('index.html', 'dist/index.html')
if (dev) {
  const ctx = await context(config)
  await ctx.watch()
  const server = await ctx.serve({ servedir: 'dist', host: '127.0.0.1', port: 5173 })
  console.log('http://127.0.0.1:' + server.port)
} else {
  await build(config)
  // Embed all local resources so the offline edition works under file:// as well.
  const read = (name) => readFile('dist/' + name, 'utf8')
  const images = {}
  for (const name of [
    'mark.svg',
    ...(await readdir('public/images')).filter((x) => x.endsWith('.webp')).map((x) => 'images/' + x),
  ]) {
    const type = name.endsWith('.svg') ? 'svg+xml' : 'webp'
    images[name] =
      'data:image/' + type + ';base64,' + (await readFile('dist/' + name)).toString('base64')
  }
  const js = (await read('app.js')).replace(/<\/script/gi, '<\\/script')
  const css = await read('app.css')
  const html = (await read('index.html'))
    .replace('href="mark.svg"', () => 'href="' + images['mark.svg'] + '"')
    .replace('<link rel="stylesheet" href="app.css">', () => '<style>' + css + '</style>')
    .replace(
      '<script src="app.js"></script>',
      () => '<script>window.assets=' + JSON.stringify(images) + ';' + js + '</script>',
    )
  await mkdir('release', { recursive: true })
  await writeFile('release/select-gifts.html', html)
  console.log('Built dist/ and release/select-gifts.html')
}
