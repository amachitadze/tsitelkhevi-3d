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

## 2026-12-28, v6 (user rejected v5: empty streets, old cars, bad animals)
- Houses: tools/bake.mjs fills every lived-in street (1266 roof spots + ~2870 filled). 30 on the main road follow the street photos (table SEEN: type, wall, roof); the rest are invented.
- Models: tools/blender/{cars,life,leaves,webp}.py run in Blender 4.5 headless -> data/out, then tools/life-pack.mjs and tools/leaf-pack.mjs. People/animals are vertex animation textures (life.js); cow and dog walks are made by leg IK, people walk with Nathan's recorded walk. Cars are seated on their four tyres (Life.seat).
- Trees: crowns from pictures of scanned Poly Haven plants (tex/leaves.webp). New textures: brick, box-profile sheet, asphalt_01.
- Side roads dive under bigger ones at junctions (dip in ground.js). Tile geometry is finished in slices (Builder.make).
- New start page, toolbar, drawn map, gloves. Own code; the Dedoplistskaro site has no licence, so nothing was copied.
- Rides: max 426 calls, 2.09M tris, tile job 5.2-6.5 ms (goal 6), 0 stuck. Tyre gap 1-25 cm, never below ground. Longest gap in the main road's row: 59 m.
- Not checked: real phone, live fps, sounds by ear, signed-out opening. Models carry real car brands.
- Later fix: Eric, Carla and Claudia have a T rest pose; life.py turns limb and twist bones onto Nathan's rest pose before copying the walk (their upper arms had vanished into the body).

