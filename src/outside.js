import * as T from 'three'
import {
  group,
  box as b,
  cyl as c,
  bake,
  plane,
  glow,
  label,
  shade,
  paint,
  ink,
  navy,
  cream,
  gold,
  cyan,
} from './ink'
const { PI, sin, cos } = Math,
  H = PI / 2,
  night = '#100b21',
  rose = '#ec304c',
  honey = '#ffc474',
  ochre = '#9f5566'
function dice(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function polygon(ctx, color, ...v) {
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < v.length; i += 2) ctx.lineTo(v[i], v[i + 1])
  ctx.fill()
}
// See tools/paint-night.js for the painterly textures baked offline.
function imageMap(name) {
  const t = new T.TextureLoader().load('./art/' + name + '.webp')
  t.colorSpace = T.SRGBColorSpace
  return t
}
function vegetation(parent, map, placements, aspect, alphaTest) {
  const mat = new T.MeshBasicMaterial({ map, alphaTest, side: T.DoubleSide })
  const batch = new T.InstancedMesh(new T.PlaneGeometry(), mat, placements.length)
  const transform = new T.Object3D()
  placements.forEach(([x, z, h], i) => {
    transform.position.set(x, h * 0.5 - 0.012, z)
    transform.rotation.y = Math.atan2(-x, 9 - z)
    transform.scale.set(h * aspect, h, 1)
    transform.updateMatrix()
    batch.setMatrixAt(i, transform.matrix)
  })
  batch.computeBoundingSphere()
  parent.add(batch)
}
function sunset(g) {
  const horizon = imageMap('night-sky')
  const shape = new T.CylinderGeometry(118, 118, 182, 80, 1, true)
  const sky = new T.Mesh(
    shape,
    new T.MeshBasicMaterial({ map: horizon, side: T.BackSide, depthWrite: false }),
  )
  sky.position.set(0, 69, 0)
  sky.rotation.y = PI
  sky.renderOrder = -25
  g.add(sky)
  const lid = new T.Mesh(new T.CircleGeometry(119, 64), new T.MeshBasicMaterial({ color: '#090820' }))
  lid.rotation.x = H
  lid.position.y = 159.9
  g.add(lid)
}
function palmCard() {
  let rand = dice(4139)
  return paint(512, 768, (t, w, h) => {
    polygon(t, night, 228, 768, 244, 443, 247, 246, 269, 246, 275, 478, 291, 768)
    for (let y = 250; y < 768; y += 7) {
      const x = 259 - (14 + (y - 265) * 0.026)
      polygon(t, '#e14549', x, y, x + rand() * 12, y + 6, x + 4, y + 13, x - 3, y + 6)
      polygon(t, night, x + 8, y, x + 28, y + 6, x + 33, y - 4, x + 28, y + 13)
    }
    for (let j = 0; j < 34; j++) {
      const side = j % 2 ? 1 : -1,
        dx = side * (30 + rand() * 196),
        dy = rand() * 250 - 149
      t.beginPath()
      let px = 256,
        py = 255
      for (let i = 0; i < 63; i++) {
        const f = i / 63,
          x = 256 + dx * f,
          y = 244 + dy * f - 95 * Math.sin(f * PI)
        t.strokeStyle = night
        t.lineWidth = 5 - 4 * f
        t.beginPath()
        t.moveTo(px, py)
        t.lineTo(x, y)
        t.stroke()
        const a = Math.atan2(y - py, (x - px) * side),
          k = 19 * rand() + Math.sin(f * PI) * 27
        for (let s of [-1, 1]) {
          const r = a + s * (rand() * 0.7 + 0.3)
          polygon(
            t,
            rand() > 0.95 ? '#d35046' : night,
            px,
            py,
            x,
            y,
            x + side * k * cos(r),
            y + k * sin(r) + 7,
          )
        }
        px = x
        py = y
      }
    }
  })
}
function neon() {
  return paint(1024, 256, (t, w, h) => {
    t.fillStyle = '#2b132b'
    t.fillRect(0, 0, w, h)
    t.font = '900 188px Cairo, sans-serif'
    t.textAlign = 'center'
    t.textBaseline = 'middle'
    t.lineJoin = 'round'
    for (const [col, width, blur] of [
      ['#030516', 27, 6],
      ['#ff1b26', 17, 56],
      ['#ff1b26', 13, 23],
      ['#fff197', 7, 10],
    ]) {
      t.shadowColor = col
      t.shadowBlur = blur
      t.lineWidth = width
      t.strokeStyle = col
      t.strokeText('تموينات', 602, 120, 765)
      t.beginPath()
      t.arc(145, 125, 87, 0.29, 4.59)
      t.arc(182, 100, 77, 4.09, 0.6, true)
      t.closePath()
      t.stroke()
    }
    t.shadowBlur = 0
    t.fillStyle = '#ff6641'
    t.fillText('تموينات', 602, 120, 765)
    t.fill()
  })
}

