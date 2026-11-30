# Photos

Temporary placeholder images for the home gallery (`components/Gallery.tsx`).
They are generated scenes (no real people, no logos) stored as SVG files that
embed the picture, so they can be committed and replaced without any build step.

To swap them for real photos:

1. Replace the files in this folder, keeping the same names (`gym-01.svg` …
   `gym-06.svg`). A plain `.webp`/`.jpg` works too — just point the `items`
   list in `components/Gallery.tsx` at the new file name.
2. The layout expects a 3:2 picture (900×600). Captions are in the same
   `items` list, one line per photo, in Arabic and English.

Recommended: real photos of the branch floors, the equipment, and the class
studio, shot with the same warm lighting as the rest of the site.