## 2026-12-28, v7 (user: road is right, houses and their placement are not)
- Main road rebuilt from 2009 Mapillary panoramas (workflow `assets`, mode survey). tools/survey/*.mjs: s2,s3 poses, points, labels; mvs dense walls; fit, order rectangles; look, miss, view crops; notes1/notes2/fence-notes = what I read from each crop; apply, align, warp, fence, fnote, export -> tools/survey/{houses,fences,poles,path}.json, which bake.mjs reads. The scripts were run from data/bs/ (their paths are relative to the repo root) and need the photo download, which is not in git.
- Photo positions were 6.6 m off the mapped road (5.9 E, 2.9 N); align.mjs removes this, 1.4 m median left.
- 228 measured houses (h.s, drawn by site/js/photohouses.js), 312 fences, 253 poles. All invented infill (~2870) is gone. Side streets: 1314 roof spots from Sentinel-2, fainter ones only along village streets.
- pair.mjs + join.mjs put photo and game side by side from the same spot; 25 places viewed.
- Known: depth of a house is guessed where no side wall was seen; 18 houses placed by outline only; one shed left out (stood on a road); fence kind is one per run.
- Side streets have no open photos. The state registry orthophoto (maps.gov.ge) would show every roof, its reuse terms are unclear: ask the user.

## 2026-12-28, v8 (user agreed to the state registry orthophoto as a reference)
- NAPR orthophoto (tiles in data/orto, git-ignored, never shipped) used to look at only: 2599 roofs marked by eye in tools/survey/roofs.txt, snapped by rfit.mjs, duplicates removed by keep.mjs. Reuse terms are not stated by the agency; credits.json says so.
- match2.mjs pairs the photographed houses with roofs by the direction seen from the camera; merge.mjs writes tools/survey/aerial.json (2579 buildings, 219 with photo notes) and shift.json (the photo survey stood 6 m off, up to 14 m in places; fences, poles and camera path are moved by it). roadfit.mjs -> road.json: the main road moved onto the asphalt by up to 5.9 m.
- bake.mjs takes every house from aerial.json. Sentinel roof spots are not used for houses any more. h.id = photographed, h.u = shed or greenhouse. 2 mapped buildings no longer exist and are dropped; the Gaia workshop is moved.
- Houses without a photo: walls, storeys, windows are borrowed from a photographed house of similar size and roof. 40 or so photographed buildings have no clear roof of their own and stand at the shifted photo place.
- Rides: 385/438/427 calls, 1.78/1.91/1.92M tris, single building step max 2.3 ms (frame spikes to 12 ms when three tests run together, 8 ms alone), 0 stuck, 0 jumps.
- Known: small unpaved lanes can lie up to about 4 m beside the photo; the tiles date from 2022 or earlier; some roofs under trees are missed.
- Not checked: real phone, live fps, sounds by ear, signed-out opening.

## 2026-12-28, v9: private photo edition (user: no invention, real pictures; private only)
- site/js/real.js, on only with `<html data-real>` or `?real`. Flying: state orthophoto on ground and roofs, drawn plants hidden. Main road: 769 street panoramas (Mapillary, 2025-08-31) drawn on a road plane and two side walls at measured distances. Side streets have no photos and stay drawn. Key R switches.
- Rule: site/real/ and dist-real/ never go to git, Pages or any shared link. The orthophoto needs written permission of the agency.
- Data: tools/survey/real.mjs, low.mjs, walls.mjs, cars.mjs -> pack.mjs (webp packs in site/real/pk). `node tools/dist.mjs --real`, then `node tools/survey/blob.mjs <session log>`.
- The private page holds 256 MiB of files per version. Fine packs p30-p87 and p130-p192 are stored as its assets, addressed by real/blob.json; the rest are its files.
- The car in the pictures is masked by table K in street(); against the drive the 4th picture is i-2, not i+2.
- Checked: start, ride both ways near the centre, flight, landing, R, side street, public version loads nothing from real/. Ride also seen inside the private page.
- Known: poles and signs close to the road bend at fence height, near trees double briefly between two photos, some passing cars leave a smear, house walls in flight are drawn.
- Not checked: real phone, live fps, sounds by ear.
- One failed download used to stop the game (seen once in the private page, exact file unknown); main.js now tries each up to five times and shows the reason. Tested with 46 files failing once.

## 2026-12-29, v10: own look, motorcycle, walking, paraglider (user approved the drawing in design/, which is not in git)
- Look: red #a8121c, ink #2b1013, mint #a9dcc7, Noto Sans Georgian with its width axis (lib/font.woff2, lib/latin.woff2), title in Mtavruli capitals. js/start.js: the edge of the red field on the start page is the real main road; the motorcycle rides along it while loading.
- js/rider.js replaces bike.js: modes moto, walk, fly (G.bike.go(mode)). js/gear.js: motorcycle and paraglider built by code. Leaving the machine puts it at the road side. From the air a change of mode first lands; E held in the air lands on foot.
- Engine, horn and steps are synthesised in sound.js; the bicycle recordings are removed.
- Controls: one menu (places, search, time, photo or drawing, sound, help), three-way mode switch, draggable big map.
- Checked in a headless browser: all mode changes live, 338 calls and 1.78M triangles on the ride, fine photos keep up at 86 km/h, search, night, phone sizes 390x844 and 844x390.
- Not checked: real phone, sounds by ear.

## 2026-12-29, v11: real sounds and the family page
- Sounds: Freesound recordings for the engine (three loops at 13, 18.7 and 24.3 cycles a second, cross-faded by revs in sound.js), start, stop, horn, steps on asphalt, grass and gravel (single steps are found in the recording), wind and cloth of the paraglider, passing cars; animals sound from where they stand. assets.json holds the ids and cuts; workflow assets, mode get. Levels measured in a headless browser: -21 to -30 dB, limiter on the way out. Nobody has judged them by ear yet.
- Family page /piradi: same game with the photos. The photos are AES-GCM files in the release "piradi"; their random key is the secret PIRADI_KEY, closed in dist/piradi/key.json by the family's code (secret PIRADI_CODE, PBKDF2 1M rounds, at least 10 letters). site/js/lock.js asks for the code once per device. tools/piradi.mjs pack (this computer) and wrap (pages workflow). A new code: change the secret and run the workflow pages. The aerial picture is for the family only: opening it to everyone needs the registry agency's permission.

## 2026-12-29, v12: shop off the road, calmer photos, plain flight (user's notes)
- signs.js: the green corner shop stands on its measured footprint (879.4, 698.8), shape read from the street photos. The Machitadze shop and the art school had an invented second building over the real house: now only the name is added to the measured house.
- real.js, photos: standing still, the eye rests on the nearest panorama, where the picture has no distortion; moving, it glides from one to the next (calm()), and beside the road the picture keeps more of its own shape (own in the shader). Checked at 0 to 50 km/h. Left: a faint smear under parked cars for a moment between two pictures.
- real.js, flight: the aerial picture is gone. plain() draws paper, contour lines every 5 and 25 m, roads, water, forest and every house as a red-roofed block; chart() paints the lines once at the first take-off. The aerial files are no longer requested.

## 2026-12-29, v13: the quarter around the Machitadze shop, built by hand (user: this is the home area)
- js/landmarks/quarter.js: shop with garage, forecourt, blue fence, workshop, art school (one storey), fences and gates on both sides of the road from x 1369 to 1606, school railing, path and trees. All read from the 2025-08-31 street pictures; positions from the aerial. Its `zone` keeps random trees, crops and generated fences out; `skip`, `set`, `add`, `open`, `entry` correct houses, sheds and fences (applied in core.js).
- School: three storeys, pale walls, light roof from the photos; the invented flag, bench, board and goalposts are gone. Plants: species 6 spruce, 7 fan palm.
- Gaia (furniture workshop) no longer exists (user): building, place, label and bake rule removed. Opposite it the roofs, drives and sheds follow the aerial; walls, storeys, balconies, fence kinds there are guesses, no street photo exists.
- Not certain: the banner on the shop is not legible, the game writes the shop's name there; backs of the buildings; the exact species and place of single trees.
- Checked: same viewpoints as the photos, 308 calls and 1.78M triangles at most along the quarter, 540 points on the road free but two brushes with something small, flight, landing, big map.
- data/same.mjs draws the game from the places of the photos.

## 2026-12-29, v14: the lane above the shop and the road to the next turning (user marked it on the map)
- tools/survey/lanes.json: the north lane and the south lane were 3 to 6 m off; their middle lines are now read from the orthophoto and applied in bake.mjs.
- js/landmarks/lane.js: from the 2025-08-31 street pictures: white gate, gas pipe, stamped green gate, field stone walls, pole, well ring, bin, sign, the peach house and the block house, the fences and gates down the road, flat peach house, rounded shed, brick kiosk, bus stop, yellow and turquoise fences. Only from the orthophoto: everything up the lane (houses, sheds, drives, trees, field rows); colours and fence kinds there are guesses.
- core.js: a place may have several `zones`; `keep`, `nopipe`. New drawn surfaces: cinder, panel, panelr, panely, rusty, cross.
- js/post.js: last render pass: contact shadows from depth (SSAO), glow, sun shafts, blur above 6 m/s, colour grade, ACES at the end. Off on phones, in the full photo view, with ?plain, and switched off when the computer is slow. js/air.js: dust and single leaves.
- Checked: views from the photo places, 1026 road points (only walking animals or people in the way), 312 calls and 1.79M triangles at most, median frame 21 to 23 ms against 18 without the pass (headless, 1600x900), night, dawn, flight, landing, photo ride.
- Not checked: real phone.

## 2026-12-29, v15: volume clouds, HDR sky light, clear lanes, natural flight colours (user's notes)
- js/clouds.js: ray-marched clouds (3D noise made at start), the dome is redrawn in 72 strips and blended; also in the photo edition's flight and on phones (fewer steps). sky.js turns the same sky into an HDR environment (PMREM) for light and reflections; computed from the hour, no photographed HDRI file. Off on phones.
- plants.js clear(): no crown or bush may reach over a road; it is moved, drawn smaller or left out. In the lane also fewer bushes and one row of poles (`nopole`).
- real.js, flight: meadow, field, forest, water and road in natural plain colours, faint contours; houses unchanged. The final pass (post.js) had washed the flight out since v14: it is now skipped there.
- Checked: 24639 plants by the roads, none over one; 312 calls, 1.77M triangles, median frame 22 ms; photo ride 17/19 ms; flight, landing. Not checked: real phone, /piradi with the code live.
