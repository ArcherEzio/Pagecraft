# Pagecraft asset packs

Pagecraft loads reusable visual assets from `assets/asset-manifest.json`. This lets ordinary background and plate templates be added as files plus JSON, without editing `index.html`, the main CSS, or `js/app.js` each time.

## Folder conventions

- `backgrounds/` — photographic or illustrated background images.
- `plates/` — transparent PNG/WebP surface artwork used behind page content.
- `effects/` — optional JavaScript/CSS effect modules, such as snowfall.
- `decorations/`, `fonts/`, `icons/`, `images/` — existing reusable visual resources.

Use paths relative to the Pagecraft project root, for example `assets/backgrounds/my-forest.webp`. Do not start paths with `/`; this keeps assets working on GitHub Pages project sites.

## Add an ordinary image background

1. Copy the image into `assets/backgrounds/`.
2. Add an object to the `backgrounds` array in `asset-manifest.json`:

```json
{
  "id": "misty-coast",
  "name": "Misty Coast",
  "description": "A quiet coastal photograph.",
  "type": "image",
  "image": "assets/backgrounds/misty-coast.webp",
  "fit": "cover",
  "position": "center center",
  "finish": "matte"
}
```

The entry appears in the Background recommended-presets list. `fit` may be `cover` or `contain`; `position` uses normal CSS background-position values. `finish` uses the Pagecraft surface finish names.

## Add an ordinary plate

1. Copy a transparent PNG/WebP into `assets/plates/`.
2. Add an entry under `platePresets` in `asset-manifest.json`:

```json
"my-paper": {
  "name": "My paper",
  "category": "Paper · Heritage",
  "swatch": "url('assets/plates/my-paper.webp') center / cover no-repeat",
  "defaultRadius": 0,
  "css": "background-color:#e4cfaa;background-image:url('assets/plates/my-paper.webp');background-position:center;background-size:100% 100%;background-repeat:no-repeat;border:0;box-shadow:0 14px 34px rgba(39,24,10,.22);"
}
```

The new plate appears in both the plate studio and the compact Form preset list. The `css` value is applied to the plate surface; `swatch` is used for its library preview. `defaultRadius` is optional.

## Add an optional animated or interactive effect

An effect is a small asset module registered under the manifest's `effects` array:

```json
{
  "id": "my-effect",
  "script": "assets/effects/my-effect.js",
  "stylesheet": "assets/effects/my-effect.css"
}
```

The JavaScript file registers itself on `window.PagecraftEffectsRegistry` and implements `mount(root, options)`; it may also implement `exportBundle(options)` returning `{ "markup": "...", "script": "...", "css": "..." }` so exported pages can carry the effect. Keep effect code self-contained and scoped below the supplied root. Respect `prefers-reduced-motion`, avoid capturing pointer events, and do not depend on editor-private functions.

Then add `effect` and optional `effectOptions` to an image background entry:

```json
"effect": "my-effect",
"effectOptions": { "density": 40 }
```

The background selector will mount the named effect automatically. The editor core only provides the manifest loader and effect lifecycle contract; individual effect visuals live in their own asset files.

## Asset pack metadata

Use `assetPacks` to group related assets by `id`, `name`, `version`, and `description`. Add the pack ID to related background/plate/effect entries as `assetPack` where useful. This is descriptive metadata and does not change how presets render.

## Important publishing note

Keep the `assets/` directory alongside the Pagecraft application when publishing the tool. Exported webpage HTML that uses an asset-backed background or plate references these repository-relative asset paths, so publish/copy the needed `assets/` files alongside that exported page too.
