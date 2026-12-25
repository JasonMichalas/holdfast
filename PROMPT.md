# Holdfast · Human performance revision

Build the original climb below as an expedition filmed on location. Keep the impossible scale of the turning hourglass. Give every close surface the weather, weight and imperfections of something a person could touch. Render the playable scene using the same materials, movement and lighting as the film. Prioritize a legible grip over decoration.

## Mira

Cast an adult lighthouse mechanic. Start with a human mesh, shape the jaw and orbits and let the real facial planes catch the sky. Attach a clean hairline and wind-loosened strands to the scalp. Anchor the strap in front of the ear, the neck inside the collar, the harness over the jacket and the watch on the wrist. Let the eyes track the crossing. Show the look back through a brief change in focus and a tightening of the mouth. The whole upper body turns to follow the head. Preserve skin texture and detail under the helmet shadow. Use restrained pigmentation, changes in roughness through the T-zone, wet catchlights, a darker limbal ring and soft lid shadows.

Replace the original padded mitts with exposed hands on the brass grips. Model palms and all ten digits as continuous human surfaces. Drive the palm, thumb opposition, major finger joints and fingertips from measured hand proportions. Curl the middle and index before the little finger. The thumb closes under the rail. The hands load in place. Warm the joints under stretch and lighten the loaded fingertips. A handspan of a few centimetres must remain credible even at the edge of a wide frame. Use a cuff over the wrist, a wet waxed sleeve and a functional brass gauge with engraved hands. Treat knuckle creases, tendon tension and the angle from the wrist to the elbow as the most important details in the opening.

## Coast and materials

Use a measured low sun and photographic sky radiance to light the storm glass, copper and water. Let the shade stay cool under the crown. Erode the lower panels, leave runs of old mineral deposits over the glaze, and cluster limpets, mussels and fronds around seams where spray collects. Layer the surface roughness of fired pottery over chipped stone normal maps and exposed metal. Keep the large curves quiet. Light should move over the profile as the player climbs, with no view-locked outlines or artificial neon.

Make the foamy lip of the moving wall of water thin and translucent. Give it coherent rolling normals, entrained foam at several scales and spray with gravity. Put the skiff on the same displaced wave as the foam. Make the final shelter feel precarious. On the way out keep flight speed, the silhouette of the keeper and the exposed drop clear at phone size.

## Review

Follow the same reach from the first-person camera and a low side angle. Inspect the first open palm, actual bar contact, iris opening, hanging rope, leap, head turn, breaker, crossing, catch and lighthouse exit in the playable build and in the native 4K60 capture. Correct intersections and frame discontinuities before delivery. Check a local 400p and 720p phone encode. Keep the master and all previous videos. The text below records the original design. The revised hand design above takes precedence.

---



# HOLDFAST

**Free-climb a sleeping giant inside a turning hourglass. Every thirty seconds the ocean changes ends.**

Create a first-person climbing game with a true full-body rig. The climb starts on the calcified wrist of a sleeping porcelain coast guardian. It wakes, rolls its huge shoulder and raises a hand out of the bay. What was a cliff becomes a stepping stone. The player has to read the motion of the body and get onto the crown to release a flock of nesting birds from a broken lighthouse.

## Grip, momentum and danger

Play Mira, a lighthouse mechanic wearing a waxed yellow sleeve, a scarred bronze wrist gauge, canvas climbing shoes and chalky open-finger gloves. Use the crouch and twist of the torso, the stretch through the shoulders and the tension of a line to communicate effort. Look down to see the legs find footholds and the surf spinning far below. Model the hands closely. Let index and middle fingers wrap first, fingertips blanch when loaded, a tendon tighten and chalk pack into the creases.

Aim with the mouse. Left and right buttons attach the corresponding hand. A held grip rides its local triangle. Release one hand to swing, preload with S and spring with Space. A/D shifts hips, W finds a higher toe, R restarts. On touch, use two independent thumb contacts and a swipe up to launch. Provide gentle target acquisition inside a small cone with camera occlusion checks. Teach via three obvious holds before asking for a precise leap. Apply a damped pendulum constraint, arm reach limits, a limited toe search and a forgiving grab buffer. Blend out of a missed grab without snapping the camera.

Use broad ochre barnacle shelves, cream cracks, little ceramic studs and taut rope loops as distinct kinds of purchase. Soot-dark hairline cracks warn when a thin overhang is going to shear. A metallic wrist gauge fills as a hand tires. Rest on a double-foot ledge to recover. Driven shoulders and wrists carry the anchors in local space. No sudden collision proxy changes during a swing.

