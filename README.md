# Bloom — browser-based 3D flower bouquet

This project recreates the **visual style and main motion** of the supplied Python/Pygame bouquet in a browser: a dark stage, pink-and-white Stargazer-inspired lilies, pink/cream roses, green foliage, baby's breath, florist wrapping, a pale ribbon bow, a blue butterfly, blooming animation, and a slowly orbiting camera.

## Important fidelity note
The original source renders a highly detailed **ASCII/character-art** image with a custom point renderer, an approximately 4-second particle-assembly intro, an 11-second camera/bloom loop, and timed lily close-ups. This browser version is a Three.js 3D recreation of its composition and movement—not a pixel-identical port of the Python renderer. Browser and desktop rendering will differ.

## Run locally
1. Extract the ZIP.
2. Open a terminal in this folder.
3. Start a local web server:
   - Python: `py -m http.server 8000`
   - or `python -m http.server 8000`
4. Open `http://localhost:8000`.

Do not open `index.html` directly as a file; ES modules work best from a local server.

## Deploy with GitHub + Vercel
1. Create a GitHub repository.
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the repository root.
3. In Vercel, choose **Add New → Project** and import the GitHub repository.
4. Framework Preset: **Other**.
5. Build Command: leave empty. Output Directory: leave empty (or `.` if Vercel requires a value).
6. Deploy.

No API key or paid service is required. Three.js is loaded from jsDelivr, so visitors need an internet connection.

## Controls
- Drag: rotate the bouquet.
- Scroll/pinch: zoom.
- Pause: pause the animation.
- Reset view: return to the initial camera framing.


## Troubleshooting a blank 3D scene
This version uses an import map so the browser can resolve Three.js dependencies used by OrbitControls. If the 3D scene is still blank, open the browser developer console (F12 → Console) and check for network/CDN errors. Ensure the page is served over HTTP(S), not opened as a local file.
