import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, readdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  templates,
  createDiagram,
  parseDiagram,
  renderSvg,
  renderPng,
  escapeXml,
  iconCatalog,
  buildPrompt,
} from '../dist/index.js'
const executable = fileURLToPath(new URL('../dist/cli.js', import.meta.url))
const cli = (args, input) =>
  spawnSync(process.execPath, [executable, ...args], { encoding: 'utf8', input })

test('agents can discover templates, icons, and schema', () => {
  assert.equal(JSON.parse(cli(['templates']).stdout).length, 17)
  assert.ok(
    JSON.parse(cli(['icons', '--search', 'application']).stdout).some(
      (i) => i.name === 'ai-edge-application'
    )
  )
  for (const [family, name] of [
    ['AWS', 'aws-cloudfront'],
    ['Azure', 'azure-front-door'],
    ['Cloudflare', 'cf-workers'],
    ['GCP', 'gcp-cloud-cdn'],
  ])
    assert.ok(
      JSON.parse(cli(['icons', '--family', family]).stdout).some(
        (i) => i.name === name && i.family === family
      )
    )
  assert.ok(JSON.parse(cli(['schema']).stdout).properties.nodes)
  assert.equal(cli(['--version']).stdout.trim(), '0.2.0')
})
test('every template validates and renders in both themes without external resources or invalid paths', async () => {
  for (const template of templates)
    for (const theme of ['dark', 'light']) {
      const d = parseDiagram({ ...template, theme })
      const svg = await renderSvg(d)
      assert.doesNotMatch(svg, /NaN|Infinity|<text|<script|<image|@font-face/)
      assert.match(svg, /azion-diagram-model/)
      assert.ok(svg.includes(`aria-label="${escapeXml(d.title)}"`))
      const png = await renderPng(d, 1)
      assert.equal(Buffer.from(png).readUInt32BE(16), d.canvasWidth)
      assert.equal(Buffer.from(png).readUInt32BE(20), d.canvasHeight)
    }
})
test('every template ships a matching example that validates', async () => {
  const dir = fileURLToPath(new URL('../examples/', import.meta.url))
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json'))
  assert.deepEqual(files.map((f) => f.slice(0, -5)).sort(), templates.map((t) => t.id).sort())
  for (const file of files) {
    const result = cli(['validate', '--input', join(dir, file)])
    assert.equal(result.status, 0, `${file}: ${result.stdout}${result.stderr}`)
    assert.equal(JSON.parse(result.stdout).valid, true, file)
  }
})
test('create → edit → validate → prompt → all exports, with overwrite protection', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'azion-cli-'))
  try {
    const source = join(folder, 'source.json')
    assert.equal(cli(['create', '--template', 'web-delivery', '--out', source]).status, 0)
    const d = JSON.parse(await readFile(source, 'utf8'))
    d.title = 'CLI round trip'
    d.nodes[0].label = 'Customers'
    await writeFile(source, JSON.stringify(d))
    assert.equal(JSON.parse(cli(['validate', '--input', source]).stdout).valid, true)
    assert.match(cli(['prompt', '--input', source]).stdout, /Customers/)
    assert.equal(
      cli([
        'render',
        '--input',
        source,
        '--format',
        'svg,html,png',
        '--out-dir',
        folder,
        '--scale',
        '2',
      ]).status,
      0
    )
    const png = await readFile(join(folder, `${d.id}.png`))
    assert.equal(png.readUInt32BE(16), 2240)
    assert.match(await readFile(join(folder, `${d.id}.html`), 'utf8'), /<!doctype html>/)
    assert.equal(cli(['create', '--out', source]).status, 1)
    assert.equal(JSON.parse(await readFile(source, 'utf8')).title, 'CLI round trip')
    assert.equal(cli(['create', '--out', source, '--force']).status, 0)
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
test('stdin specs can omit placement when requesting layout', () => {
  const spec = {
    title: 'Agent model',
    nodes: [
      { id: 'users', label: 'Users', icon: 'pi-users' },
      { id: 'app', label: 'Applications', icon: 'ai-edge-application' },
    ],
    edges: [{ id: 'request', from: 'users', to: 'app', label: 'HTTPS' }],
  }
  const result = cli(['create', '--spec', '-', '--layout'], JSON.stringify(spec))
  assert.equal(result.status, 0, result.stderr)
  const d = parseDiagram(JSON.parse(result.stdout))
  assert.ok(d.nodes[1].x > d.nodes[0].x)
  assert.equal(cli(['validate', '--input', '-'], result.stdout).status, 0)
})
test('invalid inputs fail with machine-readable diagnostics and no artifact', () => {
  const d = createDiagram(templates[0])
  d.edges[0].to = 'missing'
  const result = cli(['render', '--input', '-'], JSON.stringify(d))
  assert.equal(result.status, 1)
  assert.equal(result.stdout, '')
  assert.match(JSON.parse(result.stderr).error, /existing nodes/)
  for (const args of [
    ['unknown'],
    ['render', '--input', '-', '--scale', '4'],
    ['icons', '--family', 'Bogus'],
    ['templates', '--out', '-'],
  ])
    assert.equal(cli(args, JSON.stringify(createDiagram())).status, 1)
  assert.equal(cli(['validate', '--input', '-'], '{bad').status, 1)
})
test('vendor icons are self-contained and render in a diagram', async () => {
  const vendor = iconCatalog.filter((i) => /^(aws|azure|cf|gcp)-/.test(i.name))
  assert.ok(vendor.length > 400)
  for (const icon of vendor) {
    assert.match(icon.svg, /viewBox=/, icon.name)
    assert.doesNotMatch(icon.svg, /<(style|script|image)\b|\sclass=|href="http/, icon.name)
  }
  const d = createDiagram()
  d.nodes = ['aws-cloudfront', 'azure-front-door', 'cf-workers', 'gcp-cloud-cdn'].map(
    (icon, i) => ({
      ...createDiagram(templates[0]).nodes[0],
      id: `n${i}`,
      icon,
      x: 80 + i * 220,
      y: 200,
    })
  )
  d.edges = []
  const diagram = parseDiagram(d)
  assert.match(await renderSvg(diagram), /data-node-id="n3"/)
  assert.ok((await renderPng(diagram, 1)).length > 1000)
  assert.match(
    buildPrompt(diagram),
    /official architecture icons for aws-\*, azure-\*, cf-\*, gcp-\*/
  )
})
test('init installs the agent skill for Claude and Codex without overwriting', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'azion-diagram-init-'))
  const init = (...args) =>
    spawnSync(process.execPath, [executable, 'init', ...args], { encoding: 'utf8', cwd: dir })
  try {
    const first = JSON.parse(init('--claude').stdout)
    assert.deepEqual(
      first.installed.map((i) => [i.agent, i.status]),
      [['claude', 'installed']]
    )
    const both = JSON.parse(init().stdout)
    assert.deepEqual(
      both.installed.map((i) => [i.agent, i.status]),
      [
        ['claude', 'skipped'],
        ['codex', 'installed'],
      ]
    )
    assert.match(both.hint, /--force/)
    for (const folder of ['.claude', '.agents']) {
      const root = join(dir, folder, 'skills', 'azion-diagram')
      assert.match(await readFile(join(root, 'SKILL.md'), 'utf8'), /^---\nname: azion-diagram/)
      assert.ok((await readdir(join(root, 'scripts'))).includes('compose.mjs'))
      assert.ok((await readdir(join(root, 'references'))).includes('naming.md'))
    }
    assert.equal(JSON.parse(init('--codex', '--force').stdout).installed[0].status, 'updated')
    assert.equal(init('--out', 'x').status, 1)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
