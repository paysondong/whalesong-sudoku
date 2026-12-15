// Run with Node.js. This project has no build dependencies.
const fs = require('node:fs')
const crypto = require('node:crypto')
process.chdir(__dirname)
const read = (path) => fs.readFileSync(path, 'utf8')
const data = (path, type) => 'data:' + type + ';base64,' + fs.readFileSync(path).toString('base64')
const scripts = ['icons', 'logic', 'game', 'sound', 'menus']
  .map((part) => read(part + '.js'))
  .join('\n;\n')
const css = read('style.css')
  .replaceAll('%%NUM%%', data('dm.woff2', 'font/woff2'))
  .replaceAll('%%TITLE%%', data('cormorant.woff2', 'font/woff2'))
  .replaceAll('%%SEA%%', data('aurora.webp', 'image/webp'))
const notices = [read('LICENSE'), read('font-licenses.txt')].join('\n').replace(/^-+$/gm, '')
const template = read('index.tpl')
  .replace('%%BANK%%', () => read('boards.json'))
  .replace('%%JS%%', () => scripts)
  .replace('%%CSS%%', () => css)
  .replace('%%TAIL%%', () => read('tail.svg'))
  .replace('%%CREDITS%%', () => notices)
const links =
  '<link rel="manifest" data-web href="./app.webmanifest"><link rel="apple-touch-icon" data-web href="./apple.png"><link rel="icon" data-web href="./icon192.png">'
const hash = crypto.createHash('sha256').update(template).update(links)
for (const file of ['sw.tpl', 'app.webmanifest', 'apple.png', 'icon192.png', 'icon512.png'])
  hash.update(fs.readFileSync(file))
const version = hash.digest('hex').slice(0, 16)
const html = template.replaceAll('%%VERSION%%', version)
const output = (path, text) => {
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(path) || read(path) !== text)
      throw Error(path + ' is out of date. Run node build.cjs.')
  } else fs.writeFileSync(path, text)
}
output('index.html', html.replace('%%LINKS%%', links))
output('sw.js', read('sw.tpl').replaceAll('%%VERSION%%', version))
if (process.argv.includes('--file')) {
  fs.mkdirSync('dist', { recursive: true })
  output('dist/Whalesong-Sudoku-Offline.html', html.replace('%%LINKS%%', ''))
}
console.log('Whalesong Sudoku', version)
