# Product pictures on the label pages

`images/3d/` holds rendered products wearing labels we really printed. They are renders, not photos,
and the caption on every page says so. The flat label as printed sits beside them. The supply shop
uses only the makers' own photos.

`tools/studio.py` is the whole studio: paper, foil, board, glass, steel, lights and camera. It runs on
Blender's Cycles renderer as a Python package, so the Blender app is not needed.

    uv venv -p 3.11 v && uv pip install -p v/bin/python bpy==4.5.3
    export MSS_ROOT="$PWD" CYCLES_METAL_DISABLE_BINARY_ARCHIVES=1
    v/bin/python tools/studio.py OUT/big 1100 200 1 roll-fortinos      # one still
    v/bin/python tools/studio.py OUT/turn 760 80 25 roll-fortinos      # 25 angles, 5 degrees apart
    python3 tools/pack-renders.py OUT/big OUT/turn                     # writes images/3d (needs Pillow and numpy)
    node tools/build.js

* A new product: add a line to `SCENES` in `studio.py`, then to `tools/models.js`.
* Artwork comes from `images/cut/`, made by `tools/cut-labels.py`.
* Render one process at a time. If it stops, run it again: finished frames are skipped.
* The home page press is `tools/press.py`, using the same studio: `python tools/press.py wide.png 2400 1350 200 wide` (or `1170 1350 200 tall`)
  for the still, and `N=96 python tools/press.py FRAMES 3840 2160 56 wide` for the loop, which repeats exactly after 96 frames.
  Run `python tools/webtex.py tools` once first: it draws the web itself (grain, die lines, print marks), which has to travel with the labels.
  `press.js` plays it only while on screen, with a pause button, and never for reduced motion or data saver.
* Product pictures never move by themselves. `stage.js` turns a product only when a visitor drags it or taps an arrow,
  and fetches the angles only then.
