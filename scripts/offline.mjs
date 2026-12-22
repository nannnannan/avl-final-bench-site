// Generate a portable copy. All fonts, sample measurements and art travel with it.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync(file, 'utf8')
const uri = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`
const pictures = {}
for (const name of readdirSync('assets/art')
  .sort()
  .filter((f) => f.endsWith('.webp'))) {
  const key = name.slice(0, -5)
  pictures[key] = {
    art: uri('assets/art/' + name, 'image/webp'),
    tiles: uri('assets/tiles/' + name, 'image/webp'),
  }
}
const licenses = readdirSync('assets/fonts')
  .filter((f) => f.endsWith('.txt'))
  .map((f) => read('assets/fonts/' + f))
  .join('\n')
const code = []
let html = read('index.html')
  .replace(/<link rel="preload"[^>]*>/g, '')
  .replace(
    /<link rel="stylesheet" href="([^"]+)">/g,
    (_, file) =>
      '<style>' +
      read(file).replace(
        /url\((assets\/fonts\/[^)]*)\)/g,
        (_, url) => 'url(' + uri(url, 'font/woff2') + ')'
      ) +
      '</style>'
  )
  .replace(/<script defer src="([^"]+)"><\/script>/g, (_, file) => {
    code.push(read(file))
    return ''
  })
  .replaceAll('assets/mark.svg', uri('assets/mark.svg', 'image/svg+xml'))
  .replaceAll('assets/measurements.csv', uri('assets/measurements.csv', 'text/csv'))
  .replaceAll('assets/art/ghost_rabbit.webp', pictures.ghost_rabbit.art)
  .replaceAll('assets/tiles/ghost_rabbit.webp', pictures.ghost_rabbit.tiles)
const scripts = ['const BUNDLED_ART=' + JSON.stringify(pictures), ...code]
html = html.replace(
  '</body>',
  () =>
    scripts.map((js) => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>').join('\n') +
    '\n<!--\n' +
    licenses.replaceAll('--', '—') +
    '\n-->\n</body>'
)
mkdirSync('.work', { recursive: true })
writeFileSync('.work/AVL Final Bench.html', html)
console.log('Offline file written to .work/AVL Final Bench.html')
