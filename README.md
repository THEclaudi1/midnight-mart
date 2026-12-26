# Midnight Mart — The Night Shift
# ميدنايت مارت — المناوبة الليلية

Badr’s first overnight shift on a remote Saudi highway. A bilingual, first-person psychological horror game with seven customers and three endings. The clock advances with the story. It does not take six real hours to finish.

## Play the release

Upload **Game_Release.zip** unchanged as an HTML game on itch.io. Mark the upload as playable in the browser. A 1280 × 720 starting frame with fullscreen and mobile support works well. The game resizes to its frame. Enable pointer lock if your hosting environment offers the option. Allow audio following a user gesture.

For a local copy, unpack the release, open a terminal in the folder containing index.html and run the following command with Python 3.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Open [the local game](http://127.0.0.1:3000/). Browser security rules can block modules opened by double-clicking index.html. Local hosting works without Internet access. On standalone HTTPS or localhost, the production build also caches its files for later offline visits when the browser permits service workers. An embedded itch.io game runs without registering a service worker. No accounts, ads, analytics, SDKs or external asset requests are required.

## Start a shift

Arabic is the default. Select English at the top of the title screen to switch. Aim at the register and interact to clock in. A gold diamond marks the current destination. When the diamond becomes an arrow, turn toward it. The gold reticle shows that the object under it is actionable. Walk around the right end of the till to reach the shop floor. The second staff door from the left leads to storage.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move and look | WASD, mouse or arrow keys | Left stick, drag the view |
| Interact | E or left click when captured | Hand |
| Sprint and crouch | Hold Shift, hold C or left Ctrl | Toggle the runner or crouch icon |
| Advance dialogue | E, Space, Enter, click | Tap the answer |
| Make a choice | 1–3 or click | Tap the choice |
| Review CCTV | 1–4 to switch, E to exit | Camera buttons and Exit |
| Pause | P, Escape or pause button | Pause button |

Click in the store for mouse capture. If capture is unavailable, drag to turn or use the arrows. Some browsers consume the first Escape to release the mouse. Use P to pause directly. Landscape mode is recommended on phones. Graphics quality, camera resolution, field of view, volume, look sensitivity, sound captions and the objective marker are adjustable.

While a customer shops, you can read the shift log at the till, listen to the last message on the phone or watch the cameras. At checkout, speak to the customer, aim at the products and scan them one at a time. Use the card reader for card payments or the till to calculate change. Hand over the receipt to finish.

## بالعربي

اختر «لعبة جديدة»، وجّه المؤشر للصندوق واضغط E أو زر اليد لتسجيل الحضور. اتبع المعيّن الذهبي، وإذا اختفى عن الشاشة لفّ باتجاه السهم. تقدر تطلع من خلف الكاشير من الجهة اليمنى. باب المستودع هو الثاني من اليسار. اضغط زر التفاعل على الباب عشان تفتحه.

تحرّك بمفاتيح WASD، والتفت بالفأرة أو الأسهم. اضغط Shift للركض وC للانحناء وP للإيقاف المؤقت. على الجوال استخدم العصا اليسار واسحب على الشاشة عشان تلتفت. الأفضل تلعب بالوضع الأفقي.

وقت ما يتسوّق الزبون، تقدر تقرأ دفتر المناوبة عند الصندوق أو تسمع آخر رسالة على التلفون. عند الكاشير، كلّمه ومرّر الأغراض واحد واحد. إذا بيدفع شبكة استخدم الجهاز، وإذا كاش احسب الباقي عند الصندوق. لا تنسى الفاتورة.

الحفظ تلقائي داخل المتصفح إذا كان التخزين المحلي متاحًا. اختر «متابعة» للرجوع إلى آخر نقطة حفظ. تقدر تغيّر اللغة ودقّة العرض والحساسية من الإعدادات. شغّل ملف اللعبة عبر خادم محلي أو ارفع ملف الإصدار المضغوط إلى itch.io كما هو.

## Saves and endings

There is one active checkpoint per browser and origin. Progress saves after tasks and scans, periodically during play and on Save & quit. A reload during a conversation can replay it from the last checkpoint. Finishing clears the active shift and unlocks its ending in both languages. Earlier choices can unlock a third answer in the final scene. Clearing site data removes local progress. Browsers may restrict storage in private mode or third-party frames.

## Build and edit

The source includes the ready-built dist directory, original illustration masters, local textures, in-code mesh and animation generators, test scripts and the npm lockfile. Node 22.12 or later is recommended. Install dependencies once from the source root.

```sh
npm ci
npm run dev
npm test
npm run build
```

The build regenerates dist and its scope-specific offline cache manifest. For an upload, zip the contents of dist so index.html is at the archive root. Do not upload the entire source archive as the game.

- src/game.js, main.js and style.css handle input, 3D rendering, saves, HUD and menus.
- src/story.js defines the Arabic and English script, cashier rules and branching outcomes.
- src/cast.js and people.js build and animate the cast and implement shopping routes.
- src/world.js, outside.js, details.js, aisles.js and ink.js implement the store, materials and procedural assets.
- src/audio.js synthesizes sound effects and spatial ambience with Web Audio.
- public/art contains the shipped textures. With the development server running, use node tools/bake-store.mjs and node tools/bake-night.mjs to regenerate painted atlases after editing their draw routines. Use node tools/cover.mjs to export the bilingual title designs.
- tests contains story, route, touch, camera and release checks. See TESTING.md.

## Artwork and notices

The title illustration and the four-panel advertising sheet were generated for this project with OpenAI image generation. The environment, cast, rigs, product designs, effects, and game code were made for this project with AI assistance. Character dialogue is written and animated, without recorded voice acting. All sound is synthesized locally. The shipped Three.js and font notices are included in licenses in the release and public/licenses in the source. The game uses Cairo, Anton and Barlow Condensed.
