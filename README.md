# Butterfly World

A 3D butterfly and nature world: an encyclopedia, a flocking swarm that forms words and shapes,
music-reactive flight, avatars, meditation, and Letterbloom (a poppy type garden).

## Run it
    npm install
    npm run dev        # development
    npm run build      # type check + production build
    npm run preview    # serve the production build

## Guest mode
The app runs fully without accounts or keys. Gardens are not saved between visits.

## Camera control (hand and face)
Off until you click "Camera control". Video is processed on your device and never uploaded.
Hand and face models are Google MediaPipe models (Apache 2.0), bundled in `public/mediapipe/`
(see `public/mediapipe/NOTICE.md`). Fonts are bundled from Fontsource (`@fontsource/*`).

## Licences
- Code: yours.
- MediaPipe models and runtime: Apache 2.0 (Google).
- Fonts: Playfair Display and DM Mono under the SIL Open Font License (via Fontsource).
- Butterfly model: not included yet. Candidate: OpenGameArt "Butterfly (animated)", CC0.
