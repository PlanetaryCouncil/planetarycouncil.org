# Planetary Council loader

## Website entry point

The homepage includes `loader/latest.js`. This stable entry point embeds the current
`index.html` in an isolated frame with `?embed=1`, so its styles and editing controls
do not affect the website. Edit `index.html` here to update the website's loader;
there is no versioned filename to change in the main website. Numbered snapshots
remain unchanged, and opening `index.html` directly still shows the full editor.

The embedded preview sends `{ type: 'pc-loader:ready' }` to its parent when its
artwork is initialized. The parent sends `{ type: 'pc-loader:finish' }` when the
homepage DOM is ready; the small bridge at the end of `index.html` calls
`HopeLoader.finish()`. Preserve the embed styles and bridge when promoting a new
preview to `index.html`, adapting the finish call if the new artwork uses another
API. No minimum display time is imposed. Reduced motion skips the overlay. Skip
animation, a failed frame, or a five-second fallback also reveals the website.

`loader/` is a separate Git checkout. Its changes must be shipped alongside the
main website changes, and the published site must serve `loader/latest.js` and
`loader/index.html` at those paths. Updating the local checkout alone does not
publish either repository. Preview through an HTTP server rather than `file://`.

## V0.4 — Living composition

40 sliders, each with an editable numeric value, editable minimum/maximum, Mutate checkbox, speed in cycles/minute, and Ease in-out / Linear / Random drift / Constant mode. Linear travels back and forth at a constant rate. Random drift interpolates smoothly between fresh targets; Constant or speed zero holds the current value. Units retain their meaning (seconds, pixels, degrees, percent); numeric fields accept scientific notation. Value edits expand the slider range if needed. Mutation uses the chosen min/max. Categorical controls round to whole-number choices.

Facet fill defaults to 80%; inner shade defaults to 72%. The foundation adds concentric elliptical curves, curved floor lines, a glowing central source and a breathing pyramid. Seven foundation controls adjust width, depth, ring count, pyramid height, expansion, period and opacity.

Pause freezes CSS animations and mutation; Finish stops modulation until Replay. Hidden tabs, the settings dialog and reduced-motion preference suspend modulation. Geometry updates preserve existing CSS animation positions; changes run at up to 20 updates/second. The base and other CSS motion still animate smoothly between edits.

Local storage key `hope-v04` stores values, bounds and modulation configuration. Export / import opens editable JSON with a Download JSON button and Apply JSON button. Import validates the complete preset before applying anything. `v0.4-defaults.json` is the shipped default composition. Reset restores those defaults. Stop mutations turns off all modulation without resetting the composition. Named older versions remain unchanged.

Finite numbers are accepted within ±1e100. Rendering bounds keep the browser responsive: geometry ±10000, counts 0–300, opacity 0–100%, positive durations at least 0.05s; mutation computation caps speed at 600 cycles/minute. Inputs/presets retain the requested values, while physical rendering uses those bounds. Infinity/NaN and invalid min/max pairs are rejected. Settings preserve the composition, not the exact random generator phase.

Verified in browser: 40 mutation controls; custom inward range 10–140 and speed 30 exported correctly; invalid import rejected; valid import and reload preserved values/ranges/checkboxes/speed; Pause held a changing value still; Reset restored defaults; no browser console errors. Visual inspection confirmed filled facets, the curved foundation and pyramid.

## V0.3 — Art instrument

31 native sliders in six collapsible HUD sections. No GUI dependency or external resources. Hide HUD recentres the composition; Show HUD restores the controls. Settings persist in localStorage under `hope-v03`; Reset composition removes saved settings and restores defaults.

- Spectrum: tips move from the hexagon toward the heart centre (100% meets at x=300); spread, angle, angular sway, opacity and colour shift.
- Hexagon: six separately drawn facets; adjustable band thickness, outline weight, breathing, stripes/dots/grid, pattern opacity and spacing.
- Orbits: 1–9 ellipses; radius, roundness, angle spacing, tilt, expansion, rotation period; Together, Ripple and Squeeze expansion modes.
- Guiding stars: size, pulse depth, pulse period and circulation; circulation at zero holds positions still.
- Deep sky: 0–100 twinkling stars; 0–12 staggered meteor trails and a shower interval. Seeded positions keep the starfield stable while editing; meteor paths loop rather than generating continual random events.

CSS handles continuous motion; JavaScript redraws only the relevant SVG group on slider changes. V0.3 uses JavaScript to generate the configurable geometry; V0.1/V0.2 remain the simpler inline artwork baselines. Reduced motion disables animation and hides meteors. This is the interactive art edition, not yet embedded into the main website.

Verified in browser: tips meet at centre, nine ellipses render, all six facets receive the selected pattern, twelve meteor trails render, pause works, saved controls restore on reload, reset restores defaults, and HUD hiding recentres the artwork. Visual composition checked after reveal.

## V0.2 — Slow reveal & artwork controls

Assembly defaults to 4 seconds per layer, with overlapping starts; the final layer settles at about 5.6 seconds. The preview remains on screen until Finish loading is pressed. Seven nested colour bands form each spectrum wing, with differing opacity and a 5-second expansion/contraction cycle. The inner hexagon now breathes independently of its reveal animation.

The collapsible, scrollable menu names each element: Reveal, Spectrum wings, Inner hexagon, Heart and Orbital rings. Eight sliders adjust assembly time, breathing cycle, wing spread, wing opacity, colour shift, hexagon expansion, heart expansion and rotation period. Pause/Resume freezes CSS animations; Replay restarts the reveal; Reset controls restores defaults and replays. Controls are session-only and require JavaScript; the artwork does not. Reduced-motion preferences are still respected.

Browser checked: all eight sliders update their CSS properties, Pause/Resume toggles the paused state, Reset restores defaults, and Finish reveals the preview content. No libraries or external resources added. This remains a standalone experiment, not integrated into the site's loading lifecycle.

## V0.1 — New Hope

Open `index.html` for the current V0.4 preview. Named snapshots `v0.1.html`, `v0.2.html` and `v0.3.html` preserve each iteration.

One HTML file. Inline SVG, CSS animation, a small completion hook. No fonts, raster artwork, libraries, CDN, build step or network dependencies. The reference image inspires the heart, orbital geometry and warm palette; it is not loaded by the page.

The layers assemble in approximately 700ms and then breathe/rotate until ready. Finish loading demonstrates the 180ms exit; Replay restarts the assembly. Reduced-motion users get the complete still artwork and an immediate exit. The preview deliberately remains visible until Finish loading is pressed.

## Integration

Place the critical artwork styles in the head, and the `BEGIN LOADER` / `END LOADER` block first in the body, ahead of external scripts and styles. Remove preview header/footer/main and their CSS. Adapt the small completion hook to your real content container, keeping the app inert while the loader is active. Call `HopeLoader.finish()` when your app is usable, including its error/fallback UI. No arbitrary minimum loading duration is needed. For a static page, use a DOMContentLoaded hook instead of waiting for every image to load. The artwork itself requires no JavaScript.

For streaming HTML, send the critical CSS and complete SVG in the initial response chunk and flush it before the heavy remainder. An unfinished SVG is not guaranteed to paint incrementally. Proxy buffering, compression, browser paint scheduling and network latency affect first paint: 0.01 seconds is an aspiration, not a guarantee. This version's layer timing is a visual assembly, not measured byte progress.

## Next versions

Keep changes small and explicit in this file. Preserve V0.1–V0.4; create V0.5 for the next iteration and update index.html.
