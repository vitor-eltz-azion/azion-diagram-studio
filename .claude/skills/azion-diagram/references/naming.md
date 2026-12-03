# Azion naming for diagrams

Source of truth: `company-definitions/product-naming.md` in the Azion knowledge base (azion-kb MCP). When it disagrees with this file, it wins. Product and resource names stay in English in every language.

## Contents

- Product and resource icons
- Products without a dedicated icon
- Generic components (pi-*)
- Competitor icons (aws-*, azure-*, cf-*, gcp-*)
- Icons to avoid
- Forbidden and deprecated terms
- Boundary labels

## Product and resource icons

The label is the official name, exactly as written. The node's role goes in the subtitle. Tone is `azion`.

| Category | Official name | Icon |
| --- | --- | --- |
| Build | AI Inference | `ai-edge-ai` |
| Build | Cache | `ai-tiered-cache` |
| Build | Functions | `ai-edge-functions` |
| Build | Live Ingest | `ai-live-ingest` |
| Build | LoRA Fine-Tune | `ai-lora` |
| Build | Orchestrator | `ai-edge-orchestrator` |
| Store | KV Store | `ai-edge-kv` |
| Store | Object Storage | `ai-edge-storage` |
| Store | SQL Database | `ai-edge-sql` |
| Secure | Edge DNS | `ai-edge-dns` |
| Secure | Load Balancer | `ai-load-balancer` |
| Secure | Origin Shield | `ai-origin-shield` |
| Secure | WAF (or Web Application Firewall) | `ai-waf-rules` |
| Observe | Data Stream | `ai-data-stream` |
| Observe | Edge Pulse | `ai-edge-pulse` |
| Observe | Real-Time Events | `ai-real-time-events` |
| Observe | Real-Time Metrics | `ai-real-time-metrics` |
| Platform resource | Applications | `ai-edge-application` |
| Platform resource | Firewall | `ai-edge-firewall` |
| Platform resource | Connectors | `ai-edge-connectors` |
| Platform resource | Real-Time Purge | `ai-real-time-purge` |
| Platform resource | Certificate Manager | `ai-digital-certificates` |
| Platform resource | Custom Pages | `ai-custom-pages` |
| Platform resource | Workloads | `ai-workloads` |
| Platform resource | API | `ai-azion-api` |
| Platform resource | CLI | `ai-azion-cli` |
| Platform resource | Terraform Provider | `ai-terraform` |
| Feature | Tiered Cache (a Cache feature) | `ai-tiered-cache` |
| Feature | Network Lists (a Firewall feature) | `ai-network-lists` |
| Feature | Variables | `ai-variables` |
| Offering | Marketplace | `ai-marketplace` |

WAF is a module of Firewall. Pick one node, never both doing the same job:

- The user names WAF, or the story is about application-layer attacks: a `WAF` node with `ai-waf-rules`.
- The story is the security layer in general, or several modules together (WAF, Network Shield, DDoS Protection): a `Firewall` node with `ai-edge-firewall`, naming the modules in the subtitle (`WAF rules`, `WAF & DDoS`).

The CLI's `icons` command still prints legacy labels for some icons ("Edge Ai", "Edge Orchestrator", "Edge Connectors", "Waf Rules", "Real Time Events", and "DNS" for `ai-edge-dns`). Use the names in this table instead.

## Products without a dedicated icon

Use a generic glyph and set `tone: "azion"` (compose.mjs does this automatically when the label is one of these names).

| Official name | Icon |
| --- | --- |
| Application Accelerator | `pi-bolt` |
| Image Processor | `pi-image` |
| Bot Manager | `pi-shield` |
| Network Shield | `pi-shield` |
| DDoS Protection (platform resource) | `pi-shield` |
| Console (platform resource) | `pi-desktop` |
| Copilot (platform resource) | `ai-sparkles` |

## Generic components (pi-*)

Anything that isn't Azion uses a `pi-*` icon and `tone: "neutral"`. Find more with `npx -y azion-diagram icons --search <term> --family General`.

