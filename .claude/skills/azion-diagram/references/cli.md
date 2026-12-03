# azion-diagram CLI reference

## Contents

- Running it
- Commands and accepted flags
- Behavior worth knowing, per command
- Recipes
- Errors and fixes

## Running it

- `npx -y azion-diagram <command>`, Node.js 22 or newer.
- npx caches the package. Check what ran with `npx -y azion-diagram --version`; force the newest with `npx -y azion-diagram@latest`.
- Inside the azion-diagram-studio repository, `node packages/diagram-cli/dist/cli.js` is the same CLI after `npm run cli:build`.
- `--help` and `--version` work alone. `init` installs this skill; it is no longer an alias of `create`.
- One command per call. Success goes to stdout, exit 0. Failure is `{ "ok": false, "error": "..." }` on stderr, exit 1, and nothing is written.

## Commands and accepted flags

Each command rejects any flag that isn't in its row (`--theme is not valid for validate.`).

| Command | Flags | Output |
| --- | --- | --- |
| `init` | `--claude`, `--codex`, `--force` | `{ ok, installed: [{ agent, path, status }], hint? }` |
| `templates` | none | `[{ id, title, category, nodes }]` |
| `icons` | `--search`, `--family Azion\|General\|AWS\|Azure\|Cloudflare\|GCP` | `[{ name, label, family, category? }]` |
| `schema` | `--out`, `--force` | JSON Schema of the diagram model |
| `create` | `--template ID\|blank` or `--spec FILE\|-`, `--layout`, `--title`, `--theme`, `--out`, `--force` | Normalized diagram JSON |
| `validate` | `--input FILE\|-` | `{ valid, nodes, connections, boundaries }` |
| `layout` | `--input`, `--out`, `--force` | Diagram JSON with nodes placed in rows |
| `render` | `--input`, `--format`, `--out`, `--out-dir`, `--scale`, `--theme`, `--force` | SVG, PNG, or HTML files (SVG and HTML can go to stdout) |
| `prompt` | `--input`, `--out`, `--force`, `--json` | Text brief, or `{ "prompt": "..." }` with `--json` |

`--out FILE` writes a file and prints `{ "ok": true, "path", "bytes" }`. `--out -` (or no `--out`) prints text to stdout. Existing files are never overwritten without `--force`.

## Behavior worth knowing, per command

**templates**: 17 ids: `web-delivery`, `serverless-app`, `object-delivery`, `api-security`, `observability`, `multi-origin`, `static-site-hosting`, `user-uploads`, `read-heavy-api`, `event-ingestion`, `ai-agent-tools`, `ai-agent-rag`, `ai-inference-api`, `ai-content-moderation`, `tiered-cache-offload`, `image-optimization`, `real-user-monitoring`. `ai-agent-tools` uses a 1424px-wide canvas; the rest are 1120 × 600. The same stories exist as compose specs in `assets/specs/`.

**icons**: `--search` matches name, label, and, for vendor icons, category and keywords, case-insensitive; no match prints `[]`. The labels for legacy Azion icons are outdated (naming.md has the official names). Vendor labels (`AWS`, `Azure`, `Cloudflare`, `GCP` families) are the vendors' official names; `category` is the vendor's own grouping.

**create**

- `--template ID` copies an official template with a new random UUID as `id` and the current time as `updatedAt`. Set a readable `id` before rendering to a folder, because files are named after it.
- `--template blank` starts an empty canvas titled "Untitled architecture".
- `--title` and `--theme` override the loaded value.
- `--spec` takes diagram JSON: it fills defaults, keeps `id`, and drops unknown fields. A compose spec (`col`, `row`, `members`, no `x`/`y`) fails here; run it through compose.mjs first.
- `--layout` places unlocked nodes in rows from (48, 144), 88px apart horizontally and 64px between rows, wrapping at the right margin, and grows `canvasHeight`. It ignores flow order and never moves or resizes boundaries, so nodes end up outside their boundaries without any validation error. Use it only for quick drafts with no boundaries.

**validate** reports every problem at once, one per line inside `error`. It checks structure and geometry, not architecture.

**layout** is `create --layout` for an existing file, with the same limits.

**render**

