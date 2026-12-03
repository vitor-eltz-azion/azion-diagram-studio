# Third-party notices

- **Azion Webkit icons**: version 4.1.1, sourced from `packages/icons/src/svg-raw/{ai,pi}` in [Azion Webkit](https://github.com/aziontech/webkit). Copyright (c) 2026 Azion Technologies. MIT; see `assets/licenses/icons-MIT.txt`.
- **Webkit color tokens**: sourced from `packages/theme/src/tokens/primitives/colors`. Copyright (c) 2023 Azion Technologies. MIT; see `assets/licenses/webkit-MIT.txt`.
- **Sora Regular**: Copyright 2019 The Sora Project Authors ([source](https://github.com/sora-xor/sora-font)). SIL Open Font License 1.1; full notice in `assets/licenses/Sora-OFL.txt`. Original font copied from Webkit's `apps/fonts/sora/Sora-Regular.ttf`.
- **Proto Mono**: the local Webkit font identifies Copyright (c) 2021 ATK Studio, all rights reserved. Its font binary is not included in this npm package. Users can provide a licensed local copy through `AZION_DIAGRAM_MONO_FONT` or the API's `monoFont` option.
- **Competitor architecture icons** (`assets/vendor-icons/{aws,azure,cloudflare,gcp}`, compiled into `src/generated/vendor-assets.ts`): official icons published by Amazon Web Services, Microsoft, Cloudflare, and Google for architecture diagrams. They are **not** covered by this package's MIT license; each folder's `LICENSE-NOTICE.md` and `manifest.json` record the source release, terms, and required attribution. Use each icon only to represent that vendor's own service, and don't alter, crop, or recolor the multicolor icons. Monochrome glyphs are rendered with `currentColor` so they stay visible in dark mode.
  - **AWS**: AWS Architecture Icons, `Icon-package_07312026`. Amazon Web Services, AWS, and the AWS service names and icons are trademarks of Amazon.com, Inc. or its affiliates.
  - **Azure**: Azure Public Service Icons V24, under Microsoft's icon terms (architecture diagrams, training materials, and documentation only).
  - **Cloudflare**: product icons from `cloudflare/cloudflare-docs` at `faba034`, © Cloudflare, Inc., licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modified: normalized SVG markup and `currentColor` fills. Cloudflare and its product names are trademarks of Cloudflare, Inc.
  - **Google Cloud**: Google Cloud product, category, and legacy icons from cloud.google.com/icons. Google Cloud and related product names and icons are trademarks of Google LLC.

Dependency licenses are shipped with their respective npm packages. Azion and other product names and logos remain their owners' marks. See `assets/provenance.json` for asset paths and versions.
