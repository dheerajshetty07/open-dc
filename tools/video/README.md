# The Open DC video

One command renders the 30-second introduction and joins it:

```
node tools/video/render.mjs --port 8080
```

It writes `shots/video/open-dc.mp4` (1920x1080, 30 frames a second, 900 frames, about 50 MB) and `shots/video/open-dc-small.mp4` (1280x720, about 9 MB). There is no sound.

**Time:** about 4 minutes for all eleven shots on a 16 GB Apple laptop that is busy with other work. Between 5 and 35 seconds of each shot is loading.

**Needs:** a running city server on the port, Google Chrome, and `npm install`. Encoding is done by Chrome itself, so no ffmpeg. The type is the page's own typeface (Avenir Next), which macOS has; on another system the fallback font is used.

## Rendering again

Each finished shot is kept in `shots/video/work/`. If the run stops, give the same command again and it goes on with the shots that are missing. A shot is also rendered again when its entry in `shots.json`, the video settings or the port change.

**When the city itself has changed, add `--force`.** The tool cannot see changes in the city.

| | |
|---|---|
| `--force` | render again even if nothing changed in `shots.json` |
| `--only hud,wharf` | only these shots; the others are kept and all are joined |
| `--probe` | no video, only the first, middle and last picture of each shot |
| `--out path.mp4` | another place for the result |

Look before you publish:

```
.venv/bin/python tools/video/sheet.py shots/video/shots.jpg      # three pictures per shot, from the renderer
swift tools/video/check.swift shots/video/open-dc.mp4 shots/video/sheet.jpg   # decodes the file with Apple's decoder, counts frames, finds black or repeated ones, 24 pictures from the file
```

The renderer reports `STILL LOADING`, `NOT FULLY LOADED` or `JUMP at` when a frame was taken too early or something popped into view. A clean run shows none of them.

## shots.json

- `video`: size, bitrate, `supersample` (the city is drawn 1.5 times larger and scaled down), `query` for every shot. The date is fixed so timetables do not depend on the day of rendering.
- `endcard`: `title`, `line`, `address`. Put the web address in `address` once there is one; empty means it is left out.
- `shots`: in order. The seconds must add up to 30.
  - `at` and `look`: points the camera moves through and looks at, x, y, z in metres (`"g1.7"` is 1.7 m above the ground at that point). Two points are a line, more are a smooth curve. `fov` first and last. `soft` (0 to 1, usually .45) is how fast the camera still moves at the cuts.
  - `query`: hour `t`, `season` and anything else the page takes.
  - `follow` with `walk`: the player walks and the camera keeps its distance.
  - `metro`: station, line, direction and how many seconds `before` the train stops the shot begins. `at` and `look` are then in the station's own coordinates.
  - `text`: title lines `[words, size in 1080 lines, weight]`, `from` seconds, `y` share of the height.
  - `endcard`: the second at which the picture darkens and the end card appears.
