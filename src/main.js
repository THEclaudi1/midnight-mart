import { store, validSave } from './storage.js'
import { translator, dialogue } from './dialogue.js'
import './style.css'
import { landscapeMode } from './landscape'
const $ = (id) => document.getElementById(id),
  show = (id, b = true) => ($(id).hidden = !b)
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0
document.body.classList.toggle('touch', touch)
const { read: load, write } = store('mart.', () =>
  toast(t('الحفظ مؤقت حتى إغلاق الصفحة', 'Session only • Keep this tab open')),
)
let unreadable = null
function read(key, def = null) {
  const value = load(key, def)
  return key === 'save' && (!validSave(value) || unreadable === JSON.stringify(value)) ? null : value
}
let o = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  large: false,
  lang: 0,
  volume: 72,
  mute: false,
  preset: touch ? 1 : 3,
  sens: 55,
  fov: 69,
  feed: 1,
  subs: true,
  help: true,
  ...read('options', {}),
}
const t = translator(() => o.lang),
  icons = {
    start: 'M5 3L21 12 5 21Z',
    resume: 'M5 7A9 9 0 1 1 3 13M5 2V8H11M12 7V12L15 15',
    settings:
      'M3 6H10M14 6H21M3 18H6M10 18H21M3 12H14M18 12H21M14 6A2 2 0 1 1 10 6A2 2 0 1 1 14 6M18 12A2 2 0 1 1 14 12A2 2 0 1 1 18 12M10 18A2 2 0 1 1 6 18A2 2 0 1 1 10 18',
    end: 'M3 5Q8 3 12 6Q16 3 21 5V20Q16 18 12 21Q8 18 3 20ZM12 6V21',
    lang: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q4 12 12 22Q20 12 12 2',
    pin: 'M12 22Q4 13 4 9A8 8 0 1 1 20 9Q20 13 12 22M14.5 9A2.5 2.5 0 1 1 9.5 9A2.5 2.5 0 1 1 14.5 9',
    mute: 'M2 9H6L12 4V20L6 15H2ZM16 9L22 15M16 15L22 9',
    audio: 'M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 4Q26 12 19 20',
    pause: 'M8 5V19M16 5V19',
    run: 'M16 4A1 1 0 1 1 14 4A1 1 0 1 1 16 4M4 9L8 6 14 8 17 12 21 11M13 8L10 14 16 16 14 22M10 14L7 18 2 17',
    low: 'M14 5A2 2 0 1 0 10 5A2 2 0 1 0 14 5M6 15L9 10 15 10 19 14M12 10L9 15 15 16 13 21H7',
    hand: 'M6 13V6Q7 3 9 6V11 3Q11 0 13 3V11 5Q15 2 16 5V12 8Q19 5 19 9V16Q19 22 13 22Q7 22 2 13Q2 10 6 13Z',
  }
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="' +
  (k === 'start' ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
  (k === 'pause' ? 4 : 2) +
  '" d="' +
  icons[k] +
  '"/></svg>'
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
const tex = document.createElement('canvas')
tex.width = 720
tex.height = 380
let ctx = tex.getContext('2d', { willReadFrequently: true })
ctx.fillStyle = '#100a1ac2'
for (let i = 0; i < 4200; i++)
  ctx.fillRect(Math.random() * 720, Math.random() * 380, Math.random() ** 6 * 5 + 0.6, Math.random() * 2.3)
for (let i = 0; i < 100; i++) {
  ctx.save()
  ctx.translate(Math.random() * 720, Math.random() * 380)
  ctx.rotate(-Math.random() * 0.28)
  ctx.fillRect(0, 0, Math.random() * 48, 0.5)
  ctx.restore()
}
document.documentElement.style.setProperty('--scratch', 'url(' + tex.toDataURL() + ')')
for (let i = 0; i < 51; i++) {
  let e = document.createElement('b')
  e.style =
    'left:' +
    Math.random() * 98 +
    '%;top:' +
    (38 + 69 * Math.random()) +
    '%;animation-delay:-' +
    Math.random() * 14 +
    's;animation-duration:' +
    (6 + Math.random() * 10) +
    's'
  $('embers').append(e)
}
const art = {}
for (const id of ['print', 'goods', 'printwork', 'tiles', 'night-sky', 'forecourt']) {
  const image = new Image()
  image.decoding = 'async'
  image.src = './art/' + id + '.webp'
  art[id] = image
}
let session,
  mode = 'menu',
  last = 'menu',
  selected = 0,
  timer,
  captionTimer,
  gameModule,
  ending
const orientationUI = landscapeMode(
  touch,
  () => mode,
  () => session,
  t,
)
function toast(str) {
  clearTimeout(timer)
  $('message').textContent = str
  timer = setTimeout(() => ($('message').textContent = ''), 3200)
}
function caption(str) {
  if (!o.subs) return
  clearTimeout(captionTimer)
  $('caption').textContent = '♪  ' + str
  captionTimer = setTimeout(() => ($('caption').textContent = ''), 2050)
}
function apply() {
  document.body.classList.toggle('reduced', o.reduced)
  document.body.classList.toggle('large', o.large)
  for (const [id, ar, en] of [
    ['run', 'ركض', 'Sprint'],
    ['low', 'انحناء', 'Crouch'],
    ['use', 'تفاعل', 'Interact'],
    ['pause', 'استراحة', 'Pause'],
  ])
    $(id).setAttribute('aria-label', t(ar, en))
  document.documentElement.lang = t('ar', 'en')
  for (let k of ['modal', 'talk', 'nav', 'task', 'message', 'prompt', 'caption']) $(k).dir = t('rtl', 'ltr')
  $('lang').innerHTML = icon('lang') + t('English', 'العربية')
  $('mute').innerHTML = icon(o.mute ? 'mute' : 'audio')
  $('mute').ariaLabel = t('الصوت', 'Sound')
  $('sub').textContent = t('المناوبة الليلية', 'THE NIGHT SHIFT')
  $('loc').textContent = t('المملكة العربية السعودية   •   طريق ٤١٦', 'Route 416   •   Saudi Arabia')
  write('options', o)
  session?.settings()
}
function button(holder, label, fn, cls = 'paint', symbol = '') {
  let btn = document.createElement('button')
  btn.className = cls
  btn.innerHTML = symbol + label
  btn.onclick = () => {
    session?.fx('click')
    fn()
  }
  holder.append(btn)
  return btn
}
function home() {
  orientationUI.stop()
  $('hero').style.visibility = ''
  mode = 'menu'
  show('hud', false)
  show('talk', false)
  show('menu')
  show('modal', false)
  document.exitPointerLock?.()
  session?.suspend(true)
  document.body.classList.remove('dark', 'uneasy', 'last', 'review', 'finished')
  $('bar').hidden = false
  apply()
  let nav = $('nav')
  nav.replaceChildren()
  button(
    nav,
    t('لعبة جديدة', 'New game'),
    () => {
      if (read('save')) confirmNew()
      else launch(null)
    },
    'pick',
    icon('start'),
  )
  button(nav, t('متابعة', 'Continue'), () => launch(read('save')), 'pick', icon('resume')).disabled =
    !read('save')
  button(nav, t('الإعدادات', 'Settings'), settings, 'pick', icon('settings'))
  button(nav, t('النهايات', 'Endings'), archive, 'pick', icon('end'))
  ;[...nav.children].forEach((el, i) => {
    el.onpointerenter = el.onfocus = () => {
      if (!el.disabled) select(i)
    }
  })
  select(0)
}
function select(i) {
  selected = i
  ;[...$('nav').children].forEach((el, j) => el.classList.toggle('active', j === i))
}
$('lang').onclick = () => {
  o.lang = 1 - o.lang
  home()
}
$('mute').onclick = () => {
  o.mute = !o.mute
  apply()
}
function panel(title, copy = '') {
  show('modal')
  let m = $('modal')
  m.innerHTML =
    '<section class="panel"><h2>' + title + '</h2>' + (copy ? '<p>' + copy + '</p>' : '') + '</section>'
  return m.firstChild
}
function confirmNew() {
  mode = 'confirm'
  let p = panel(
    t('لعبة جديدة', 'New game'),
    t('تبدأ من أول الليل وتمسح الحفظ الحالي؟', 'Start at midnight and replace the current checkpoint?'),
  )
  button(p, t('ابدأ', 'Start'), () => launch(null))
  button(p, t('رجوع', 'Back'), home)
}
function settings() {
  if (mode !== 'settings') last = mode
  mode = 'settings'
  const p = panel(t('الإعدادات', 'Settings'))
  function control(key, name, choices, min = 0, max = 100) {
    let l = document.createElement('label')
    l.textContent = name
    let el = document.createElement(Array.isArray(choices) ? 'select' : 'input')
    if (Array.isArray(choices)) {
      choices.forEach((s, i) => el.add(new Option(s, i)))
      el.value = o[key]
    } else {
      el.type = choices || 'range'
      el.min = min
      el.max = max
      el.value = o[key]
      el.checked = !!o[key]
    }
    el.oninput = () => {
      o[key] = el.type === 'checkbox' ? el.checked : +el.value
      if (key === 'volume') o.mute = false
      apply()
      if (key === 'lang') settings()
    }
    l.append(el)
    p.append(l)
  }
  control('lang', t('اللغة', 'Language'), ['العربية', 'English'])
  control(
    'preset',
    t('الرسومات', 'Graphics'),
    t(['منخفضة جدًا', 'منخفضة', 'متوسطة', 'عالية', 'فائقة'], ['Very low', 'Low', 'Medium', 'High', 'Ultra']),
  )
  control(
    'feed',
    t('دقة المراقبة', 'Camera resolution'),
    t(['منخفضة', 'متوسطة', 'عالية'], ['Low', 'Medium', 'High']),
  )
  control('volume', t('الصوت', 'Volume'))
  control('sens', t('حساسية النظر', 'Look sensitivity'), null, 8)
  control('fov', t('مجال الرؤية', 'Field of view'), null, 54, 92)
  control('subs', t('وصف الأصوات', 'Sound captions'), 'checkbox')
  control('reduced', t('تقليل الحركة', 'Reduce motion'), 'checkbox')
  control('large', t('تكبير الحوار', 'Large dialogue'), 'checkbox')
  control('help', t('مؤشر الهدف', 'Objective marker'), 'checkbox')
  button(p, t('تم', 'Done'), back)
}
function back() {
  if (mode === 'settings' && last === 'pause') pause()
  else home()
}
function archive() {
  mode = 'archive'
  let p = panel(t('النهايات', 'Endings')),
    saved = read('endings', {})
  for (let i = 0; i < 3; i++)
    button(p, '0' + (i + 1) + '　 ' + (saved[i]?.[o.lang]?.title || '???'), () =>
      finish(...saved[i][o.lang].args, true),
    ).disabled = !saved[i]?.[o.lang]
  button(p, t('رجوع', 'Back'), home)
}
function finish(i, title, body, replay = false, pair = null) {
  orientationUI.stop()
  document.exitPointerLock?.()
  mode = 'ending'
  session?.suspend(true)
  show('hud', false)
  show('talk', false)
  show('menu')
  $('hero').style.visibility = 'hidden'
  $('bar').hidden = true
  document.body.classList.add('finished')
  document.body.dataset.end = i
  if (!replay) {
    const endings = read('endings', {})
    endings[i] = [0, 1].map((k) => ({ title: pair[0][k], args: [i, pair[0][k], pair[1][k]] }))
    write('endings', endings)
    write('save', null)
  }
  let p = panel(title, body)
  p.querySelector('h2').insertAdjacentHTML(
    'beforebegin',
    '<b dir="ltr">06:00 AM　 /　 0' + (i + 1) + ' ─ 03</b>',
  )
  button(p, t('القائمة الرئيسية', 'Main menu'), home)
}
function pause() {
  if (!session || !['play', 'settings'].includes(mode)) return
  mode = 'pause'
  document.exitPointerLock?.()
  session.suspend(true)
  show('hud', false)
  let p = panel(
    t('استراحة', 'Paused'),
    touch
      ? t(
          'اسحب للنظر. حرّك العصا للمشي واضغط زر اليد للتفاعل.',
          'Drag to look. Move with the stick and tap the hand to interact.',
        )
      : t(
          'تحرّك بـ WASD وانظر بالفأرة. اضغط E للتفاعل، و Shift للركض، و C للانحناء.',
          'WASD move • Mouse or arrows look • E interact • Shift sprint • C crouch • Esc pause',
        ),
  )
  button(p, t('متابعة', 'Resume'), resume)
  button(p, t('الإعدادات', 'Settings'), settings)
  button(p, t('حفظ وخروج', 'Save & quit'), () => {
    session.save()
    home()
  })
}
function resume() {
  mode = 'play'
  show('menu', false)
  show('modal', false)
  show('hud')
  session.suspend(false)
  orientationUI.sync()
  session.lock()
}
$('pause').onclick = pause
function say(name, body, choices, callback) {
  mode = 'dialogue'
  document.exitPointerLock?.()
  show('hud', false)
  show('talk')
  session?.speak(name)
  const answer = (i) => {
    if (mode !== 'dialogue') return
    session.speak('')
    mode = 'play'
    show('talk', false)
    show('hud')
    callback(i)
    if (mode === 'play') session.lock()
  }
  dialogue($('talk'), name, body, choices.length ? choices : [t('التالي', 'Next')], (i) => {
    session.fx('click')
    answer(i)
  })
}
async function launch(saved) {
  mode = 'loading'
  orientationUI.start()
  show('modal', false)
  show('flash')
  $('flash').textContent = t('منتصف الليل  •  جارٍ التحميل', 'MIDNIGHT MART   /   LOADING')
  try {
    gameModule ??= await import('./game')
    await Promise.all([
      document.fonts.load('800 42px Cairo', 'ليلة'),
      ...Object.values(art).map((img) => img.decode()),
    ])
    session ??= gameModule.game({
      art,
      o,
      t,
      $,
      show,
      toast,
      caption,
      say,
      pause,
      end: (i, a, b, pair) => finish(i, a, b, false, pair),
      touch,
      mode: () => (orientationUI.blocked ? 'rotate' : mode),
      checkpoint: (v) => write('save', v),
    })
    if (import.meta.env.DEV) window.sim = session
    try {
      session.start(saved)
    } catch (error) {
      if (!saved) throw error
      unreadable = JSON.stringify(saved)
      home()
      let errorPanel = panel(
        t('تعذّر فتح الحفظ', 'Unreadable checkpoint'),
        t('ابدأ مناوبة جديدة.', 'Start a new shift to continue.'),
      )
      mode = 'confirm'
      show('flash', false)
      button(errorPanel, t('رجوع', 'Back'), home)
      return
    }
    await new Promise((r) => requestAnimationFrame(r))
    show('flash', false)
    if (!saved)
      toast(
        touch
          ? t('اسحب للنظر • المس زر اليد للتفاعل', 'Drag to look • Tap hand to interact')
          : t('‏WASD للحركة   •   E للتفاعل   •   Esc للتوقف', 'WASD move   •   E interact   •   Esc pause'),
      )
    if (mode === 'loading') resume()
    else show('menu', false)
  } catch (err) {
    orientationUI.stop()
    console.error(err)
    $('flash').textContent = t(
      'تعذّر بدء اللعبة • تأكد من تفعيل WebGL 2',
      'Unable to start • Check WebGL 2 support',
    )
  }
}
window.onkeydown = (e) => {
  if (e.repeat) return
  if (mode === 'menu') {
    if (['ArrowDown', 'ArrowUp'].includes(e.code)) {
      let i = selected
      do {
        i = (i + (e.code === 'ArrowUp' ? 3 : 1)) % 4
      } while ($('nav').children[i].disabled)
      select(i)
      e.preventDefault()
    }
    if (e.code === 'Enter' && document.activeElement === document.body) $('nav').children[selected].click()
  } else if (mode === 'dialogue') {
    let buttons = $('talk').querySelectorAll('button')
    if (
      (['KeyE', 'Space', 'Enter'].includes(e.code) && buttons.length === 1) ||
      /^Digit[1-3]$/.test(e.code)
    ) {
      e.preventDefault()
      buttons[Number(e.key) - 1 || 0]?.click()
    }
  } else if (e.code === 'Escape' || e.code === 'KeyP') {
    if (mode === 'play') pause()
    else if (mode === 'pause') resume()
    else if (['archive', 'settings', 'confirm', 'ending'].includes(mode)) back()
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !orientationUI.blocked && mode === 'play') pause()
})

home()
// The standalone production build can cache its own files. Hosted embeds need no worker.
if (import.meta.env.PROD && window.top === window && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./offline.js').catch(() => {})
}