Fall past the last ledge and the sea closes overhead, the breath gauge goes out, then a clockwork rescue line reels you back to the last bolted perch. This is a lost life. Give it a distinct drowned chime and around 1.6 seconds of recovery. The giant must restore a reachable pose on rescue. A delayed climb can also lose to the final dive. The race ends when you pull the release handle at the crown.

## Architecture of a living coastline

Make the giant 160 m from chin to the waterline. Give it asymmetrical crazed porcelain plates, thin repairs of beaten copper, seaweed over one eyebrow, cobalt tidal marks and mineral crusts that stop at the old waterline. The giant's iris is a mechanical tide chart. Its pupil follows the player's moving hand. Animate the pupil before the lid opens, then have the whole head notice you. Use the difference between metre-scale wave slaps at the base and millimetre beads crawling over a copper crack. Use fishing skiffs and weather-stained harbor lights far below as scale anchors.

## The hourglass sea

Trap the entire bay inside one enormous hand-blown hourglass drifting in a burnt apricot dusk. Outside its curved wall show the silhouette of a desert-sized sundial. Inside, a sea of coral-pink brine around an ancient cobalt giant filters through the throat in globules of water, sea shells and whole boats. A second harbor sits upside down beyond the throat. You can see the exact destination above you. The glass must have a bright double contour, localized imperfections near its neck and layers of reflected land. Keep refraction gentle directly behind a hold. Render the far coast with a depth-aware distortion pass. Avoid two stacked full-resolution refractors.

At the midpoint rotate the glass around its trunnions. Couple the body, anchor velocities, chained buoys, water and loose chalk to the same gravity transition. Wind the chain taut before the horizon shifts. The ocean falls over the nearest shoulder. The giant cups the climber in a palm to shelter them. It is the only handhold large enough to stand on through the turn. Make the timing of the launch into this palm controllable. Ease the horizon back using a stabilized foot reference. Let one raindrop run the wrong way across the wrist gauge first so viewers predict the inversion. Give the player forgiving grip time through the midpoint.

The glass is your clock. The final dive happens when the last stream of shells drains away. Grade the sky in smoke-red, coral, burnished copper and marine cobalt. Reserve bright saturated yellow for Mira's hands. Use convex refraction and trapped particulate depth to keep the horizon as distinctive as the near holds.

## Twelve rendering decisions

1. **Physically based rendering (PBR).** Separate cobalt glaze, raw fired biscuit, exposed copper, green oxidized seams, wet glove leather and chalk deposits. Prefilter a cool maritime sky for image-based lighting.
2. **Procedural noise.** Build a scale-aware branching crazing network using warped cells, thresholded salt bands and stable wet streaks. Model real overhangs.
3. **Normal mapping.** Encode small shell ridges and glove grain in tangent space. Match tile normals across high-curvature porcelain using triplanar projections on rock.
4. **Roughness map.** Make the last wet line follow the giant's recent movement. Porcelain dries slowly at its edges, copper keeps a narrow glint.
5. **Ambient occlusion.** Ground each fingertip and the lip of every shell. Use short-range contact shadows around fingers with no black halo on a release.
6. **Subsurface scattering.** Allow daylight through ear cartilage, finger webs and the gulls' fine wing feathers. Use an edge-thickness mask.
7. **Planar reflections.** Reflect the giant's body in the level, sheltered harbor behind the breakwater. Distort that reflection by wave slope and use sky probes on open swells. Keep curved-glass highlights on their own reflection probe so the harbor and its glass prison move at different speeds.
8. **Soft directional shadows.** Track broad daylight over the curved face with stabilized near and far shadow ranges. The eyelid must cast a moving shadow on the iris.
9. **Fresnel rim light.** Use a cool sky reflection along wet knuckles and the wet copper margin of the iris, fading as they turn toward camera.
10. **Water caustics.** Project refracted light onto the submerged cheek and shoes near the waterline, with a rapid depth falloff and consistent wave speed. Switch the receiver mask to the upper harbor as the two seas trade places.
11. **Volumetric lighting.** Lay mist between the wrist, shoulder and distant shore. Reserve one broken ray of sun for the throat of the lighthouse.
12. **ACES filmic tone mapping.** Preserve warm yellow in a small sleeve against a deep blue sea and catch the bright spray without turning it into white confetti.

## One minute in the game