| Component | Icon |
| --- | --- |
| Users, audience | `pi-users`, `pi-globe` |
| Browser, mobile app | `pi-desktop`, `pi-mobile` |
| API clients | `pi-code` |
| Bots, automated traffic | `pi-cog` |
| Origin server, backend | `pi-server` |
| Cloud provider | `pi-cloud`, `pi-amazon`, `pi-google`, `pi-microsoft` |
| Database you run | `pi-database` |
| On-premises data center | `pi-building` |
| Analytics, SIEM | `pi-chart-line` |
| Identity provider, secrets | `pi-key` |
| Payments | `pi-credit-card` |
| CI/CD, repository | `pi-github` |
| Alerts, notifications | `pi-bell` |
| Email | `pi-envelope` |
| Store front, ecommerce | `pi-shopping-cart` |

Framework and third-party logos in the `ai-*` set (`ai-next`, `ai-nuxt`, `ai-react`, `ai-vue`, `ai-astro`, `ai-angular`, `ai-hono`, `ai-redis`, `ai-turso`, `ai-graphql`, and similar) are not Azion products: keep them `neutral`.

## Competitor icons (aws-*, azure-*, cf-*, gcp-*)

The catalog ships official architecture icons from four vendors for migration and comparison diagrams: `AWS` (`aws-*`), `Azure` (`azure-*`), `Cloudflare` (`cf-*`), and `GCP` (`gcp-*`). List a family with `npx -y azion-diagram icons --family AWS`; `--search` also matches categories and keywords (`cdn`, `serverless`, `waf`).

- **Only for that vendor's own service.** Never put a vendor icon on an Azion node or on a generic component; the vendors' terms forbid representing other products with their icons.
- **Label with the vendor's official name**, as the `icons` command prints it (`CloudFront`, `Front Door`, `Workers`, `Cloud CDN`). Shorten to 18 characters when needed (`Front Door and CDN profiles` → `Front Door`).
- **Prefix the vendor when the name collides with an Azion product** (`AWS WAF`, `Cloudflare Cache`, `Azure Functions`). compose.mjs warns on `WAF`, `Cache`, `Functions`, `Firewall`, `Load Balancer`, `SQL Database`, `DDoS Protection`, `Certificate Manager`, and the other Azion names.
- **Tone stays `neutral`** (compose.mjs infers it). The multicolor icons keep their vendor colors; monochrome ones (Cloudflare, AWS generic resources) follow the theme.
- **Their own boundary, never AZION PLATFORM.** Name it after the vendor (`AWS`, `AZURE`, `GOOGLE CLOUD`, `CLOUDFLARE`) or the role (`CURRENT PROVIDER`, `ORIGIN ENVIRONMENTS`).
- **Keep it factual.** Show where each service sits in the flow; never mark a competitor as failing or worse in the drawing. Comparisons belong in the copy around the diagram.
- AWS has generic actors (`aws-users`, `aws-client`, `aws-internet`); Cloudflare and GCP don't. Prefer `pi-users`/`pi-globe` for users in an Azion diagram.

Closest equivalents, for the "before" side of a migration diagram:

