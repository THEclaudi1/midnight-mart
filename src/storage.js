export function store(prefix, warn) {
  const fallback = new Map()
  let warned = false
  function read(key, def = null) {
    try {
      return JSON.parse(fallback.get(key) ?? localStorage.getItem(prefix + key)) ?? def
    } catch {
      return def
    }
  }
  function write(key, value) {
    const data = JSON.stringify(value)
    try {
      localStorage.setItem(prefix + key, data)
      fallback.delete(key)
    } catch {
      fallback.set(key, data)
      if (!warned && key === 'save') {
        warned = true
        warn()
      }
    }
  }
  return { read, write }
}

const point = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)
export function validSave(save) {
  const s = save?.story,
    npc = save?.customer
  return !!(
    point(save?.xyz) &&
    Number.isFinite(save.yaw) &&
    Number.isFinite(save.pitch) &&
    Array.isArray(save.open) &&
    Number.isInteger(s?.at) &&
    s.at >= 0 &&
    Number.isFinite(s.elapsed) &&
    s.flags &&
    s.ledger &&
    s.choices &&
    Array.isArray(s.stock) &&
    (!npc ||
      (point(npc.xyz) &&
        Array.isArray(npc.path) &&
        Number.isInteger(npc.i) &&
        npc.i >= 0 &&
        npc.i < 7 &&
        npc.path.every((n) => n && (n.inspect || (Number.isFinite(n.x) && Number.isFinite(n.z))))))
  )
}
