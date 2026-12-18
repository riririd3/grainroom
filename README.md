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

## Run locally

Camera access requires a secure context. `localhost` is considered secure by browsers.

With Python installed:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in a modern browser and allow camera access.

## Publish with GitHub Pages

1. Create a new GitHub repository.
2. Upload the contents of this folder to the repository root (not the ZIP itself).
3. In the repository, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Open the published HTTPS URL on your phone.
6. Allow camera access, then use your browser's **Add to Home screen** option.

The app uses relative paths and is designed to work from a GitHub Pages project URL.

## Important limitations

- Camera access requires HTTPS (or localhost) and explicit permission.
- Browser camera capabilities vary. Torch/flash is only available where the browser exposes the `torch` capability.
- The film looks are lightweight creative approximations, not calibrated film-stock emulations.
- Processing runs on the device. Large images can take a moment and may use significant memory.
- Photos and rolls are stored in this browser's IndexedDB. Clearing site data or changing browsers/devices can remove or make them inaccessible.
- This starter captures JPEG frames from the browser camera stream. It does not provide native camera controls, RAW capture, guaranteed autofocus, or the full computational photography pipeline of a native camera app.
- Batch export creates a ZIP archive locally in the browser; no third-party ZIP library is required.

## Suggested next improvements

- Add a ZIP export library and a progress indicator.
- Add image-resolution and camera capability controls.
- Add a proper developed-roll / contact-sheet view.
- Test on the target Android phone and tune performance.
