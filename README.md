# Grainroom

A small, local-first, film-inspired point-and-shoot PWA.

## Features in this starter

- Film Roll mode (24 or 36 exposures) and unlimited Free Shoot mode
- Twelve film-inspired looks
- Optional 35mm sprocket-hole border, digital date stamp, edge-based light leak, grain and vignette
- Selectable 3:2, 4:3, 1:1 and 16:9 capture ratios
- Local photo storage using IndexedDB
- Gallery grouped by film roll
- Individual JPEG download
- Installable PWA shell and basic offline asset caching
- No account, backend, or photo upload

## Important limitations

- Camera access requires HTTPS (or localhost) and explicit permission.
- Browser camera capabilities vary. Torch/flash is only available where the browser exposes the `torch` capability.
- The film looks are lightweight creative approximations, not calibrated film-stock emulations.
- Processing runs on the device. Large images can take a moment and may use significant memory.
- Photos and rolls are stored in this browser's IndexedDB. Clearing site data or changing browsers/devices can remove or make them inaccessible.
- This starter captures JPEG frames from the browser camera stream. It does not provide native camera controls, RAW capture, guaranteed autofocus, or the full computational photography pipeline of a native camera app.
- Batch export creates a ZIP archive locally in the browser; no third-party ZIP library is required.

## Test It

https://riririd3.github.io/grainroom
