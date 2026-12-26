import assert from 'node:assert/strict'
import { walk } from '../src/input.js'
import { inReach } from '../src/interaction.js'
import { translator } from '../src/dialogue.js'
import { store, validSave } from '../src/storage.js'
walk(1, 1, 0, 3, (x, z) => assert(Math.abs(Math.hypot(x, z) - 3) < 1e-6))
walk(0, 0.5, 0, 2, (x, z) => assert.equal(z, -1))
assert(inReach(2, 2, 2, 0.1))
assert(!inReach(2, -2, 3, 3))
assert(!inReach(2, 1, 3, 0.4))
assert.equal(translator(() => 0)('بدر', 'Badr'), 'بدر')
assert.equal(validSave({ story: {} }), false)
let warnings = 0
const memory = store('test.', () => warnings++)
memory.write('save', { id: 3 })
memory.write('save', { id: 4 })
assert.equal(memory.read('save').id, 4)
assert.equal(warnings, 1)
console.log('Movement, focus, localization and unavailable storage passed')
