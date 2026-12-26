# Release verification

The test machine ran Chromium on Linux with software WebGL 2. Playwright drove the browser.

| Check | Result |
| --- | --- |
| Story state | 24 simulated routes passed. Both languages, three endings, checkpoint restoration, wrong payments and puzzle mistakes were covered. |
| Complete browser shifts | A Third Ring and Missed Call in English, and Shift Swap in Arabic reached 6 AM. Each run covered seven customer arrivals, the staff doors, checkout, the camera review sequences, the power failure and an in-sale reload. |
| Route clearance | Seven customer routes simulated at two time steps. The route harness recorded no solid contact below a 0.275 m radius. |
| Touch | Tested virtual stick movement, camera drag, crouch, interacting, dialogue, pause, save, Continue and language switching. Inspected landscape and portrait views. |
| Release archive | Extracted with index.html at its root. The standalone build cached 20 URLs, reloaded offline, started the shift, accepted keyboard input and saved progress. A separate local iframe test reached Badr’s opening dialogue in Arabic. |
| Presentation | Reviewed actual menu, staff areas, shopping floor, cashier, dialogue, outside, camera and outage renders. Exported Arabic and English covers and store descriptions. |

The browser shift runner advances the simulation with short synthetic time steps and positions the player at the interaction stations. It aims at the physical targets and sends input through the game controls. This verifies progression, interaction targeting and UI state. It does not time an unaided playthrough or verify every path a player can take.

## Reproduce

Install dependencies and start the development server as described in README.md. The browser scripts use system Chromium at /usr/bin/chromium. The browser helper also accepts the CHROMIUM environment variable.

```sh
npm test
node tests/routes.mjs
node tests/shift.mjs
AR=1 ENDING=1 node tests/shift.mjs
ENDING=2 node tests/shift.mjs
node tests/touch.mjs
```

PICTURES=1 enables captures in the browser shift test. For the offline test, serve the extracted release on localhost and run tests/offline.mjs with URL set to that server including a trailing slash. For tests/embed.mjs the URL should instead point to an HTML host containing an iframe loading the release. The included tests/embed.html expects the release in a sibling folder named release.

## Limits

- No physical Honor X7b or comparable Android phone was available. Device FPS, thermal behavior and battery use are unmeasured. The quality presets and adaptive resolution are implemented. Duration depends on reading, navigation and investigation.
- Dialogue uses text, facial movement and gestures. The audio is synthesized ambience and effects. Sound quality has not been evaluated on representative speakers or headphones.
- Customer routes are authored for this one store. Hands and packages can overlap slightly, and a moving shopper may pass close to the player. Scanning is aim-and-interact with an animated pass over the reader. The player does not drag individual items.
- Saving depends on browser storage. Embedded storage can be partitioned. Offline caching applies to a standalone release on a service-worker-capable origin. The ZIP can also run from a local HTTP server with no external connection.
- The iframe test was local. No itch.io project was created, uploaded or verified on that platform.
