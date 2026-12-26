import '../src/style.css'
import { dialogue, translator } from '../src/dialogue.js'
import { walk, bindPointers, action } from '../src/input.js'
import { sound } from '../src/audio.js'
import { inReach } from '../src/interaction.js'

const $ = (id) => document.getElementById(id)
const status = $('status')
const audio = sound({
  o: { volume: 50 },
  t: translator(() => 1),
  caption: (line) => (status.textContent = line),
})
function ring() {
  audio.init()
  audio.fx('chime')
  clearTimeout(ring.timer)
  ring.timer = setTimeout(() => audio.suspend(true), 2050)
}
$('bell').onclick = ring
const defaults = [
  ['بدر', 'Badr'],
  ['من اللي دقّ الجرس؟', 'Who rang the bell?'],
  ['افتح الباب\nراجع الكاميرات', 'Open the door\nCheck the cameras'],
]
const columns = Array.from(document.querySelectorAll('section'), (panel, i) => {
  const t = translator(() => i)
  const fields = [t('الاسم', 'Speaker'), t('النص', 'Dialogue'), t('الخيارات', 'Choices')].map((title, k) => {
    const label = document.createElement('label')
    label.textContent = title
    const input = document.createElement(k ? 'textarea' : 'input')
    label.append(input)
    panel.append(label)
    input.oninput = refresh
    return input
  })
  const stage = document.createElement('div')
  stage.className = 'stage'
  panel.append(stage)
  return { stage, fields }
})
function refresh() {
  const rows = columns.map(({ stage, fields }) => {
    const [name, line, list] = fields.map((el) => el.value.trim())
    const choices = list
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    dialogue(
      stage,
      name,
      line,
      choices,
      (i) => (status.textContent = 'Selected ' + (i + 1) + ' · ' + choices[i]),
    )
    return { name, line, choices }
  })
  const valid = rows.every((r) => r.name && r.line && r.choices.length === rows[0].choices.length)
  $('export').disabled = !valid
  status.textContent = valid ? 'Ready to export' : 'Supply both lines, names and equal choice counts.'
  return {
    speaker: rows.map((r) => r.name),
    line: rows.map((r) => r.line),
    choices: rows[0].choices.map((_, i) => rows.map((r) => r.choices[i])),
  }
}
$('reset').onclick = () => {
  columns.forEach(({ fields }, i) => fields.forEach((el, k) => (el.value = defaults[k][i])))
  refresh()
}
$('reset').click()
$('export').onclick = () => {
  const link = document.createElement('a')
  link.download = 'line.json'
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(refresh(), null, 2)], { type: 'application/json' }),
  )
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

const canvas = document.querySelector('canvas'),
  ctx = canvas.getContext('2d')
let x = 240,
  z = 180,
  yaw = 0,
  last = performance.now(),
  near = false
const keys = new Set(),
  stick = { x: 0, y: 0 }
bindPointers({
  surface: canvas,
  pad: $('pad'),
  stick,
  enabled: () => true,
  press: () => false,
  look: (dx) => (yaw -= dx * 0.012),
})
function interact() {
  if (near) {
    ring()
    $('target').textContent = 'Clocked in.'
  } else $('target').textContent = 'Move closer to the counter.'
}
action($('interact'), interact)
window.onkeydown = (e) => {
  if (e.target !== document.body) return
  keys.add(e.code)
  if (e.code === 'KeyE' && !e.repeat) interact()
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = () => keys.clear()
function frame(now) {
  const dt = Math.min(0.08, (now - last) / 1000)
  last = now
  walk(
    keys.has('KeyD') - keys.has('KeyA') + stick.x,
    keys.has('KeyW') - keys.has('KeyS') - stick.y,
    yaw,
    dt * 110,
    (dx, dz) => {
      x = Math.max(10, Math.min(470, x + dx))
      z = Math.max(48, Math.min(208, z + dz))
    },
  )
  const d = Math.hypot(x - 240, z - 30)
  near = inReach(d, -Math.sin(yaw) * (240 - x) - Math.cos(yaw) * (30 - z), 96, 40)
  ctx.clearRect(0, 0, 480, 220)
  ctx.fillStyle = near ? '#72fbef' : '#ffc052'
  ctx.fillRect(190, 20, 100, 20)
  ctx.save()
  ctx.translate(x, z)
  ctx.rotate(-yaw)
  ctx.fillStyle = 'white'
  ctx.beginPath()
  ctx.moveTo(0, -14)
  ctx.lineTo(8, 8)
  ctx.lineTo(-8, 8)
  ctx.fill()
  ctx.restore()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
