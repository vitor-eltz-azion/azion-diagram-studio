# Azure architecture icons: license notice

These SVG files are a curated, minified subset of Microsoft's official Azure architecture icons.
They are not covered by this package's MIT license. Microsoft owns them, and its icon terms govern their use.

- Terms: Azure architecture icons, "Icon terms" (Microsoft)
- Terms URL: https://learn.microsoft.com/en-us/azure/architecture/icons/
- Source: https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V24.zip (V24, July 2026 icon update), retrieved 2026-10-16
- Required attribution: none stated. Microsoft recommends placing the product name near each icon in diagrams.

## Icon terms (verbatim, from the download page and the `Microsoft_Terms_of_Use.pdf` in the ZIP)

> Microsoft permits the use of these icons in architectural diagrams, training materials, or documentation. You can copy, distribute, and display the icons only for the permitted use unless granted explicit permission by Microsoft. Microsoft reserves all other rights.

The PDF in the ZIP words the second sentence as "You may copy, distribute, and display the icons only for the permitted use unless granted explicit permission by Microsoft."

## General guidelines (verbatim)

Do's

- Use the icon to illustrate how products can work together.
- In diagrams, we recommend including the product name somewhere close to the icon.
- Use the icons as they would appear within Azure.

Don'ts

- Don't crop, flip, or rotate icons.
- Don't distort or change icon shape in any way.
- Don't use Microsoft product icons to represent your product or service.

## From `Azure_Icons_FAQ.pdf` in the ZIP (verbatim)

> Can I modify these icons? Icons may not be cropped, flipped or rotated, and their shape may not be distorted or changed.

> Do the icons need to be labeled? Yes, the full name of the service should always appear near the icon, but not so close that it looks like it's overlapping the icon.

> Can I use these icons as part of representative images for my product or service? No, Azure icons may only be used to represent the Microsoft product that it was designed for.

## Processing applied

The files were changed only in their SVG markup. Root width and height were removed, `<title>` was removed, ids were renamed with a unique per-file prefix, and coordinates were rounded to 2 decimals. Geometry, colors, and gradients are unchanged.
