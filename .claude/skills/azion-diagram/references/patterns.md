# Composition patterns

## Contents

- Reading order
- Starter specs
- Verified product relationships
- Placing nodes to keep lines clear
- Labels
- Sizing a diagram
- Migration and comparison diagrams
- Editing an existing diagram

## Reading order

Azion diagrams read left to right as one request journey:

1. Column 0: who starts the flow (users, browsers, API clients, bots). Outside every boundary, `neutral`.
2. Middle columns: Azion products in processing order, inside one `AZION PLATFORM` boundary.
3. Last columns: what the customer owns or uses (origins, backends, SIEM, cloud providers) in their own boundary, such as `CONTENT SOURCES` or `YOUR BACKEND`.

Solid lines carry requests. Dashed lines carry asynchronous traffic (logs, events, streams, replication); the footer legend already explains both, so don't add one.

## Starter specs

`assets/specs/` holds the official templates as compose specs. Copy the closest one and edit it.

| Spec | Story | Shape |
| --- | --- | --- |
| `web-delivery` | Firewall in front of Applications, which fetch from an origin server and Object Storage | 4 columns, fan-out to 2 sources |
| `serverless-app` | Applications route to Functions, which read SQL Database and KV Store | 4 columns, all Azion after the browser |
| `object-delivery` | Applications deliver cached media from Object Storage; your backend uploads | 4 columns, one row |
| `api-security` | API clients and bots pass Firewall (WAF rules) before Applications forward to your API | Fan-in of 2 sources |
| `observability` | Applications and Firewall send logs and events to Data Stream, which streams to SIEM and an archive | All dashed, Azion boundary on the left |
| `multi-origin` | Applications hand origin requests to Load Balancer, which routes to cloud and data-center origins | Fan-out to 2 origins |
| `static-site-hosting` | Firewall in front of Applications, which serve the site build from Object Storage and route API paths to Functions | Fan-out to Object Storage and Functions |
| `user-uploads` | Applications deliver user files from Object Storage; Functions authorize uploads with KV Store and write to Object Storage | 2 rows, upload path below delivery |
| `read-heavy-api` | Applications cache GET responses; Functions check KV Store before querying SQL Database | Numbered, cache-then-query |
| `event-ingestion` | Apps, devices, and a dashboard reach Functions, which write SQL Database event tables and KV Store counters | Fan-in of 2 sources |
| `ai-agent-tools` | Functions run an agent loop that calls AI Inference, keeps memory in KV Store, and calls your tools and APIs | 5 columns, wide canvas (1424) |
| `ai-agent-rag` | Firewall in front of a Functions agent that retrieves from SQL Database vector search and Object Storage, then calls AI Inference | Fan-out to 3 sources |
| `ai-inference-api` | API clients pass Firewall and Applications to reach AI Inference with an OpenAI-compatible SDK | 4 columns, one row |
| `ai-content-moderation` | Applications route uploads to Functions, which classify with AI Inference and store approved media in Object Storage | Fan-out to 2 targets |
| `tiered-cache-offload` | Applications send cache misses to Tiered Cache, which fetches from the origin server | 4 columns, one row |
| `image-optimization` | Applications route image requests to Image Processor, which reads originals from Object Storage | 4 columns, one row, all Azion after users |
| `real-user-monitoring` | The Edge Pulse tag in browsers sends real user data to Edge Pulse; dashboards query it through the GraphQL API | All dashed, one row |

## Verified product relationships

Draw these freely:

| From | To | Typical label |
| --- | --- | --- |
| Users, clients | Firewall or Applications | HTTPS |
| Firewall (WAF rules) | Applications | Allowed |
| Applications | Origin server, cloud origin | Cache miss, Forward |
| Applications | Object Storage (as an origin) | Static assets, Cache miss |
| Applications | Functions | Rules Engine |
| Firewall (WAF) | Functions | Rules Engine |
| Functions | SQL Database | Query |
| Functions | KV Store | Read / write |
| Functions | Object Storage | Read |
| Functions | External API (payments, ERP, SaaS) | HTTPS |
| Applications | Load Balancer | Origin request |
| Load Balancer | Several origins | Route |
| Applications, Functions, Firewall (WAF events) | Data Stream (dashed) | Logs, Events |
| Data Stream | SIEM, analytics, storage (dashed): Splunk, Datadog, BigQuery, S3, Azure Monitor, Kafka | Stream, Archive |
| Your upload service | Object Storage | Upload |