- **00–04** Reach past a hairline crack. A lid the size of a truck rolls back beside the thumb. The reflected coast moves across the eye. Catch the moving upper lid.
- **04–14** Swing down onto a cheek shelf. Look past the boots to the boats. Recognize the second harbor upside down above you. A wave explodes below and droplets drain down the wrist.
- **14–24** Traverse a copper repair. Shed a broken tile and catch the dangling maintenance line. Tilt toward the open palm rising out of the sea.
- **24–36** Leap into the palm as the hourglass turns. See the ocean plunge through the throat, then sprint along the rotating finger. Widen smoothly while the hand lifts level with the ear.
- **36–47** Spring to the ear stud, hang above the full bay, then climb living chains of mussel shell to the brow. Follow the shadow of a passing gull.
- **47–56** Scale three last holds as the giant bows. Slide a hand inside the lighthouse latch and yank it free with body weight.
- **56–60** A flock fills the open hatch. Look back through the flock at the now-distant harbor and finish on the giant closing its eye. Stamp the real rescue count onto the gauge.

Use a restrained original maritime pulse, bowed low strings and gusts of brass. Let the hollow ceramic groan and strained breath carry the first reveal. Pan gulls and rope creaks with their world positions. Test finger contact, tiny cracks, bright spray and the world horizon on a small screen. Keep the roll limited even when the giant rotates.

## Human performance

Give Mira a centre of gravity beneath the rib cage, a shoulder blade that slides forward on a long reach and a pelvis that swings under the holding hand. Set a toe before extending the loaded knee. Each glove must unfold, wrap and tighten over a real surface. React to a slip with the hip first, then the back, shoulder and fingers. Use a short accelerating drop and a longer elastic catch. Keep the eyes level enough to read the next hold. During the inversion, track a painted stud in a grip close-up and verify that the knuckle stays attached to it.

Study the athlete at full speed and one-quarter speed. Check frontal, side and low three-quarter views at the same instant. Measure sliding in local contact coordinates. Check bent joints, fingertips, hair, cloth and carried objects for disappearing parts or intersections. Test slow and fast input, transitions in both directions and recovery from failure. Preserve player control throughout.

## Refinement passes

Give this world a minimum of two hours of active development, rendering, inspection and refinement. Record the work and the changes at matching camera positions. Exclude time between work sessions. Continue beyond the minimum when the movement or image still needs improvement.

Capture a close view of each finger gripping a moving crack and a wide view of the inversion. Compare the projected contact point through the wrist rotation. Make water run around the fingers and collect in porcelain cracks. In the turn, the chain, droplet, breaking wave and camera must react in a readable order. Test one early, one late and one successful palm jump.

## Build, capture and prove it

Use Three.js and WebGL 2 with local assets and an offline entry point. Go straight into a live view. One high-detail default, no quality menu. All hero objects must have depth, a back side and a believable silhouette in motion. Use bevels, weighted normals, tangent-space detail, real articulation and parallax. No stickers, looping video backgrounds or camera-facing actors. Use sRGB for color textures, linear data for normal, AO and roughness, linear-light shading, appropriately filtered mipmaps, anisotropic texture filtering and a single display transform. Prewarm the expensive materials. Profile GPU time, frame-time spikes, draw calls, overdraw and texture memory before cutting detail. Batch repeats, use instancing, frustum culling and stable LOD transitions. Keep the hero sharp and preserve shadow casters outside the view.

Run deterministic fixed-step physics with interpolated poses. Record actions, events and a seed. Test keyboard, touch, lost focus, deliberate death, recovery, a second failure, a clean win and replay. Restore a safe moving state on retry, clear held inputs, count the death once and keep a clean-run record separate. Give the player a short readable controls guide, pause, restart and mute. Save personal bests locally. Avoid mid-run pop-ups and constant timers. Build a legible finish with actual performance data.

Capture the real playable simulation. Every major action in the film must be reachable by a player. Label scripted inputs and any camera-only changes in the delivery notes. Start on action at frame zero. Preserve a native landscape 3840 × 2160 master at 60 fps where supported, exactly 3,600 distinct samples for a 60-second cut. Use strong anti-aliasing, coherent specular filtering, gradual focus changes and no baked bars. Make a separate sharing file if space permits. Commission original instrumental music and effects through Sound. Sync impacts to the game event log, leave headroom and listen on small speakers.

Watch difficult sequences in motion in separate low-bitrate 400p and 720p phone simulations. Check the first and last frames, presentation timestamps, duplicate frames, complete audio, sudden exposure steps and transitions during fast movement. Correct defects at source and retest. Distinguish local checks from platform playback. Deliver the playable build, source, this prompt, controls, master and honest verification notes. Measure sizes and performance before quoting them. Keep everything local until publication is requested.
