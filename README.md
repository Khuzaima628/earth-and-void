# Earth & Void — Event Horizon Observatory

An interactive seven-chapter space observatory, built with pure vanilla JavaScript, WebGL, Canvas and the Web Audio API. No frameworks, no libraries, no build step.

1. **01 · Event Horizon (`#hero`)** — Custom GLSL volumetric nebula and moonlight shader, live constellation canvas, cursor-tracking chest eye, and clickable celestial hotspots with telemetry cards.
2. **02 · Solar Terminator (`#terminator`)** — Scroll-scrubbed Earth day/night video cached as frames, rotating azimuth dial, ISS beacon, and a draggable city timeline (Europe → SE Asia).
3. **03 · Black Hole (`#blackHole`)** — Real-time procedural black hole shader with lensed accretion arches, Doppler-beamed plasma disk, photon ring, Size and Spin sliders, and magnetic headline letters.
4. **04 · Solar System (`#solarSystem`)** — Interactive orrery: the Sun and all 8 planets with procedural surfaces, zoom, pan, 3D/top views, and planet detail cards.
5. **05 · Deep Space Atlas (`#saturnParallax`)** — Four stacked 16:9 plates (Saturn, Nebula, Eclipse, Galaxy) rising over each other in a sticky scroll parallax.
6. **06 · Cosmic Scale (`#cosmicScale`)** — Powers-of-ten zoom from the Burj Khalifa to the Void, stitched seamlessly from three 1080p clips, with a logarithmic scrubber.
7. **07 · Orbital Resonance (`#resonance`)** — Audio-reactive shader orb and a playable five-key "Music of the Spheres" synth (keys Q–T).

## Controls

- `1`–`7` jump between chapters · `F` fullscreen · `M` ambient audio · `N` toggle hotspot nodes
- `Q` `W` `E` `R` `T` play the synth in chapter 07

## Run locally

It is a static site, but serve it over HTTP (opening `index.html` directly blocks video textures in WebGL):

```bash
npx serve .
```

## Deploy

Deployed on Vercel as a static site — no build command, output directory is the project root. See `vercel.json`.