For any other connection (Origin Shield, Edge DNS, Bot Manager, Orchestrator, AI Inference, Cache, Image Processor, Real-Time Metrics, Edge Pulse, Live Ingest, Connectors), confirm what the product does before drawing it: read `product-marketing/products/<build|store|secure|observe|platform>/<product>/` in the azion-kb MCP or the Azion documentation. When you can't confirm a connection, leave it out and say so in `notes`. Never relabel a competitor feature as an Azion product.

## Placing nodes to keep lines clear

compose.mjs routes like the renderer and warns when a line runs through a node or a label is covered. Fix warnings with placement rather than by ignoring them:

- Fan-out from one node to two: put the targets in the next column without `row` (they land above and below the center line).
- A line that skips a column leaves along the source's row and bends in the middle of the skipped column toward the target's row. Put source and target on the same row and keep that row empty in the columns between. Example: Functions at `row: -1` reaching an external ERP at `row: -1`, while SQL Database and KV Store in the column between sit at `row: 0` and `row: 2`.
- Two nodes in the same column need a free slot between them (`row: -1` and `row: 1`, not `-1` and `0`) so a vertical line and its label fit.
- When three or more columns fan in and out, split into two diagrams (overview and detail) instead of crowding one.

## Labels

- Node label: the official product name, or a plain noun for external parts ("Origin server", "Payment provider"). The subtitle says what it does here ("Cache & route", "Catalog").
- Connection label: the operation or protocol in one to three words ("HTTPS", "Query", "Read / write", "Cache miss", "Logs"). Sentence case.
- Boundary label: ownership, uppercase (`AZION PLATFORM`, `YOUR BACKEND`).
- Title: what the architecture achieves, in sentence case ("Secure web delivery"). Description: one sentence that says how.
- Notes: always state assumptions, for example "Conceptual architecture. Configure WAF rules, cache policies, and origin access for your workload."
- When the user asks for Portuguese or Spanish:
  - Translate titles, descriptions, subtitles, connection labels, customer-side boundary labels, and notes.
  - Keep product, platform, and platform resource names in English, including the `AZION PLATFORM` boundary.
  - The naming guide doesn't settle feature names such as Rules Engine or Network Lists. Keep the English name shown in the Console unless the user asks otherwise, and use the same choice throughout.
  - The footer legend ("Request flow", "Async flow") is fixed English text in the renderer; mention it when you deliver.

## Sizing a diagram

- One diagram, one story. Aim for 4–10 nodes and at most 6 columns; past about 12 nodes, split into an overview and detail views.
- The default 1120 × 600 canvas fits 4 columns with two boundaries; compose widens it as needed.
- `numbered: true` suits step-by-step flows. Order `edges` by step, because numbers follow the array.
- Use `theme: "light"` only for white backgrounds (documents, slides with light themes); dark is the Azion default.

## Migration and comparison diagrams

Draw what changes as one left-to-right flow: Azion takes over the front of the request path, and whatever stays with the current provider sits in its own boundary named after it (`AWS`, `GOOGLE CLOUD`). `assets/examples/cloudfront-migration.spec.json` is the starter: users → Firewall → Applications inside `AZION PLATFORM`, then S3 and EC2 in an `AWS` boundary as origins.

- Pick vendor icons and labels from "Competitor icons" in naming.md; the equivalents table there lists the service each Azion product replaces.
- One boundary per vendor; a boundary can't share a column with another, so give each its own columns.
- To show "before" and "after", make two diagrams with the same columns rather than one crowded canvas. Name the ids `<story>-before` and `<story>-after`.
- Say in `notes` which parts are conceptual and what the reader configures (origins, DNS cutover).

## Editing an existing diagram

- If you made it with compose, keep the spec next to the output (`<id>.spec.json`), edit the spec, and recompose. This keeps the layout consistent.
- If it came from Diagram Studio or the CLI as an SVG, get the JSON first with `compose.mjs --extract exported.svg --out diagram.json`. An SVG without the embedded model (from any other tool) can't be edited; rebuild it from a spec.
- Edit that JSON in place:
  - Change text, icons, and tones freely.
  - Move nodes in multiples of 8 inside the content area.
  - Resize boundaries so they still enclose their members.
  - Never run `layout` or `--layout` on it; they scatter nodes out of their boundaries.

  Then run `compose.mjs --check` and `validate`.
- When the change is structural (new columns, new boundaries, many new nodes), it's faster to write a spec that reproduces the diagram and compose it.
- Keep `id` stable when updating so `render --out-dir` overwrites the same files (with `--force`). A UUID `id` (from `create --template` or Diagram Studio) makes unreadable file names; replace it with a slug once.