// The old saloon. Trim and glazing sit on the bevels of a pressed-metal shell.
function sedan(parent) {
  const vehicle = group(parent, 5.15, 0, 10.28, 0.095)
  const metal = '#d2896a',
    brass = '#ffa971',
    steel = '#a5809d',
    glass = '#272442'
  const loft = (color, rings) => {
    let verts = [],
      uv = [],
      indices = []
    for (let j = 0; j < rings.length; j++) {
      const [y, w, f, r, k] = rings[j]
      const list = [
        [-w + k, f],
        [w - k, f],
        [w, f + k],
        [w, r - k],
        [w - k, r],
        [-w + k, r],
        [-w, r - k],
        [-w, f + k],
      ]
      list.forEach(([x, z], i) => {
        const idx = 8 * j + i,
          next = 8 * j + ((i + 1) % 8)
        verts.push(x, y, z)
        uv.push(i % 2, j % 2)
        if (j) indices.push(idx - 8, idx, next - 8, next - 8, idx, next)
      })
    }
    const top = rings.length * 8 - 8
    for (let i = 2; i < 8; i++) indices.push(top, top + i, top + i - 1)
    const shape = new T.BufferGeometry()
    shape.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    shape.setIndex(indices)
    const m = b(vehicle, 0, 0, 0, 1, 1, 1, color, 0.83)
    m.geometry = shape.toNonIndexed()
    m.geometry.computeVertexNormals()
    m.geometry.setIndex(indices.map((_, i) => i))
    shape.dispose()
  }
  loft(metal, [
    [0.2, 0.8, -2.14, 2.1, 0.2],
    [0.37, 0.913, -2.28, 2.23, 0.11],
    [0.71, 0.924, -2.27, 2.26, 0.13],
    [0.85, 0.9, -2.21, 2.18, 0.15],
    [0.905, 0.86, -2.09, 2.09, 0.16],
  ])
  loft(glass, [
    [0.89, 0.859, -1.18, 1.55, 0.09],
    [1.41, 0.695, -0.52, 1.07, 0.09],
  ])
  loft(brass, [
    [1.39, 0.71, -0.55, 1.09, 0.12],
    [1.45, 0.687, -0.5, 1.06, 0.14],
    [1.48, 0.56, -0.37, 0.94, 0.12],
  ])
  for (const s of [-1, 1]) {
    b(vehicle, 0, 0.36, s * 2.25, 1.8, 0.17, 0.154, night)
    b(vehicle, 0, 0.407, s * 2.315, 1.8, 0.055, 0.054, steel)
    b(vehicle, 0, 0.59, s * 2.273, 1.6, 0.265, 0.059, ink)
    for (let i = -2; i <= 2; i++) b(vehicle, i * 0.124, 0.596, -2.313, 0.072, 0.21, 0.035, steel)
    plane(
      vehicle,
      0,
      0.59,
      s * 2.326,
      0.455,
      0.155,
      label('٤٢٩    و ب ن', cream, night, 256, 80, 51),
      s > 0 ? 0 : PI,
    )
    for (const j of [-1, 1]) {
      const z = j > 0 ? 2.311 : -2.311
      b(vehicle, s * 0.581, 0.59, z, 0.39, 0.21, 0.045, j > 0 ? '#e52849' : '#fcecba', -0.9)
      b(vehicle, s * 0.746, 0.59, z + j * 0.027, 0.077, 0.211, 0.035, '#ff8634', -0.83)
      for (let k = 0; k < 6; k++)
        b(vehicle, s * (0.408 + k * 0.044), 0.59, z + j * 0.023, 0.007, 0.21, 0.011, ochre, 0)
    }
    // Sills, chrome, window pillars, handles, rear-view mirror.
    for (const y of [0.33, 0.52, 0.573, 0.875])
      b(vehicle, s * (y === 0.875 ? 0.9 : 0.92), y, 0, 0.024, 0.038, 4.12, y === 0.52 ? ink : steel, 0.65)
    b(vehicle, s * 0.783, 1.155, 0.33, 0.055, 0.527, 0.114, metal, 0.75, 0, 0, 0.293 * s)
    b(vehicle, s * 0.77, 1.14, -0.849, 0.067, 0.839, 0.099, brass, 0.75, 0.889, 0, 0.305 * s)
    b(vehicle, s * 0.766, 1.14, 1.32, 0.088, 0.715, 0.175, metal, 0.92, -0.7, 0, 0.315 * s)
    b(vehicle, s * 0.936, 0.99, -0.92, 0.25, 0.115, 0.144, ink)
    b(vehicle, s * 0.97, 0.99, -0.846, 0.184, 0.089, 0.016, steel)
    for (const z of [-1.076, 0.325, 1.243]) b(vehicle, s * 0.921, 0.59, z, 0.022, 0.58, 0.012, ink, 0)
    for (const z of [0.146, 1.05]) {
      b(vehicle, s * 0.925, 0.766, z, 0.035, 0.065, 0.172, ink)
      b(vehicle, s * 0.947, 0.775, z, 0.018, 0.034, 0.145, steel)
    }
    for (const z of [-1.48, 1.55]) {
      c(vehicle, s * 0.815, 0.347, z, 0.359, 0.299, night, 0, H)
      c(vehicle, s * 0.961, 0.347, z, 0.261, 0.026, ink, 0, H)
      c(vehicle, s * 0.982, 0.347, z, 0.216, 0.021, steel, 0, H)
      c(vehicle, s * 0.995, 0.347, z, 0.182, 0.024, ink, 0, H)
      c(vehicle, s * 1.01, 0.347, z, 0.068, 0.015, steel, 0, H)
      for (let i = 0; i < 8; i++) {
        const a = (PI * i) / 4
        b(vehicle, s * 1.012, 0.347 + 0.124 * cos(a), z + 0.124 * sin(a), 0.021, 0.13, 0.028, steel, 0.6, a)
      }
    }
  }
  shade(vehicle, 0, 0, 3.5, 6.8, 0.93)
  const streak = paint(512, 256, (t) => {
    t.fillStyle = '#b45f963a'
    t.fillRect(0, 0, 512, 256)
    for (let u of [32, 121, 160, 179, 385, 495, 510, 652])
      polygon(t, '#e4a5e044', u, 0, u + 21, 0, u - 177, 256, u - 208, 256)
  })
  plane(vehicle, 0, 1.155, -0.87, 1.356, 0.81, streak, PI, -0.9, true)
  plane(vehicle, 0, 1.156, 1.322, 1.337, 0.67, streak, 0, -0.771, true)
  for (let s of [-1, 1]) {
    plane(vehicle, s * 0.788, 1.15, -0.161, 0.796, 0.489, streak, s * H, -0.32, true)
    plane(vehicle, s * 0.788, 1.15, 0.716, 0.615, 0.489, streak, s * H, -0.32, true)
  }
  for (let i = 0; i < 5; i++) b(vehicle, 0, 0.913, -1.31 - i * 0.043, 1.168, 0.012, 0.009, ink, 0)
  for (let s of [-1, 1]) b(vehicle, s * 0.57, 0.909, -1.82, 0.014, 0.014, 0.613, brass, -0.5)
}
function facade(p) {
  const neonRed = '#fd1638',
    apron = '#b3737d'
  b(p, 0, 3.62, 6.79, 14.51, 0.26, 2.13, '#e49568')
  b(p, 0, 4.14, 6.64, 14.69, 1.15, 2.61, ochre)
  b(p, 0, 4.77, 6.65, 14.81, 0.129, 2.65, night)
  for (let x = -6; x <= 6; x++) {
    b(p, x, 3.48, 6.95, 0.02, 0.043, 1.82, navy)
    if (x % 3 === 0) {
      b(p, x, 3.41, 7.28, 1.87, 0.154, 0.29, ink)
      b(p, x, 3.335, 7.28, 1.739, 0.076, 0.245, '#fff8bb', -0.65)
      glow(p, x, 3.266, 7.28, 3.67, 1.13, honey, 0.39)
    }
  }
  for (let s of [-1, 1]) {
    b(p, s * 6.988, 1.86, 6.186, 0.296, 3.72, 0.39, apron)
    b(p, s * 6.988, 0.356, 6.211, 0.323, 0.712, 0.412, navy)
    for (let y of [3.65, 3.798, 4.11, 4.62]) {
      const isLight = y === 3.798 || y === 4.11
      b(p, s * 7.36, y, 6.657, 0.048, isLight ? 0.058 : 0.039, 2.65, isLight ? neonRed : night, -0.5)
      b(p, s * 4.77, y, 7.981, 5.19, isLight ? 0.058 : 0.042, 0.04, isLight ? neonRed : night, -0.4)
      if (isLight) b(p, s * 4.77, y, 8.006, 5.16, 0.021, 0.03, '#fff1ac', 0)
    }
    glow(p, s * 4.79, 4, 8.07, 7.6, 1.88, neonRed, 0.6)
    for (let x = 0; x < 6; x++) {
      const X = s * (x + 0.48)
      if (X < -0.97 || X > 1.97) b(p, X, 0.334, 6.107, 1, 0.535, 0.045, apron)
    }
    // Rooftop air conditioning and conduits.
    const hv = group(p, s * 4.08, 4.83, 6.34)
    b(hv, 0, 0.473, 0, 1.48, 0.9, 0.71, '#775371')
    c(hv, -0.206, 0.471, 0.362, 0.364, 0.038, night, H)
    c(hv, -0.206, 0.471, 0.39, 0.283, 0.033, navy, H)
    for (let j = -6; j < 7; j++) b(hv, -0.206 + j * 0.057, 0.471, 0.411, 0.014, 0.712, 0.034, night, 0.6)
    b(hv, 0.438, 0.536, 0.372, 0.299, 0.46, 0.037, navy)
    for (let j = -3; j <= 3; j++) b(hv, 0.438, 0.536 + j * 0.06, 0.389, 0.293, 0.036, 0.027, ink)
  }
  for (let i = -6; i <= 6; i++) {
    b(p, i, 3.489, 6.248, 0.982, 0.047, 0.032, ink, 0.6)
    b(p, i, 3.331, 6.247, 0.995, 0.015, 0.033, night, 0.5)
  }
  for (let j = 0; j < 3; j++) {
    b(p, 0, 3.47, 6.59 + 0.23 * j, 14.4, 0.036, 0.016, '#683054', 0.53)
  }
  b(p, 0, 4.15, 8.027, 4.77, 1.328, 0.139, ink)
  plane(p, 0, 4.15, 8.103, 4.68, 1.257, neon())
  glow(p, 0, 4.15, 8.143, 6.5, 2.27, '#fe132a', 0.36)
  const grunge = paint(1024, 128, (t, w, h) => {
    let rand = dice(475)
    for (let i = 0; i < 1200; i++) {
      const x = rand() * w,
        y = rand() ** 5 * h
      t.fillStyle = '#1308186f'
      t.fillRect(x, y, rand() * 2, rand() ** 5 * 48)
    }
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 120; i++) {
        t.fillStyle = '#220e262d'
        t.fillRect(j * 128 + rand() * 10, rand() * 128, rand() * 2, rand() * 4)
      }
  })
  plane(p, 0, 4.148, 7.949, 14.64, 1.1, grunge, 0, 0, true)
  for (let i = 0; i < 18; i++) {
    const x = (i - 8.5) * 0.82
    b(p, x, 0.011, 6.712, 0.818, 0.013, 1.422, i % 2 ? '#a25b69' : '#a9656d')
    b(p, x, 0.028, 7.374, 0.811, 0.046, 0.115, Math.abs(x) < 1.6 ? navy : i % 2 ? cream : rose)
  }
  for (let x of [-6.24, -1.82, 2.925, 6.41]) {
    c(p, x, 0.42, 7.31, 0.07, 0.82, gold)
    c(p, x, 0.063, 7.31, 0.131, 0.082, ink)
    for (let j = 0; j < 3; j++) c(p, x, 0.32 + j * 0.18, 7.31, 0.072, 0.08, night)
  }
  b(p, 0, 0.026, 6.634, 1.71, 0.012, 0.813, navy)
  for (let i = -7; i <= 7; i++) b(p, i * 0.11, 0.035, 6.625, 0.021, 0.009, 0.81, ink, 0)
}
function pole(p, x, z) {
  c(p, x, 4.25, z, 0.135, 8.5, night, 0, 0, 0.67)
  for (let y of [6.71, 7.79]) {
    b(p, x, y, z, 2.46, 0.136, 0.13, night)
    for (let s of [-1, 1]) {
      c(p, x + s * 0.99, y + 0.135, z, 0.061, 0.314, night)
      c(p, x + s * 0.99, y + 0.22, z, 0.096, 0.06, navy)
    }
  }
  b(p, x + 0.34, 6.07, z, 0.555, 0.813, 0.42, navy)
}
function lamp(p, x, z, s) {
  c(p, x, 3, z, 0.103, 6, night, 0, 0, 0.6)
  c(p, x, 0.59, z, 0.181, 1.2, navy)
  b(p, x + s * 0.639, 6, z, 1.54, 0.105, 0.094, night)
  b(p, x + s * 1.37, 5.93, z, 0.731, 0.18, 0.447, navy)
  b(p, x + s * 1.37, 5.81, z, 0.64, 0.069, 0.391, '#fffda6', -0.6)
  glow(p, x + s * 1.37, 5.78, z, 4.58, 4.6, '#ff9745', 0.43)
  glow(p, x + s * 1.37, 5.78, z, 1.42, 1.4, '#fff49e', 0.81)
}
// Debris on the shoulder breaks the otherwise sharp edge of the forecourt.
function shoulder(p) {
  const rand = dice(3343)
  const brush = paint(1024, 512, (t) => {
    for (let i = 0; i < 1200; i++) {
      let x = rand() * 1024,
        y = rand() * 512
      t.fillStyle = rand() > 0.6 ? '#bd598967' : '#100c25bb'
      t.fillRect(x, y, rand() * 76, rand() * 3)
    }
    for (let i = 0; i < 220; i++) {
      let x = rand() * 960,
        y = rand() * 512
      polygon(t, night, x, y, x + rand() * 37, y - 4, x + 52, y + 2, x + 7, y + 4)
    }
  })
  const scrub = paint(256, 128, (t) => {
    for (let j = 0; j < 800; j++) {
      let x = rand() * 256,
        y = 50 + Math.abs(x - 128) * 0.53 - rand() * 47
      polygon(t, rand() > 0.87 ? '#48224d' : night, x, y, 129 + rand() * 52, 128, 100 + rand() * 26, 128)
    }
  })
  for (let s of [-1, 1]) {
    plane(p, s * 22, 0.017, 6, 30, 24, brush, 0, -H, true)
    const cluster = []
    for (let j = 0; j < 24; j++) {
      let x = s * (8.2 + rand() ** 1.48 * 19),
        z = rand() * 13 + 3,
        h = rand() * 0.95 + 0.42
      cluster.push([x, z, h])
    }
    vegetation(p, scrub, cluster, 2, 0.42)
    for (let i = 0; i < 58; i++) {
      let x = s * (7.29 + rand() ** 1.6 * 11),
        z = 6 + rand() * 10,
        r = rand() ** 1.6 * 0.25 + 0.051
      b(
        p,
        x,
        0.045,
        z,
        r * 1.6,
        r * 0.75,
        r * 1.06,
        rand() > 0.7 ? '#68385f' : '#311636',
        0.43,
        rand() * 0.5,
        rand() * 4,
        rand() * 0.48,
      )
    }
    for (let j = 0; j < 11; j++) {
      let x = s * (6.6 - rand() * 0.5),
        z = 7 + rand() * 8
      b(
        p,
        x,
        0.026,
        z,
        0.128,
        0.009,
        0.09,
        j % 3 ? '#955d7b' : honey,
        0.4,
        rand() * 0.146,
        rand() * PI,
        0.089,
      )
    }
  }
  // Two roadside refuse drums
  for (let i = 0; i < 2; i++) {
    let x = -6.31,
      z = 6.78 + i * 0.79
    c(p, x, 0.386, z, 0.296, 0.76, ochre)
    for (let y of [0.061, 0.386, 0.728]) c(p, x, y, z, 0.312, 0.03, night)
    c(p, x, 0.79, z, 0.308, 0.134, navy, 0, 0, 0.897)
    c(p, x, 0.86, z, 0.22, 0.016, ink)
    b(p, x + 0.288, 0.526, z, 0.03, 0.122, 0.186, cream, 0.6)
    shade(p, x, z, 1.12, 1.08, 0.82)
  }
}
function highway(p) {
  const drivers = []
  for (let i = 0; i < 5; i++) {
    const dir = i % 2 ? -1 : 1
    let g = group(p, 0, 0, dir < 0 ? 24 : 20, dir * H)
    b(g, 0, 0.55, 0, 1.6, 0.63, 4.72, night)
    b(g, 0, 1.06, 0, 1.5, 0.524, 2.71, navy)
    b(g, 0, 1.05, 0, 1.51, 0.38, 2.74, ink)
    if (i === 1) b(g, 0, 1.416, -1.85, 2.3, 2.36, 5.97, navy)
    for (let s of [-1, 1])
      for (let q of [-1, 1]) {
        const tint = q > 0 ? '#ffe4a8' : '#ff183e'
        b(g, 0.699 * s, 0.56, q * 2.32, 0.227, 0.22, 0.285, tint, -1)
        c(g, 0.638 * s, 0.315, q * 1.48, 0.319, 0.279, night, 0, H)
        if (s * dir > 0) glow(g, 0.832 * s, 0.56, q * 2.387, 3.6, 1.12, tint, 0.69)
      }
    bake(g)
    drivers.push((t) => {
      g.position.x = dir * (((t * (12 + i * 0.932) + i * 23) % 183) - 91.5)
      g.visible = Math.abs(g.position.x) < 53
    })
  }
  return (t) => drivers.forEach((move) => move(t))
}
export function exterior(scene, stop) {
  const p = group(scene),
    sky = group(p)
  sunset(sky)
  sky.scale.setScalar(0.447)
  plane(p, 0, 0, 14, 25.6, 16, imageMap('forecourt'), 0, -H)
  b(p, 0, -0.135, 12, 111, 0.245, 75, '#21122e', 0)
  b(p, 0, -0.054, 22, 110, 0.109, 8.2, night, 0)
  for (let j = -8; j < 9; j++) b(p, j * 6, 0.012, 22, 3.16, 0.025, 0.138, '#f59964', -0.7)
  for (let z of [18.23, 25.76]) b(p, 0, 0.012, z, 115, 0.02, 0.114, '#cc9e88', -0.5)
  for (let j = -18; j <= 18; j++) {
    const x = j * 2.55
    b(p, x, 0.352, 27, 0.11, 0.728, 0.07, ink)
    b(p, x, 0.582, 26.93, 2.55, 0.187, 0.115, navy)
    if (j % 2 === 0) b(p, x, 0.59, 26.84, 0.129, 0.102, 0.05, rose, -0.73)
  }
  for (let s of [-1, 1]) {
    stop(s * 7.12, 10.74, 0.27, 9.79)
    for (let i = 0; i < 11; i++)
      b(p, s * 7.11, 0.09, 6.42 + i * 0.89, 0.217, 0.189, 0.888, i % 2 ? cream : rose)
    pole(p, s * 11.8, 15.29)
    pole(p, s * 35.4, 15.29)
    lamp(p, s * 7.41, 14.12, -s)
    for (let j = 0; j < 4; j++) lamp(p, s * (17.65 + j * 22), 26, -s)
  }
  // Hand-cut bezier cable catenaries and roadside signs.
  for (let j = 0; j < 3; j++)
    for (let i = -2; i <= 2; i++) {
      const a = 23.6 * i - 11.8,
        y = j === 2 ? 6.95 : 8,
        z = 15.26 + j * 0.09
      const points = []
      for (let k = 0; k <= 15; k++)
        points.push(new T.Vector3(a + (23.6 * k) / 15, y - (j === 1 ? 1.9 : 1.46) * sin((k * PI) / 15), z))
      b(p, 0, 0, 0, 1, 1, 1, night, 0).geometry = new T.TubeGeometry(
        new T.CatmullRomCurve3(points),
        16,
        0.026,
        4,
      )
    }
  const sign = group(p, -5.76, 3, 16.72, PI)
  for (let s of [-1, 1]) b(sign, 1.69 * s, -1.84, 0, 0.117, 2.39, 0.117, ink)
  b(sign, 0, 0, 0, 4.65, 1.66, 0.165, night)
  const signMap = paint(1024, 344, (t, w, h) => {
    t.fillStyle = '#244178'
    t.fillRect(0, 0, w, h)
    t.strokeStyle = '#add1c5'
    t.lineWidth = 8
    t.strokeRect(10, 10, w - 20, h - 20)
    t.fillStyle = '#e2ecd7'
    t.textAlign = 'center'
    t.font = 'bold 116px Cairo, sans-serif'
    t.fillText('الرياض', 443, 149)
    t.fillText('٨٠', 810, 155)
    t.font = 'bold 83px sans-serif'
    t.fillText('R I Y A D H', 443, 266)
    t.fillText('80', 810, 272)
    t.lineWidth = 26
    t.beginPath()
    t.moveTo(73, 168)
    t.lineTo(181, 168)
    t.moveTo(144, 103)
    t.lineTo(73, 168)
    t.lineTo(144, 230)
    t.stroke()
  })
  plane(sign, 0, 0, 0.09, 4.57, 1.574, signMap)
  const palm = palmCard()
  vegetation(
    p,
    palm,
    [
      [-10.2, 3, 10],
      [9, 1, 12],
      [14, 5, 9],
      [-10, 14, 6.8],
      [-13, 16, 9],
      [10.1, 16, 5.1],
      [14.9, 14, 7.2],
      [24, 19, 10],
      [-18, 36, 6],
      [6, 38, 5],
      [26, 36, 6],
      [-15, 29, 5],
    ],
    0.66,
    0.35,
  )
  shoulder(p)
  facade(p)
  sedan(p)
  stop(-6.31, 7.16, 0.65, 1.44)
  for (let x of [-6.24, -1.82, 2.925, 6.41]) stop(x, 7.31, 0.22, 0.22)
  stop(0, 15.63, 14.29, 0.29)
  stop(5.15, 10.28, 2.14, 4.71)
  bake(p)
  return highway(scene)
}
