# Spec and diagram model

## Contents

- Spec format (compose.mjs input)
- Layout rules compose.mjs applies
- Diagram JSON (CLI and Diagram Studio format)
- How the renderer draws it

## Spec format (compose.mjs input)

```json
{
  "id": "checkout-flow",
  "title": "Checkout flow",
  "description": "One sentence on what the diagram shows.",
  "category": "Compute",
  "theme": "dark",
  "numbered": false,
  "notes": "Assumptions and what the reader must configure.",
  "nodes": [
    { "id": "users", "label": "Users", "subtitle": "Web & mobile", "icon": "pi-users", "col": 0 },
    { "id": "app", "label": "Applications", "subtitle": "Cache & route", "icon": "ai-edge-application", "col": 1 },
    { "id": "fn", "label": "Functions", "subtitle": "Checkout logic", "icon": "ai-edge-functions", "col": 2, "row": -1 },
    { "id": "kv", "label": "KV Store", "subtitle": "Carts", "icon": "ai-edge-kv", "col": 2, "row": 1 }
  ],
  "edges": [
    { "from": "users", "to": "app", "label": "HTTPS" },
    { "from": "app", "to": "fn", "label": "Checkout" },
    { "from": "fn", "to": "kv", "label": "Read / write" }
  ],
  "groups": [{ "id": "azion", "label": "Azion Platform", "members": ["app", "fn", "kv"] }]
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | 1–80 characters; rendered at the top left |
| `id` | no | Slug; defaults to a slug of the title. `render --out-dir` names files after it |
| `description` | no | One line under the title; keep under 150 characters |
| `category` | no | `Delivery`, `Compute` (default), `Storage`, `Data`, `AI`, `Security`, or `Observability` |
| `theme` | no | `dark` (default, the Azion default) or `light` |
| `numbered` | no | `true` numbers connections in array order, so list edges in flow order |
| `notes` | no, but lint asks for it | Assumptions; stored in the SVG description, not drawn |
| `nodes[].id` | yes | 1–80 of `A-Z a-z 0-9 _ -`, unique across nodes, edges, and groups |
| `nodes[].col` | yes | Integer column, left to right. Gaps in numbering are ignored |
| `nodes[].row` | no | Integer slot: `-1` top, `0` middle, `1` bottom, `2` below. Set it on every node of a column or on none |
| `nodes[].label` | yes | Official product name for Azion nodes; 18 characters or fewer |
| `nodes[].subtitle` | no | The role; 24 characters or fewer |
| `nodes[].icon` | yes | Exact catalog name, see naming.md |
| `nodes[].tone` | no | Inferred: `azion` for Azion products, `neutral` otherwise. `accent` (violet) highlights one node |
| `nodes[].shape` | no | `card` (default, the only shape with an icon), `rectangle`, `ellipse`, `diamond`, `text` |
| `nodes[].width`, `height` | no | Default 152 × 96 |
| `edges[].from`, `to` | yes | Two different node ids |
| `edges[].label` | lint asks for it | Operation or protocol, 16 characters or fewer |
| `edges[].dashed` | no | `true` for asynchronous flows (logs, events, streams, replication) |
| `edges[].routing` | no | `orthogonal` (default), `straight`, `curved` |
| `edges[].arrow` | no | `end` (default), `both`, `none` |
| `edges[].tone` | no | Defaults to the source node's tone |
| `edges[].id` | no | Defaults to `from-to` |
| `groups[].id`, `label`, `members` | yes | Members are node ids. A node belongs to at most one group |
| `groups[].tone` | no | `neutral` (default, gray dashed) or `azion` (orange dashed) |

## Layout rules compose.mjs applies

These reproduce the official templates:

- Columns are 152px wide. The gap is 88px, or 176px when the next column is in a different boundary or when a connection between the two columns changes rows (fan-out labels need the room).
- Boundaries start at y=104, cover the full content band, and pad their members by 40px on each side.
- Without `row`, a column stacks its nodes around the center line: two nodes land at the template rows 140 and 348, three or more use a 64px gap.
- With `row`, each step is 104px and `-1`, `0`, `1` match the template rows. The whole layout is then centered vertically, and the canvas grows when rows go past `1`.
- The canvas is at least 1120 × 600, grows to fit, and centers narrow content.
- A column must belong to a single boundary (or none), and a boundary must cover consecutive columns. Otherwise compose stops with an error that says which column to split.
- Connections between two nodes of the same column get `routing: "straight"` unless you set one, so the label sits in the middle of the line instead of on the arrowhead.
- When `numbered` is false, connections are reordered so the ones spanning more columns are drawn first. Later lines would otherwise cut the bends of earlier ones (see the halo note below). With `numbered: true` your order is kept, because the step numbers follow it.

## Diagram JSON (CLI and Diagram Studio format)

compose.mjs outputs the full model; `create --spec` and `validate` fill defaults and check it.

| Field | Default | Limits |
| --- | --- | --- |
| `id` | `diagram` | `^[A-Za-z0-9_-]{1,80}$` |
| `title` | — | 1–80 characters |
| `description` | `''` | up to 180 |
| `category` | `Compute` | enum above |
| `canvasWidth` × `canvasHeight` | 1120 × 600 | 640–4096 × 480–4096 |
| `theme`, `grid`, `numbered`, `snap`, `gridSize` | `dark`, `true`, `false`, `true`, `8` | gridSize 4–64 |
| `notes` | `''` | up to 4000 |
| `nodes[]` | — | up to 300; `x`, `y` required; label up to 60, subtitle up to 80; width 80–1200, height 48–800; `locked` |
| `edges[]` | — | up to 600; label up to 60; `locked` |
| `groups[]` | — | up to 100; `x`, `y`, `width` (min 168), `height` (min 144); `moveChildren` (default true); `locked` |

Validation errors that matter:

- Every node and group must sit inside the content area: `y ≥ 80`, `y + height ≤ canvasHeight − 64`, `x + width ≤ canvasWidth`.
- Every icon must exist in the catalog.
- Ids must be unique across nodes, edges, and groups.
- Connections need two distinct, existing nodes.

Validation does not check whether a product actually supports a connection. That review is yours.

## How the renderer draws it

- Header: title at (40, 38), description at (40, 62). Footer: a rule at `canvasHeight − 52`, "AZION / DIAGRAM STUDIO", and a legend for "Request flow" (solid orange) and "Async flow" (dashed).
- Node card: icon at the top (cards only), label at 66% of the height, subtitle at 84%. Labels over ~18 characters and subtitles over ~24 shrink to fit the width.
- Colors: `azion` tone is orange, `accent` is violet, `neutral` is gray. A connection takes its source node's tone unless it sets one, so arrows leaving Azion nodes are orange.
- Orthogonal routing: when two nodes overlap horizontally the line runs bottom-to-top, otherwise side-to-side with the bend at the horizontal midpoint.
- Connection labels sit 13px above the line:
  - Side-to-side, same row: centered.
  - Side-to-side, different rows: on the last segment, three quarters of the way toward the target. When the target has several incoming connections, the label goes on the first segment, a quarter of the way from the source.
  - Vertical with `orthogonal` routing: right above the target, on the arrowhead (or above the source's bottom edge, inside the source node, when the target has several incoming connections). Use `straight` for vertical connections; compose does this for same-column pairs.
  - `straight` and `curved`: halfway along the line.
- Each line is drawn over a 7px background-colored halo, in array order. A line drawn later cuts a small gap in any earlier line it crosses. That's fine at a crossing, but at a fork it makes branches look detached, so a line that continues straight through another line's bend must come before it.
- The footer text ("AZION / DIAGRAM STUDIO", "Request flow", "Async flow") is fixed English.
- Group membership is geometric: whatever sits inside a boundary moves with it in the editor.
- SVG output outlines all text as paths and embeds the editable JSON in `<metadata id="azion-diagram-model">`, so Diagram Studio can re-import the SVG.

Commands, flags, recipes, and error messages are in cli.md.
