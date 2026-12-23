# Pagecraft design library

`design-library.json` is the catalog loaded by the editor at startup. It supplies reusable choices for backgrounds, decorative patterns, surface finishes, palettes, typefaces, button shapes and plate presets. Add new catalog entries here rather than hard-coding another option into the editor.

## Add a decorative pattern
1. Add an SVG under `../assets/decorations/`. Use `currentColor` in the reusable asset file.
2. Add a `decorations` entry with a unique `id`, readable `name`, relative `asset` path and matching `renderer` key.
3. Add the corresponding renderer branch in `js/app.js` inside `renderDecorationSVG`. This is required because the canvas renders decorations as inline SVG, not as an external image.

## Add a typeface
Add a `[display name, CSS font-family]` pair under `fonts.professional` or `fonts.editorial`, then add its Google Fonts family to the stylesheet link in `index.html` and the export link in `js/app.js`.

## Add backgrounds, palettes, finishes, shapes or plates
Use `data/design-library.json` for editor-native design choices such as palettes, finishes, fonts and SVG decorations. For reusable image-based backgrounds, plate artwork and optional visual effects, use `assets/asset-manifest.json` instead. The asset manifest is merged into this design catalogue at startup. That means new image backgrounds and plate templates can be installed by adding files under `assets/` and adding manifest entries, without changing the core interface code. See [`../assets/README.md`](../assets/README.md) for the full asset-pack contract and examples. Express Mode colour stories belong under `guidePalettes` with `name`, `description`, and a `colors` object containing `bg`, `paper`, `ink`, `muted`, `accent` and `line`. Button palettes provide `background`, `hoverBackground`, `text`, `outlineText` and `borderColor`. Finish IDs must have a CSS treatment in `surfaceOverlay` and, where SVG collections use them, a corresponding treatment in `svgSurfaceGradient`. New shapes must also have a `shapeClip` definition.

## Major colour families and shades
The `colorFamilies` object contains the two-level colour menu used by every HEX colour control. Each family has a readable `name` and a `shades` object keyed by shade values (`50` through `900`), with each value stored as a six-digit HEX code. To add a new major colour, add another family with the same structure. The editor keeps manual HEX entry available and maps manually entered values to the nearest listed shade for orientation.

## Temporarily hidden design controls
Decorative creation is currently absent from the Add to Page menu. The SVG renderers and editor support remain in the code so projects that already contain decorative elements can still display and edit them. The empty Decorative layer group is omitted until a legacy decorative item exists.
