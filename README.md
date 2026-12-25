# Holdfast

[Play the climb](https://jasonmichalas.github.io/holdfast/) · [Read the production prompt](PROMPT.md) · [Browse the source](source/)

The ocean inside an enormous hourglass changes ends every thirty seconds. Climb the tide keeper, get off its hand before the water takes it and light the beacon.

## Playing

Use a WebGL 2 browser. The initial load prepares the sky, surface textures, character and shaders. **Take hold** starts a climb. **Watch the climb** plays the demonstration. Press T to take control of the demonstration.

| Action | Controls |
| --- | --- |
| Reach | Click left or right, tap either side, or press J or K |
| Shift weight | A or D. Hold A near the cracked tile to follow the inside route |
| High step and run | W |
| Faster rope swing | Shift while reaching |
| Jump | Hold S to load your legs, then press Space. On touch, swipe up |
| Shield against the wave | Hold S or touch the screen on the palm |
| Look down from the ledge | E |
| Camera | C |
| Let go and trigger rescue | X |
| Restart or pause | R or P |
| Music or all audio | F or M |

## Building

The [single HTML file](index.html) contains the game, meshes, texture maps, sky and audio. It can also be saved and played offline. To rebuild with Node.js and npm, run the following in a clean checkout.

```sh
cd source
npm install
npm test
npm run build
```

Open `source/index.html`. Run `npm run check` with Google Chrome installed for the interactive input test. The browser test writes local screenshots. The top-level page is the published build.

## How the climb works

The physical route and its timing live in `climb.js` and `passage.js`. The two arms have their own targets. Hand poses interpolate across nine fitted grips, with separate knuckle and thumb paths. Local occlusion was baked on the open and closed meshes. The face uses per-vertex eyelid, brow, cheek and lip controls. The material and water shaders handle surface weathering, sky reflections, foam and the moving waterline.

The 60-second film uses the game's demonstration inputs. It includes a directed camera and a timed sound mix. Interactive play allows other routes, retries and different timing. The film is separate from the page.

## Assets and acknowledgements

- Three.js and the bundled typeface carry the [Three.js](source/THREE-LICENSE.txt) and [font](source/FONT-LICENSE.txt) notices in the source folder.
- The fitted face and hand geometry derives from the [MakeHuman base mesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) and adult morphs. The UV material for the face and hands uses Toigo's light freckled skin from the [MakeHuman community skin pack](https://static.makehumancommunity.org/assets/assetpacks/skins01.html). The source assets are CC0. The game includes the fitted meshes, pose keys and the face and hand regions of the material.
- [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky), [Rock Face 03](https://polyhaven.com/a/rock_face_03) and [Rusty Metal 04](https://polyhaven.com/a/rusty_metal_04) from Poly Haven, [CC0](https://polyhaven.com/license).
- The game uses prerecorded Sound music, ambience and action cues.