| Azion | AWS | Azure | Cloudflare | Google Cloud |
| --- | --- | --- | --- | --- |
| Applications, Cache | `aws-cloudfront` | `azure-front-door`, `azure-cdn-profiles` | `cf-cache` | `gcp-cloud-cdn`, `gcp-media-cdn` |
| Functions | `aws-cloudfront-functions`, `aws-lambda` | `azure-edge-actions`, `azure-function-apps` | `cf-workers` | `gcp-cloud-functions`, `gcp-cloud-run` |
| Firewall, WAF | `aws-waf`, `aws-shield` | `azure-web-application-firewall`, `azure-ddos-protection` | `cf-waf`, `cf-ddos-protection` | `gcp-cloud-armor` |
| Bot Manager | `aws-waf-bot-control` | — | `cf-bots`, `cf-turnstile` | — |
| Object Storage | `aws-s3` | `azure-blob-storage` | `cf-r2` | `gcp-cloud-storage` |
| KV Store | `aws-dynamodb`, `aws-elasticache` | `azure-cosmos-db`, `azure-cache-redis` | `cf-kv`, `cf-durable-objects` | `gcp-firestore`, `gcp-memorystore` |
| SQL Database | `aws-rds`, `aws-aurora` | `azure-sql-database` | `cf-d1` | `gcp-cloud-sql`, `gcp-spanner` |
| Edge DNS | `aws-route-53` | `azure-dns-zones` | `cf-dns` | `gcp-cloud-dns` |
| Load Balancer | `aws-elastic-load-balancing`, `aws-global-accelerator` | `azure-load-balancer`, `azure-traffic-manager` | `cf-load-balancing` | `gcp-cloud-load-balancing` |
| Certificate Manager | `aws-certificate-manager` | `azure-app-service-certificates` | `cf-ssl` | `gcp-certificate-manager` |
| AI Inference | `aws-bedrock` | `azure-openai`, `azure-foundry-models` | `cf-workers-ai`, `cf-ai-gateway` | `gcp-vertex-ai` |
| Data Stream | `aws-data-firehose`, `aws-kinesis` | `azure-event-hubs` | `cf-logs` | `gcp-cloud-logging`, `gcp-pubsub` |
| Real-Time Metrics | `aws-cloudwatch` | `azure-monitor` | `cf-analytics` | `gcp-cloud-monitoring` |
| Image Processor | — | — | `cf-images` | — |

The table maps roles, not feature parity. Confirm a specific capability claim in the azion-kb MCP before writing it in a label or the notes.

## Icons to avoid

| Icon | Why | Use instead |
| --- | --- | --- |
| `ai-edge-nodes` | "Edge nodes" is a forbidden term | The AZION PLATFORM boundary |
| `ai-domains` | Domains is a legacy resource | `ai-workloads` (Workloads) |
| `ai-edge-services`, `ai-edge-libraries` | Legacy products | The current product icon |

Never invent an icon name. `validate` rejects unknown names.

## Forbidden and deprecated terms

Applies to every text field: title, description, notes, labels, subtitles, connection labels, and boundaries.

| Don't write | Write |
| --- | --- |
| Edge Application | Applications |
| Edge Functions | Functions |
| Edge Firewall | Firewall |
| Edge Connector | Connectors |
| Edge AI | AI Inference |
| Edge Cache | Cache |
| Edge Orchestrator | Orchestrator |
| Edge KV | KV Store |
| Edge Storage, Storage | Object Storage |
| Edge SQL | SQL Database |
| Edge WAF | WAF |
| Data Streaming | Data Stream |
| Image Processing, Image Optimization | Image Processor |
| Application Acceleration | Application Accelerator |
| Real-Time Manager | Console |
| Network Layer Protection | Network Shield |
| Real time metrics (any other casing) | Real-Time Metrics |
| Azion Edge Platform | Azion Platform |
| edge nodes, edge locations, PoPs, points of presence | data centers |
| edge computing | distributed architecture |
| at the edge | on a distributed architecture |

`Edge DNS` and `Edge Pulse` are official names; keep "Edge" in those two.

The diagram's `category` field (Delivery, Compute, Storage, Data, AI, Security, Observability) is gallery metadata required by the schema. It is not the product taxonomy (Build, Store, Secure, Observe) and never appears on the canvas.

## Boundary labels

Boundaries render as uppercase overlines. Use:

- `AZION PLATFORM` for the Azion side (canonical; never "AZION EDGE PLATFORM" or "EDGE"). It's the platform name, so it stays in English in every language.
- Ownership names for everything else: `CONTENT SOURCES`, `ORIGIN ENVIRONMENTS`, `YOUR BACKEND`, `YOUR OBSERVABILITY STACK`, `THIRD-PARTY SERVICES`, `CLIENTS`.
- A narrower Azion scope when it helps: `AZION SECURITY & DELIVERY`.
