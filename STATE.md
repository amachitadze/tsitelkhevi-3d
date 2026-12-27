# წითელხევი 3D: მდგომარეობა
- წყარო: `tools/fetch.mjs, dem.mjs, s2.mjs, far1.mjs, fardem.mjs, tex.mjs` (+ OSM Overpass `data/q.txt`), შემდეგ `tools/bake.mjs`, `tools/dist.mjs`. ლოკალურად: `node tools/serve.mjs site 8123`.
- არტიფაქტი: slug b54f1a2c-868d-460b-a75b-cd4d588a4798.
- შემოწმება: `site/_ride.js` (ფიზიკა, draw call), `site/_check.js` (განლაგება), `site/_sheet.js` (სურათები). `_` ფაილები არ ქვეყნდება.
- არ გაკეთებულა: ფოტოსთან შედარება (Mapillary ანგარიშს ითხოვს, Commons-ზე სოფლის ფოტო არ არის), MakeHuman-ის ადამიანები, Freesound-ის ხმები, ცალკე შორი მოდელები ადგილებისთვის.

## 2026-12-27, v3
- Textures 1024 -> 512 px (tools/shrink.mjs), 12.6 -> 1.6 MB; dist 15.0 MB; textures load by fetch with 3 tries.
- Artifact version 1798409683-2942. v2 was seen running on claude.ai (slow first load).
- Not tested: #at- link in the artifact, signed-out opening (owner must share first), real phone, live fps.

## 2026-12-27, v4
- tools/models.mjs + models-bake.mjs -> site/data/models.json (not .bin: public links do not serve it): smooth animals and people, lofted cars; old simple shapes stay only as far stand-ins (life.js near/fk).
- buildings: trims, shutters, panel doors, gutters, wall wear, seamed roofs, paths, washing lines. plants: small-leaf twigs, shorter grass. sky: softer shade.
- Rides: max 395 calls, 2.16M tris, tile job 5.5 ms.
- User suggested Street View: not used (brief forbids it, Google terms too). Waiting for the user's own photos.

## GitHub
- Local repo ready (branch main), not pushed: gh sign-in on this computer is expired.
- Keys only as Actions Secrets: SKETCHFAB_TOKEN, FREESOUND_TOKEN, MAPILLARY_TOKEN; used by .github/workflows/assets.yml.
- The project site itself lists Google Maps/Street View/Earth as not allowed.

## 2026-12-28, v5
- Keys work as Actions Secrets. Sketchfab: VAZ-2104 and Niva baked by tools/cars-bake.mjs (sources in assets-src/, not in git; run the `get` workflow again to fetch them) -> models.json + tex/cars.jpg. The van and bicycle downloads are not used.
- Freesound: 9 recordings in site/snd, synth stays as a fallback in sound.js; list in tools/sounds.json.
- Mapillary: 201 + 110 photos (bumbeishvili, 2025), main road only, looked at by eye; no pixels in the repo or game. Notes became SEG in street.js, landmarks/roadside.js, gardens in main.js, brick houses in buildings.js.
- Rides: max 423 calls, 2.20M tris (limit 2.2M: no headroom), tile job 5.2 ms, 0 jumps. 3 houses at the south edge still slightly buried.
- Not checked: how the sounds are heard (levels only), real phone, live fps, signed-out opening, pages workflow. Side streets have no photos.
