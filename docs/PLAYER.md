# Player, collision and person contracts (details)

**yaw** everywhere in the player API (`player.yaw`, `teleport`, `seat().yaw`, crowd) is a **bearing in radians**: 0 north, clockwise, forward = (sin yaw, 0, -cos yaw). For a mesh whose front is local +z use `rotation.y = PI - yaw`. `pitch` is positive looking up. `player.yaw` is the look direction, `player.heading` the body.

**teleport(x, z, yaw?, y?)** without `y` lands on the ground and steps out of a building if (x,z) is inside one. With `y` it uses exactly that height (stations).

**arrive(x, z, {lookAt?, yaw?, r?})** is what travel should call: it settles on the open pavement, plaza or path near (x,z) with the best view. `lookAt {x, z, h?, r?}` is faced (a place record works); with `yaw` it looks along that bearing; with neither it faces a landmark close by, otherwise down the street. Emits `'arrive'` when settled. `teleport` without `y` during ui travel (`app.ui.busyGo`) and links `p=x,z` without a bearing go through it.

**Camera** walk: 3.4 m back, 62 degrees, over the shoulder with more open street (`shoulder()`), easing in before walls. People, trunks, poles and vehicles near the lens or between it and the visitor dissolve (`src/core/nearfade.js`; add a material key to `KINDS` to include another). Named views: `tools/views.json`, shot with `node tools/views.mjs all`.

**ride(vehicle)** vehicle = `{ name, camera(dt, look) -> {pos, target, fov?}, seat() -> {pos, yaw, pose?}, exit() -> Vector3|null, driven?, control?(dt, input), hideAvatar? }`. `look = {x, y, zoom}`: radians turned this frame and wheel steps. `seat().pos` is where the feet or (pose 'sit') the seat cushion surface is; `pose` = 'sit' (default) | 'stand'. Pressing E calls `exit()`; return null to refuse. The camera is used as returned, no smoothing added.

**Interact** objects can set `modes: ['walk','bike',...]` (default walk and ride). The nearest within `r` (horizontal, and within 3.5 m vertically) is announced with `app.emit('prompt', {id,label,key}|null)`. If no `ui` module is loaded the player draws a plain fallback prompt.

**Colliders** in addition to mesh, segs, boxes, cyl: `{ holes: Float32Array [cx,cz,hx,hz,yaw]*n }` marks rectangles where the street ground is ignored (stairs going down), so only collider meshes carry the player. Box `yaw` is a bearing in radians of the box's local z axis (hz half length along it). While `app.underground` is true the street ground is ignored altogether: supply floors as `mesh`. Meshes are split into chunks and get their BVH in slices; steps up to 0.45 m are climbed.

**Time steps** (`src/core/crash.js`, `src/core/feel.js`): walking, cycling, driving and crashes run in steps of about 1/120 s (`ticks(dt)`), so the result is the same at 15 or 120 pictures per second. Both files are plain functions without the page: `node --test test/crash.test.mjs test/feel.test.mjs test/street.test.mjs`.

**Water**: if a module exposes `app.waterDepth(x, z)` (metres, 0 on land), whoever stands in more than 1.05 m on foot or 0.45 m on wheels, or has dropped over a sea wall into any water, is put on the nearest dry open ground, first back towards where they came from, and faces inland (`comeAshore()`, `ashore()` in feel.js). Events `'respawn'` and `'ashore' mode`.

**Traffic**: `app.traffic.near(x,z,r)` items `{x, z, y?, yaw, hx, hz, h?, vx?, vz?}` are solid to the player. Optional: `app.traffic.takeParked(x,z,r) -> {x,y,z,yaw,color}|null` removes the nearest parked car so the player can drive it, `app.traffic.nearParked(x,z,r)` the same without removing.

**Crashes**: the driven car, traffic and parked cars exchange momentum by mass, direction and point of contact (`collide()` in crash.js); buses do not give way. `app.traffic.crash` is the contract: `bodies(x, z, r, clock)` gives the vehicles near the player, `tickStreet(list, h, me)` moves them one step. A traffic car that is hit slides, waits a moment and drives back to its lane, and the cars behind it stop. A parked car stays where it was pushed until the visitor is far away. Nobody is ever hit: people step or hop clear and riders swing aside (`evade()`), from `S.danger`, the list of vehicles off their usual path. There is no damage.

**Player events**: `app.on('mode', mode)`, `'step' {foot, speed, x, y, z}` (footfall, for sound), `'land' speed`, `'respawn'`, `'ashore' mode`, `'bump' speed` (car or bike hits something).

**Input**: `app.input.enabled = false` while a dialog has focus; `app.input.lock()` / `unlock()` pointer lock.

## People: src/models/avatar.js
```js
import { makePerson, makeCrowd, randomLook, makeBike, makeBikeGeometry, CLIPS } from '../models/avatar.js';
const c = makeCrowd(app, 400);            // 2 draw calls (near and far geometry) + shadows
c.look(i, randomLook(rand, { place: 'office'|'mall'|'street'|'jogger'|'kid', season: 0..3 }));
c.set(i, x, y, z, yaw, clip, phase, clip2 = 0, blend = 0);   // clip: CLIPS.walk ... ; phase in cycles, only its fraction matters
c.count = n; c.commit(camera);            // once per frame
```
Advance `phase` by `distance / STRIDE.walk` (or `.run`, scaled by the look's `scale`) and feet never slide. Timed clips (idle, phone, photo, sit, talk, wave) advance by `dt / PERIOD[clip]`. Clip `cycle`: phase = crank turns, person sits on `makeBike()` placed at the same x, y, z, yaw. Clip `sit`: y = top of the seat minus 0.45.
