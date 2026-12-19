BUTTERFLY GALLERY
=================

Open the gallery in a web browser.

Important: because the page loads 3D models and data files, it must be opened
through a local web server, not by double-clicking index.html.

Easiest way:
  1. Unzip the folder.
  2. Open a terminal in the folder.
  3. Run:  python3 -m http.server 8000
     (or:  npx serve .   if you have Node.js)
  4. Open  http://localhost:8000  in Chrome, Edge or Firefox.

What is inside
  index.html        the gallery page
  models/           five butterfly 3D models (GLB)
  data/species.json six species records with sources and status
  lib/              three.js (MIT licence) used to show the models
  CREDITS.md        licences and attribution

Credits
  Butterfly model: Rukh3D, CC-BY-4.0. Recoloured and cut out for this gallery.
  See CREDITS.md for full details.
