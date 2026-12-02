# Fable loaders

Fable's series lives beside Astra's (`v0.x.html`, `index.html`, `README.md` — not touched). Files are `fable-v0.N.html`; never edit a shipped number, copy to the next one.

## fable-v0.1 — Follow the White Rabbit

Matrix rain → a portal tears it open → a yellow submarine surfaces out of the code tunnel onto a light-speed rainbow road → a white rabbit in shades dances on the conning tower until the app is ready → jump to light speed, white flash, reveal.

One HTML file, one `<canvas>`, one inline script. No libraries, fonts, images or network. Everything is drawn procedurally, so it paints as soon as the inline script parses.

- `RabbitLoader.finish()` — call when the app is usable. Plays the ~1.1s exit. `finish({instant:true})` skips it.
- `RabbitLoader.progress(0..1)` — optional. The four portholes become a real gauge and the caption shows a percentage. Never called → portholes just chase; no fake numbers.
- `RabbitLoader.replay()` — restart.
- `window` event `rabbitloader:done` fires when the loader is gone.
- `data-content="#app"` on `#rabbit-loader` — that element is kept `inert` until done.
- `data-auto="load" data-min="5"` — finish on window `load`, but not before 5s (the submarine finishes surfacing at ~4.9s).
- Click / tap anywhere: the rabbit does a spin-jump. Pointer moves parallax the scene.
- `prefers-reduced-motion`: one still frame of the full scene, instant exit.

Embedding: copy the critical `<style>` rules for `#rabbit-loader` / `.rl-cap` and the `BEGIN LOADER … END LOADER` block to the top of `<body>`; drop the preview header/footer/main.

Checked at 800×600 and 375×812: intro, surfacing, dance, click-jump, exit, reveal, no console errors.

## fable-v0.2 — New Hope (Fable's take)

Same theme as Astra's `v0.1`–`v0.4` (SVG + CSS, slider instrument), drawn on canvas as a timed sequence instead: one heartbeat in the dark → the hexagon draws itself → orbits, facets and prism beams switch on → an infinite heart tunnel runs inside the hexagon → the neon title flickers on. Exit flies through the heart into a warm white flash.

- `HeartLoader.finish()` / `.progress(0..1)` / `.replay()`, event `heartloader:done`, same `data-content` / `data-auto` / `data-min` attributes as fable-v0.1.
- `progress()` lights the six hexagon facets as a gauge; without it they chase.
- Click / tap: a hexagonal shockwave and a burst of hearts.
- No sliders or saved settings; Astra's `v0.4` is the tunable one.

Checked at 800×1454 (tall pane): assembly, title, click burst, exit, reveal, no console errors. Landscape not yet checked.

## fable-v0.3 — White Rabbit, 3D rabbit

Copy of fable-v0.1 with only the rabbit changed: it is now a 3D figure built from shaded spheres, turned in real 3D and depth-sorted each frame, still on the one 2D canvas with no libraries. It sways side to side while dancing and does a double 360° spin on the jump (every 9s, or on click/tap). Shades, nose and chest heart disappear behind the body when it turns away. Submarine, portal and API are unchanged from v0.1.

Checked at 800×600: dance, turn, click spin-jump, no console errors.

## fable-v0.4 — White Rabbit, low-poly rabbit

Copy of fable-v0.3 with the sphere rabbit ("Michelin") replaced by a flat-shaded triangle mesh in the style of the Marsita builder: subdivided icosahedra for body and head, 3–5 sided tapered tubes for ears and limbs, one colour per facet from a fixed light. Triangles are rotated, back-face culled and depth-sorted each frame on the same 2D canvas; still no libraries. Dance, sway, double-spin jump, scene and API unchanged.

Checked at 800×600: dance, turn, click spin-jump, no console errors.

## fable-v0.5 — White Rabbit, full 3D scene

First three.js version: everything is a 3D model in one WebGL scene. The submarine is the Meshy model `2026-11-15-Meshy_AI_Submarine_Low_Poly_Li_1115043036_texture.glb` (3.8 MB, set in `data-model`); the tunnel (12-sided tube with streaming glyphs and rings), portal rim, swirl arcs, shards, five faceted planets and the rabbit are built in code. The submarine travels out of the tunnel once its model has loaded; a plain yellow capsule stands in if the model fails.

- Same API as fable-v0.1: `RabbitLoader.finish()` / `.progress()` / `.replay()`, event `rabbitloader:done`, `data-content`, `data-auto`, `data-min`. `progress()` only shows a percentage in the caption (no porthole gauge).
- Not zero-dependency any more: three.js 0.160 loads from the jsdelivr CDN and the model is a separate file. Must be served over http (not `file://`).
- Tunables at the top of the submarine block: `SUB_SCALE`, `SUB_NOSE` (which end leads), `DECK` (rabbit height on the tower).

Checked at 800×600: portal opening, submarine emerging, dance, click spin-jump, exit, reveal, no console errors. Mobile and reduced-motion not checked.

## fable-v0.6 — Neon tunnel (`fable-v0.6.js`)

Just the tunnel: neon rings and mirrored glyph rain on the walls, flying forward for 3s, then a flash and the tunnel mouth tears open from the centre onto the real page underneath (~1.15s). 2D canvas, no dependencies, ~6 KB. Click / tap / any key skips to the exit. Event `pctunnel:done`. Reduced motion: does nothing.

Test hook on the vote page only, first line of `<body>` in `/vote/index.html`: the script loads only when the URL has `?loader` (e.g. `/vote/?loader=true`); without it the page is unchanged.

Checked at 800×600 on `/vote/?loader=true`: tunnel, exit, page revealed, no console errors; `/vote/` without the flag unchanged.

## fable-v0.7 — Light channel from outside + 100-tile fracture (`fable-v0.7.js`)

The tunnel is now seen from outside: a neon tube of perspective rings and glyph rain crossing the screen diagonally, with a white ray of light down its core, growing out from the far end. After 3s neon seams crack the frame into ~100 tiles (grid sized to the screen's aspect); each tile pops, spins and flips edge-on on its own random delay radiating from the centre, still animating the tunnel, and the real page shows through where it was. ~1.2s. Same skip, event and reduced-motion behaviour as v0.6. The `?loader` hook on `/vote/` now loads v0.7.

Checked at 800×600 on `/vote/?loader=true`: channel, crack, tiles flipping over the page, clean finish, no console errors.

## fable-v0.8 — Matrix portal + psychedelic cell morph (`fable-v0.8.js`)

The v0.5 portal view on its own (no rabbit, submarine, planets or shards): teal rim, glyph tunnel trailing off at an angle with a wireframe skin, rainbow swirl arcs, light-speed streaks. After 3s a fragment shader takes the rendered frame and cracks it into ~100 Voronoi cells whose lattice is domain-warped by fbm noise and whose seeds orbit, so the cracks flow like liquid. Each cell then, on its own timing (random + distance from centre): swirls and zooms its piece of the portal, a third of them fold into 6-way kaleidoscopes, RGB channels split, thin-film iridescence (cosine palette over fbm) washes in, and it burns away along a noisy glowing edge, revealing the real page. ~2s.

three.js 0.160 is dynamically imported from jsdelivr; if that or WebGL fails, the dark cover fades out after 3s. Same skip, event and reduced-motion behaviour as v0.6/v0.7. The `?loader` hook on `/vote/` now loads v0.8.

Checked at 800×600 on `/vote/?loader=true`: portal, liquid cracks, cells burning away to the page, clean finish, no console errors.
