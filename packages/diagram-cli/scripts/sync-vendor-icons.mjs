import { readdir, readFile, writeFile, stat } from 'node:fs/promises'
const pkg = new URL('../', import.meta.url),
  source = new URL('assets/vendor-icons/', pkg)
const unsafe = /<(style|script|image|foreignObject)\b|\sclass=|\son\w+=|href="(?!#)/i
const ink = /^(none|currentColor|#000|#000000|black|#23(2f3d|2f3e)|#242f3e)$/i
function themeGlyph(svg) {
  const drawn = svg.replace(/<(clipPath|mask)\b[\s\S]*?<\/\1>/g, '')
  const paints = [...drawn.matchAll(/(?:fill|stroke|stop-color)="([^"]*)"/g)].map((m) => m[1])
  if (/(fill|stroke)="url\(#/.test(drawn) || !paints.every((p) => ink.test(p))) return svg
  return svg
    .replace(/(fill|stroke)="(#000|#000000|black|#23(?:2f3d|2f3e)|#242f3e)"/gi, '$1="currentColor"')
    .replace(/^<svg\b(?![^>]*\sfill=)/, '<svg fill="currentColor"')
}
const families = [],
  icons = []
for (const vendor of (await readdir(source)).sort()) {
  const folder = new URL(`${vendor}/`, source)
  if (!(await stat(folder)).isDirectory()) continue
  const manifest = JSON.parse(await readFile(new URL('manifest.json', folder), 'utf8'))
  families.push({
    family: manifest.family,
    vendor: manifest.vendor,
    prefix: manifest.prefix,
    source: manifest.source,
    license: manifest.license,
    count: manifest.icons.length,
  })
  for (const icon of manifest.icons) {
    if (!icon.name.startsWith(manifest.prefix))
      throw new Error(`${vendor}: ${icon.name} lacks prefix ${manifest.prefix}`)
    const svg = themeGlyph((await readFile(new URL(icon.file, folder), 'utf8')).trim())
    if (unsafe.test(svg)) throw new Error(`${vendor}: ${icon.file} has unsafe markup`)
    icons.push({
      name: icon.name,
      svg,
      family: manifest.family,
      label: icon.label,
      category: icon.category || '',
      keywords: icon.keywords || [],
    })
  }
}
const names = new Set()
for (const { name } of icons) {
  if (names.has(name)) throw new Error(`Duplicate icon name ${name}`)
  names.add(name)
}
await writeFile(
  new URL('src/generated/vendor-assets.ts', pkg),
  `// Generated from assets/vendor-icons; run scripts/sync-vendor-icons.mjs to refresh.\nexport const vendorFamilies = ${JSON.stringify(families)};\nexport const vendorIconAssets = ${JSON.stringify(icons)};\n`
)
console.log(
  `Synced ${icons.length} vendor SVGs: ${families.map((f) => `${f.family} ${f.count}`).join(', ')}.`
)
