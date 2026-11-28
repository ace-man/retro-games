# Junior Arcade Animal & Habitat Illustrations

Original custom-made SVG illustrations for **Animal Sorter** (and any future Junior Arcade animal games), loaded through `junior-games/images/animals-images.js` (`window.AnimalsImages`).

## Contents

- **20 Animal SVGs** (`junior-games/images/animals/<slug>.svg`, `256×256` on a `128×128` viewBox):
  `lion`, `monkey`, `whale`, `fish`, `cow`, `pig`, `dolphin`, `octopus`, `dog`, `sheep`, `bird`, `bee`, `elephant`, `tiger`, `frog`, `duck`, `penguin`, `polar-bear`, `cat`, `chicken`
- **6 Habitat Scene SVGs** (`junior-games/images/animals/habitats/<id>.svg`, `384×264` on a `320×220` viewBox):
  `jungle`, `ocean`, `farm`, `sky`, `pond`, `snow`

## License & Style

All SVGs in this folder are original vector artwork authored directly in this repository (public domain / repo license, zero third-party attribution required). Every animal uses high-contrast rounded outlines, soft gradients, glossy eyes, and rosy cheeks so toddlers can recognize them immediately even on compact mobile screens.

## Swapping Artwork

Replace any `<slug>.svg` (or `habitats/<id>.svg`) with another clean SVG using the same filename. `window.AnimalsImages` preloads all assets automatically and falls back to procedural Canvas drawing if any file is missing or unavailable.
