[![Midnight Mart — The Night Shift. A lone figure outside a neon shop on Route 416.](docs/images/banner.jpg)](https://midnight-mart-downloads.ablebarracuda33.chatgpt.site/play/)

# Midnight Mart · The Night Shift

**[Play in your browser](https://midnight-mart-downloads.ablebarracuda33.chatgpt.site/play/)**　/　[Try Shift Lab](https://midnight-mart-downloads.ablebarracuda33.chatgpt.site/play/lab/)　/　[Developer guide](docs/DEVELOPMENT.md)　/　[Download](https://midnight-mart-downloads.ablebarracuda33.chatgpt.site/)

> It’s midnight on Route 416. Someone has already printed Badr’s name tag.

Your first shift starts with a till, a box of chips and six hours to fill. Scan groceries, return the right change and listen to what customers tell you. When the phone rings, pay attention to who is standing outside. Then check the cameras.

A first-person psychological horror game set in a Saudi roadside convenience store. Seven customers, one night, three endings. **Arabic is the default**. Choose English on the title screen. The clock follows story progress.

| On the shop floor | At the counter |
| --- | --- |
| ![Ink-outlined aisles and glowing refrigerators](docs/images/en-store.jpg) | ![Fahad asking to pay by card](docs/images/en-portrait-0.jpg) |
| ![A customer and groceries on the scanner](docs/images/en-scanner.jpg) | ![CCTV looking down at the checkout](docs/images/en-feed-3.jpg) |

## What you can study here

| Question | Start here |
| --- | --- |
| How can two thumbs move and turn independently? | [Pointer ownership and movement](src/input.js) |
| How does a shop interaction become a branching decision? | [Interaction math](src/interaction.js) and [the cue sheet](src/story.js) |
| How do you lay out Arabic and English choices? | [Dialogue renderer](src/dialogue.js) and [Shift Lab](lab/lab.js) |
| How can a character pick up goods and wait at a till? | [Shopping routes](src/people.js) and [skinned rigs](src/cast.js) |
| Where does the refrigerator hum come from? | [Spatial synthesis with Web Audio](src/audio.js) |
| How does the scene fit a phone screen? | [Viewport handling](src/landscape.js) and [performance notes](TESTING.md) |

## Run locally

Use Node.js 22.12 or newer, npm and a WebGL 2 browser.

```sh
git clone https://github.com/hffjuf35-svg/midnight-mart.git
cd midnight-mart
npm ci
npm run dev
```

Open [the game](http://localhost:3000/) or [the lab](http://localhost:3000/lab/). The lab previews bilingual lines and exports matching choices as JSON. Its movement sandbox also demonstrates focus tests and a synthesized door chime.

```sh
npm test
npm run build
npm run preview
```

Serve the contents of **dist** with a static server. The production game loads its artwork, fonts and scripts locally. Standalone HTTPS and localhost installs cache the release for offline return visits. Embedded copies skip worker registration. There is no backend or analytics service.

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

## Comfort and compatibility

![Arabic mobile gameplay at the till](docs/images/phone-start.jpg)

Choose reduced motion to disable camera bob and interface animation. Larger dialogue can scroll. The game includes darkness, unsettling events and lighting changes. A landscape display gives more space, but **Continue anyway** works without fullscreen or orientation permissions.

There is one active checkpoint per browser origin. If storage is blocked, progress remains available in the current page until reload. Moving to another host does not transfer saves. See [testing and limitations](TESTING.md) for device coverage and performance measurements.

## Contributing

Start with the [architecture and examples](docs/DEVELOPMENT.md), [contribution guide](CONTRIBUTING.md) and [roadmap](ROADMAP.md). Please mark story spoilers. [Community conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Release notes](CHANGELOG.md)

Original project work is available under [MIT](LICENSE). See [attribution and AI-assisted artwork](NOTICE.md) for source credits, the Three.js notice and separate font licenses.
