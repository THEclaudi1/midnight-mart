# Inside the night shift

Start with [Shift Lab](https://midnight-mart-downloads.ablebarracuda33.chatgpt.site/play/lab/). Change a line, remove an English answer and notice how export is disabled. Restore it, export the JSON, then walk up to the gold counter in the movement sandbox. These examples use the same functions as the game.

## A frame, from input to a receipt

1. The entry point in `src/main.js` loads preferences, creates menus and imports the 3D module on launch. The session survives a return to the menu. Only development builds expose the simulation to tests.
2. In `src/game.js`, the animation loop bounds the time step, samples movement and tests each axis against store obstacles and the active customer. A short maximum movement substep prevents tunnelling through thin fixtures.
3. Interaction points have a world position, radius and reach. Project the displacement onto the camera direction to reject objects behind the player. The squared perpendicular miss distance is distance² minus projection². `inReach` compares it with the squared tolerance. Room checks and objective weighting live in the store layer.
4. The selected action reaches the cue sheet in `src/story.js`. A sale tracks remaining items, scanned items, total and tender. A wrong answer leaves the sale open. The UI answers by index in either language. A checkpoint stores plain data, never Three.js objects.
5. `src/people.js` advances authored shopping routes and feeds speed, mood and gaze to the skinned characters in `src/cast.js`. Movement is measured in world units. The rig is authored in centimetres. Change the pose before changing the route when correcting a hand alignment.
6. The world updates lighting, doors and camera anomalies. The Web Audio layer positions sound relative to the listener. The renderer draws the active view and occasionally updates a lower-rate security feed.

## Reuse the input and focus math

Copy `src/input.js` and `src/interaction.js` into an ES module project. Neither imports Three.js. This example moves the player one step using the game's coordinate convention.

```js
import {walk} from './input.js'
import {inReach} from './interaction.js'

const player = {x: 0, z: 3}
const dt = 1 / 60
walk(0, 1, 0, 2.13 * dt, (dx, dz) => {
  player.x += dx
  player.z += dz
})
// Facing down -Z with a switch just ahead.
console.log(inReach(1.5, 1.48, 2, 0.3)) // true
```

For touch, pass `bindPointers` a canvas as surface, a pad with one thumb element, a mutable stick with x and y, an enabled predicate, a look callback receiving pixel deltas and a press callback. Returning true from press consumes the gesture. Set touch-action to none on these two surfaces. Call reset on modal transitions and dispose before removing a scene. The sandbox shows how to combine keyboard axes with the stick. Add collision checks in the move callback for your own world.

## Author a bilingual conversation

Shift Lab exports one line. Each pair is ordered Arabic, English. Choice indices stay identical between languages. The example below uses the exported object as data inside createStory, in place of a line in a test branch.

```js
const line = {
  speaker: ['بدر', 'Badr'],
  line: ['مين هناك؟', 'Who is there?'],
  choices: [['افتح الباب', 'Open the door'], ['انتظر', 'Wait']]
}
const ask = () => reply(line.speaker, line.line, line.choices, choice => {
  s.choices.waited = choice === 1
  next()
})
```

Use ask as an action on an existing cue. Adding a cue shifts later save indices. Design a migration and add a pre-change fixture before shipping reordered cues. To reuse the renderer independently, pass `dialogue(holder, name, line, choices, onAnswer)` translated strings, set the parent lang and dir, and style the bubble and answers classes. It uses textContent so typed lines are displayed literally. The lab cannot overwrite the game.

## Build a different shop

- Start with a copy of the world module. Keep a point and obstacle for the checkout. Move the interaction position along with the mesh and update the guided objective and test camera positions.
- Add a product by defining its Arabic name, English name and integer riyal price in goods. Update its aisle, hand model and customer basket. Test correct and incorrect payments.
- The ink helpers merge compatible static surfaces. Keep moving doors and pickup objects separate. The shipped WebP files already work without an art pipeline. With the dev server running, the bake-store and bake-night scripts regenerate selected atlases. Review diffs before replacing art.
- Import sound from the audio module and supply volume (0–100), mute, translator and caption callback as shown in Shift Lab. Initialize after a gesture. Call tick with seconds, position, yaw and world flags once per frame. Suspend audio when hidden. No sound files or network calls are needed.

## Browser storage and hosting

Preferences, checkpoint and ending archive use the existing mart.options, mart.save and mart.endings keys. Storage belongs to the current browser origin. The memory fallback lasts until the page closes or reloads. Moving to another host does not transfer progress. Forks on a shared host should change the key prefix.

Vite emits relative links for the game and lab. Serve the contents of dist under one path. Keep offline.js alongside index.html and use HTTPS for service workers. The worker caches only the release manifest and skips installation inside frames. On itch.io use a ZIP with index.html at the root. Enable fullscreen and pointer lock if available. Neither permission is necessary for touch gameplay.

## Reproducing the screenshots

Run the dev server, install Playwright Chromium, then run `PICTURES=1 node tests/shift.mjs`. This drives a shift, aims the camera at authored targets and saves real frames under captures. The banner uses `node tools/banner.mjs` to capture the game title with navigation hidden. Artwork masters are excluded from the game build.