- Format: `--format` wins, then the `--out` extension, then SVG. `--format png --out diagram.svg` writes PNG bytes into a `.svg` file, so with `--out`, leave `--format` off.
- `--out-dir` without `--format` renders SVG only. Ask for `--format svg,png` (add `html` when needed).
- `--out-dir` names files `<id>.<format>`.
- Only `.svg`, `.png`, and `.html` exist; other extensions are rejected.
- `--theme` changes the export only; the JSON keeps its theme.
- `--scale` applies to PNG only: canvas size × scale (default 2, so 1120 × 600 becomes 2240 × 1200). Use 1 to review, 2 for slides and docs, 3 for print.
- HTML is a standalone page with the SVG inline on a matching background, good for sharing a preview.
- Every SVG embeds the diagram JSON in `<metadata id="azion-diagram-model">`; Diagram Studio and `compose.mjs --extract` read it back.

**prompt** writes a natural-language brief of the whole diagram (canvas, theme, colors, every node, connection, and boundary with coordinates, and the notes). Use it when the user wants to recreate the diagram in another tool, such as an image model, a slide generator, or a design tool.

**schema** prints the JSON Schema of the diagram model, also importable as `azion-diagram/schema`. Use it when another tool needs to emit or check diagram JSON.

## Recipes

Compose, normalize, and validate without temp files:

```sh
node <skill-dir>/scripts/compose.mjs spec.json \
  | npx -y azion-diagram create --spec - --out diagram.json --force \
  && npx -y azion-diagram validate --input diagram.json
```

Both themes from one file:

```sh
npx -y azion-diagram render --input diagram.json --out diagram-dark.png --force
npx -y azion-diagram render --input diagram.json --theme light --out diagram-light.png --force
```

Light variant of an official template:

```sh
npx -y azion-diagram create --template api-security --title "API protection for Acme" --theme light --out diagram.json
# edit diagram.json: set "id" to a slug, adjust labels and subtitles
node <skill-dir>/scripts/compose.mjs --check diagram.json
npx -y azion-diagram validate --input diagram.json
npx -y azion-diagram render --input diagram.json --format svg,png --out-dir exports --force
```

Edit an exported SVG:

```sh
node <skill-dir>/scripts/compose.mjs --extract exported.svg --out diagram.json
```

Brief for another tool:

```sh
npx -y azion-diagram prompt --input diagram.json --out prompt.txt
```

## Errors and fixes

| Error | Fix |
| --- | --- |
| `--X is not valid for Y.` | Drop the flag; see the flags table |
| `Unknown command. Use --help for usage.` | Check spelling; pass one command and no extra words |
| `Unknown template "X". Run templates to list IDs.` | Use an id from `templates` |
| `Choose --template or --spec, not both.` | Pick one |
| `--input (or --spec) is required.` | Pass the file, or `-` for stdin |
| `Multiple formats require --out-dir.` | Use `--out-dir`, or one format with `--out` |
| `Choose --out or --out-dir.` | Pick one |
| `PNG requires --out or --out-dir.` | PNG can't go to stdout |
| `--format accepts svg, html, png, or a comma-separated list.` | Also raised by `--out` with another extension (`.jpg`, `.pdf`) |
| `--scale must be 1, 2, or 3.` | Use 1–3 |
| `--family must be one of: Azion, General, AWS, Azure, Cloudflare, GCP.` | Exact casing |
| `EEXIST: file already exists` | Add `--force` |
| `nodes.N.x: Invalid input: expected number, received undefined` | The input has no coordinates: run the spec through compose.mjs |
| `nodes.ID.icon: unknown icon "X"` | Find the real name with `icons --search` |
| `ID: must fit inside the canvas content area (y ≥ 80; bottom ≤ height − 64).` | Move the object or raise `canvasHeight` / `canvasWidth` |
| `All node, edge, and boundary IDs must be unique.` | Rename the duplicate |
| `ID: connections require two distinct existing nodes.` | Fix `from` / `to`; no self-loops |
| `A component is too wide for automatic layout.` / `Too many nodes for automatic layout.` | `--layout` limits; use compose.mjs or split the diagram |
| `Input exceeds 5 MB.` | Split the diagram |
| A JSON parse error such as `Unexpected token '<'` | The input isn't JSON. For an SVG export, use `compose.mjs --extract` first |
