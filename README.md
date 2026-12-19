# Butterfly World

A 3D butterfly and nature world: an encyclopedia, a flocking swarm that forms words and shapes,
music-reactive flight, avatars, meditation, and Letterbloom (a poppy type garden).

## Run it
    npm install
    npm run dev        # development
    npm run build      # type check + production build
    npm run preview    # serve the production build

## What works without accounts
Everything except saving gardens runs in guest mode with no keys.

## Optional: accounts and saved gardens
1. Create a Neon database and run `db/schema.sql` in its SQL editor.
2. Create a Clerk application.
3. Set `VITE_CLERK_PUBLISHABLE_KEY` (frontend) and `CLERK_SECRET_KEY`, `DATABASE_URL` (server). See `.env.example`.

## Camera control (hand and face)
Off until you click "Camera control". Video is processed on your device and never uploaded.
Hand and face models are Google MediaPipe models (Apache 2.0), bundled in `public/mediapipe/`
(see `public/mediapipe/NOTICE.md`). Fonts are bundled from Fontsource (`@fontsource/*`).

## Licences
- Code: yours.
- MediaPipe models and runtime: Apache 2.0 (Google).
- Fonts: Playfair Display and DM Mono under the SIL Open Font License (via Fontsource).
- Butterfly model: not included yet. Candidate: OpenGameArt "Butterfly (animated)", CC0.
