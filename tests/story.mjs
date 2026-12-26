import assert from 'node:assert/strict'
import { createStory, goods, names } from '../src/story.js'

function run(lang = 1, ending = 0, recover = false, fail = false) {
  const heard = new Set()
  let game,
    completed,
    dialog = null,
    sale = null,
    actors = [],
    world = {},
    clicked = 0,
    changes = 0,
    frames = 0,
    seen = new Set(),
    checkpoint,
    previousMinute = 0
  let wrong = new Set(),
    puzzleMistakes = new Set()
  const solutions = new Map([
    [['التسجيل', 'Recording'][lang], 2],
    [['الألبان', 'Dairy'][lang], 0],
    [['لوحة الكهرباء', 'Breaker panel'][lang], 1],
    [['الجرد', 'Cash count'][lang], 1],
  ])
  function mount(save) {
    world = {}
    sale = null
    game = createStory(
      {
        t: (...pair) => pair[lang],
        say: (name, body, choices, cb) => {
          assert.equal(dialog, null)
          for (const t of [name, body, ...choices])
            assert.ok(t && typeof t === 'string' && !t.includes('undefined'))
          dialog = { name, body, choices, cb }
        },
        event: (key, val) => {
          world[key] = val
          if (key === 'sale') sale = val
        },
        fx: (id) => assert.ok(id),
        toast: (s) => assert.ok(s),
        spawn(n, items, ready) {
          assert.ok(names[n])
          for (const x of items) assert.ok(goods[x])
          actors.push(n)
        },
        leave() {
          assert.equal(sale, null)
        },
        end(i, title, body) {
          assert.ok(title && body)
          completed = i
        },
        checkpoint() {
          checkpoint = game.save()
        },
      },
      save,
    )
    game.tick(0.016)
  }
  mount()
  assert.equal(game.use('unrelated'), false)
  assert.equal(game.use('entrance'), true)
  assert.equal(world.locked, true)
  assert.equal(game.use('entrance'), true)
  assert.equal(world.locked, false)
  assert.equal(game.use('light'), true)
  assert.equal(world.light, false)
  assert.equal(game.use('light'), true)
  assert.equal(world.light, true)
  for (let i = 0; i < 600 && completed === undefined; i++) {
    const { hour, minute, target, objective } = game.status()
    assert.ok(hour * 60 + minute >= previousMinute)
    previousMinute = hour * 60 + minute
    assert.ok(objective && !objective.includes('undefined'))
    seen.add(hour)
    game.tick(2)
    if (dialog) {
      const { choices, name, cb } = dialog
      dialog = null
      let pick = 0
      if (name === ['الصندوق', 'Register'][lang] && choices.length) {
        const due = sale.tender - sale.total
        pick = choices.findIndex((c) => parseInt(c, 10) === due)
        assert.ok(pick >= 0)
        changes++
        if (fail && !wrong.has(actors.at(-1))) {
          pick = (pick + 1) % 3
          wrong.add(actors.at(-1))
        }
      } else if (solutions.has(name) && choices.length === 3) {
        pick = solutions.get(name)
        if (fail && !puzzleMistakes.has(name)) {
          pick = (pick + 1) % 3
          puzzleMistakes.add(name)
        }
      } else if (name === ['هادي', 'Hadi'][lang]) {
        assert.equal(choices.length, ending === 0 ? 3 : 2)
        pick = ending === 0 ? 0 : ending - 1
      } else if (choices.length) pick = ending === 0 ? 0 : 1
      cb(pick)
      continue
    }
    if (recover && checkpoint) {
      const before = game.status()
      mount(checkpoint)
      assert.equal(before.target, game.status().target)
      assert.equal(before.objective, game.status().objective)
    }
    if (!heard.has(hour) && target !== 'phone') {
      const before = game.status()
      assert.equal(game.use('phone'), true)
      assert.equal(dialog?.name, ['آخر رسالة صوتية', 'Last voicemail'][lang])
      const close = dialog.cb
      dialog = null
      close()
      assert.deepEqual(game.status(), before)
      heard.add(hour)
    }
    if (target === null) {
      game.arrived()
      continue
    }
    if (target === 'monitor' && world.camera) {
      assert.match(objective, /[1-4]/)
      const n = Number(objective.match(/[1-4]/)[0]) - 1
      game.use('cam' + n)
      frames++
      continue
    }
    if (target === 'customer') assert.ok(game.save().ready)
    if (target === 'scan') assert.ok(sale?.items.length)
    if (target === 'receipt' && sale) assert.ok(sale.paid)
    if (fail && target === 'terminal' && !wrong.has(actors.at(-1))) {
      wrong.add(actors.at(-1))
      game.use('register')
      continue
    }
    let handled = game.use(target)
    assert.equal(handled, true, target)
    clicked++
    if (world.camera) {
      for (let c = 0; c < 4 && world.camera; c++) {
        const objective = game.status().objective
        assert.match(objective, /[1-4]/)
        const n = Number(objective.match(/[1-4]/)[0]) - 1
        game.use('cam' + n)
        frames++
      }
    }
  }
  assert.equal(completed, ending)
  assert.equal(game.status().hour, 6)
  assert.equal(seen.size, 6)
  assert.equal(heard.size, 6)
  assert.deepEqual([...new Set(actors)], [0, 1, 2, 3, 4, 5, 6])
  assert.equal(wrong.size, fail ? 7 : 0)
  assert.equal(puzzleMistakes.size, fail ? 4 : 0)
  assert.deepEqual(game.save().ledger, { cash: 60, card: 23 })
  assert.equal(frames, 9)
  assert.equal(changes, fail ? 10 : 5)
  return { clicked, frames, changes, completed }
}
for (let lang = 0; lang < 2; lang++)
  for (let ending = 0; ending < 3; ending++)
    for (let recover of [true, false]) for (let fail of [true, false]) run(lang, ending, recover, fail)
console.log(
  'Passed 24 routes covering both languages and all endings, error recovery, and checkpoint reload.',
)
