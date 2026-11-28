# Junior Arcade Animal Voice & Real Sound Pack

Self-hosted British English spoken animal words, British English praise clips, and real wildlife/farm animal recordings for **Animal Sorter** (and future Junior Arcade animal games), loaded via `junior-games/audio/animals-audio.js` (`window.AnimalsAudio`).

## Format

All clips are 44.1 kHz mono AAC (`.m4a`, ~64 kbps), trimmed of silence with smooth fades and peak-normalized to `-1.5 dBFS` for consistent toddler-safe loudness.

## British English Spoken Words (`words/*.m4a`)

20 animal names (`lion`, `monkey`, `whale`, `fish`, `cow`, `pig`, `dolphin`, `octopus`, `dog`, `sheep`, `bird`, `bee`, `elephant`, `tiger`, `frog`, `duck`, `penguin`, `polar-bear`, `cat`, `chicken`) plus 3 British English praise phrases (`well-done`, `brilliant`, `hooray`), synthesized with Microsoft Edge neural voice `en-GB-LibbyNeural` (`-8%` rate, `+4%` pitch) for warm, clear British pronunciation.

## Real Animal Sounds (`sounds/*.m4a`)

Short (~1.5–2.2 s) peak excerpts trimmed from real CC0, Public Domain, and CC BY recordings:

| Animal | Source | License |
| --- | --- | --- |
| `lion` | Wikimedia Commons — `Lion_raring-sound1TamilNadu178.ogg` | Public Domain |
| `monkey` | BigSoundBank — `s1004` (Monkeys at Menagerie) | CC0 |
| `whale` | Wikimedia Commons — `Humpback_whale_moo.ogg` | Public Domain |
| `fish` | BigSoundBank — `s0150` (Water bubbles) | CC0 |
| `cow` | BigSoundBank — `s2383` (Cow moos) | CC0 |
| `pig` | BigSoundBank — `s1658` (Pig grunts) | CC0 |
| `dolphin` | Wikimedia Commons — `161691_felixblume_dolphin-screaming-underwater-in-caribbean-sea-mexico.wav` | CC0 |
| `octopus` | BigSoundBank — `s0192` (Swirl in the water) | CC0 |
| `dog` | BigSoundBank — `s0916` (Barking dog) | CC0 |
| `sheep` | BigSoundBank — `s2343` (Sheep baa) | CC0 |
| `bird` | BigSoundBank — `s0692` (Young bird chirping) | CC0 |
| `bee` | BigSoundBank — `s1000` (Bumblebee buzzing) | CC0 |
| `elephant` | Wikimedia Commons — `Elephant_voice_-_trumpeting.ogg` | CC0 |
| `tiger` | Wikimedia Commons — `439280_schots_angry-tiger.wav` | CC0 |
| `frog` | BigSoundBank — `s0997` (Frogs croaking) | CC0 |
| `duck` | BigSoundBank — `s0276` (Ducks quacking) | CC0 |
| `penguin` | Wikimedia Commons — `Little_Penguin_(Eudyptula_minor).ogg` | CC BY 3.0 |
| `polar-bear` | Wikimedia Commons — `Yellowstone_sound_library_-_Grizzly_Bear_vocalizations_-_001.mp3` (NPS) | Public Domain |
| `cat` | BigSoundBank — `s1891` (Cat meow) | CC0 |
| `chicken` | BigSoundBank — `s0975` (Hen clucking) | CC0 |

## Swapping Clips

Replace any `<slug>.m4a` in `words/` or `sounds/` with your own recording (44.1 kHz mono AAC recommended). `window.AnimalsAudio` automatically falls back to British English Web Speech (`en-GB`) or procedural Web Audio sounds if a clip is missing or offline.
