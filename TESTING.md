# Testing and performance

## Reproduce the checks

Use Node 22.12+ and run these from the project root.

```sh
npm ci
npx playwright install chromium webkit
npm test
npm run build
npm run preview
```

In another terminal, with the preview server running, set the base URL including its trailing slash. The commands below use POSIX shell syntax. Set CHROMIUM to the path of a local Chromium executable to override Playwright's default.

```sh
export URL=http://127.0.0.1:4173/
npm run smoke
node tests/offline.mjs
node tests/iframe.mjs
npm run bench
```

For the integration suite run `npm run dev` instead of preview, then use the following commands. These require the development-only simulation interface.

```sh
export URL=http://localhost:3000/
node tests/routes.mjs
PICTURES=1 node tests/shift.mjs
AR=1 ENDING=1 node tests/shift.mjs
ENDING=2 node tests/shift.mjs
```

## Release checks

| Layer | Observations |
| --- | --- |
| Node | Movement normalization, interaction tolerance, translation, invalid save rejection and unavailable storage fallback passed. 24 narrative routes passed across both languages and all three endings, including wrong payments and checkpoint reloads. |
| Chromium, development | Three runs reached 06:00, covering A Third Ring and Missed Call in English and Shift Swap in Arabic. The harness advances time and positions the player at targets. This checks interaction and progression without measuring natural play duration. |
| Customer routes | All seven routes at two tick intervals. No contacts reported by the route harness. |
| Chromium, production | Touch movement, view drag, crouch, hand button, pause, save, Continue and language switching passed. Simultaneous stick plus action and stick plus camera passed. Offline reload, keyboard movement, mouse turning and saving passed. |
| WebKit, production | Emulated iPad in an iframe with portrait screen metrics and wide content. Verified automatic rotation recovery and manual override during dialogue without fullscreen APIs. |
| Shift Lab | Tested paired preview, mismatch rejection, reset, exported JSON contents, audio trigger and out-of-range interaction in a phone viewport. |

An early offline run missed cached assets on a server varying by Origin. The worker now looks up the installation's local assets independently of that response header. The check passed on retest. Chromium reported software graphics readback warnings during captures. The audio test exercises the trigger, without evaluating speaker output.

## Benchmark

Linux x86-64 with a two-CPU quota, Chromium 156.0.8078.79, headless SwiftShader software WebGL 2. The viewport emulates touch at 844 × 390 CSS pixels. The benchmark starts at the register with the default mobile preset and adaptive scaling. It waits two seconds after HUD visibility, then samples 45 animation frame intervals. Startup includes the automated tap and wait for the HUD, excluding initial menu navigation.

| Local run | Launch | Backing buffer at end | Median interval | p95 | Mean FPS | JS heap before → after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Preview | 8.53 s | 488 × 226 | 200 ms | 266.6 ms | 4.70 | 9.2 → 15.3 MiB |
| Static subpath, concurrent build | 10.21 s | 488 × 226 | 300 ms | 499.9 ms | 2.94 | 7.5 → 13.5 MiB |

Both short runs were slow. The second overlapped a build and is included to show variability. It measures the cloud software renderer, with no hardware GPU acceleration. Heap snapshots use CDP Runtime.getHeapUsage without forced collection and exclude GPU memory. Growth across a short sample cannot establish a leak or a stable memory ceiling.

## Profiling a phone

Start on Low and check the aisle, checkout with a customer, and four CCTV feeds in turn. Record browser, device model, refresh rate, preset and viewport. Compare median and slow frames after warming shaders, then repeat after ten minutes to catch throttling. Test interruptions, resume, rotation and simultaneous touches. Compare heap after several complete returns to the menu, with the same scene and collection policy.

Static fixtures share merged geometry and packaged textures. Security cameras render at a lower rate than the main view. Adaptive resolution changes the backing buffer while the HUD stays at CSS resolution. Interaction points are cached, and spatial audio updates are throttled. Lower the CCTV setting before reducing the main resolution if only camera views are slow.

No physical phone was tested. Android performance, battery use, thermals, physical Safari behavior and long-session memory stability remain unmeasured. Customers follow authored paths and packages may intersect hands. WebGL 2 is required. Storage and fullscreen permissions depend on the embedding host.
