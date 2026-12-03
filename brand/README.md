# JOSTECAHAAN MOTORS brand assets

Slogan: **Driven by Excellence. Defined by Trust.**

## `source/`

The client-approved starter brand package, unchanged, including the designer's
`README.txt`. These files are not served on the website.

## Website files (`public/`)

| File                                                        | Made from                                                                                                                                                                     | Use                                   |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `brand/logo-on-dark.webp`                                   | `Primary-Transparent.png`, charcoal lettering recoloured to the logo's ivory `#F3E8D3` (pixel-identical to `Primary-Dark.png` without its background), cropped without slogan | Header and admin, on dark backgrounds |
| `brand/logo-slogan-on-dark.webp`                            | Same, including the slogan                                                                                                                                                    | Footer                                |
| `brand/logo-on-light.webp` / `logo-slogan-on-light.webp`    | `Primary-Transparent.png`, unchanged colours                                                                                                                                  | Ready for ivory or white backgrounds  |
| `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` | `Monogram-Transparent.png`, recoloured to ivory and gold on charcoal                                                                                                          | Browser tab and home-screen icons     |

## Link-preview image (interim)

`public/og-image.png` is an **unchanged copy** of `source/Jostecahaan-Primary-Dark.png`
(1600 × 1000 px PNG, 52 KB): the JM monogram, wordmark and slogan on charcoal.
It is the picture WhatsApp, Facebook, LinkedIn and X show when someone shares
a link to the website (the `og:image` tag in `index.html`).

It is an interim choice. The recommended size for link previews is
1200 × 630 px (1.91 : 1), so platforms crop this image a little: Facebook
trims the top and bottom edges, and square previews (such as WhatsApp's small
thumbnail) keep only the centre. When the designer supplies a dedicated
1200 × 630 image, replace `public/og-image.png` and update the
`og:image:width`, `og:image:height` and `og:image:type` tags in `index.html`.

## Known issue with the SVG files

The PNG previews are correct. The SVG files do not match them when rendered in
a browser:

- the J and M overlap;
- the gold stroke is a rising swoosh rather than the arch shown in the PNGs;
- "MOTORS" runs into its gold rules.

The SVG lettering is also live text ("Georgia" font), so it looks different on
devices without that font.

**For this reason the website uses the PNG artwork.** Before print or large-format
use, ask the designer for corrected SVGs with the lettering converted to paths,
as their own README also advises.
