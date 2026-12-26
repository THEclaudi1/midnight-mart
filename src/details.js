import * as T from 'three'
import { group, box as b, cyl as c, bake, paint, ink, red, navy, steel, cream, gold, cyan } from './ink'
const PI = Math.PI,
  H = PI / 2

// Shared printed matter. Notices, decals, wall damage and maintenance records
// have their own ink colors but live in a single 1024×1024 atlas.
export function paperAtlas() {
  return paint(1024, 1024, (ctx) => {
    let seed = 1843
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    const cell = (i, fn) => {
      ctx.save()
      ctx.translate((i % 4) * 256, Math.floor(i / 4) * 256)
      ctx.beginPath()
      ctx.rect(0, 0, 256, 256)
      ctx.clip()
      fn()
      ctx.restore()
    }
    const rect = (x, y, w, h, col) => {
      ctx.fillStyle = col
      ctx.fillRect(x, y, w, h)
    }
    const txt = (words, x, y, size, col, width = 212) => {
      ctx.font = '800 ' + size + 'px Cairo,sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.direction = /[\u0600-\u06ff]/.test(words) ? 'rtl' : 'ltr'
      ctx.fillStyle = col
      ctx.fillText(words, x, y, width)
    }
    const poly = (path, color) => {
      ctx.fillStyle = color
      ctx.fill(new Path2D(path))
    }
    const disc = (x, y, w, color) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, w, 0, 7)
      ctx.fill()
    }
    const sheet = (title, tone, paper = cream) => {
      rect(0, 0, 256, 256, paper)
      for (let j = 0; j < 430; j++)
        rect(random() * 256, random() * 256, 1 + random() * 9, 1 + random() * 3, '#3a174717')
      rect(0, 0, 256, 58, tone)
      txt(title, 128, 28, 34, cream)
    }
    const rows = (labels) => {
      for (let j = 0; j < labels.length; j++) {
        const y = 81 + j * 42
        txt(labels[j], 146, y, 24, ink, 153)
        rect(27, y - 8, 17, 17, navy)
        rect(30, y - 5, 11, 11, cream)
        rect(17, y + 20, 222, 2, navy)
        if (j < 2) {
          ctx.save()
          ctx.translate(32, y)
          poly('M-9 -5 L4 2 L24 -14 L4 9Z', '#bd234b')
          ctx.restore()
        }
      }
    }
    const violet = '#49325d',
      teal = '#116471',
      pink = '#ba2c48'
    cell(0, () => {
      sheet('جدول التنظيف', teal)
      rows(['الأرضية', 'الثلاجات', 'دورة المياه', 'المستودع'])
    })
    cell(1, () => {
      sheet('الوردية الليلية', pink)
      txt('00:00 — 06:00', 128, 95, 29, ink)
      txt('تأكد من إغلاق', 128, 144, 30, ink)
      txt('باب المستودع', 128, 183, 31, ink)
      rect(25, 211, 205, 5, pink)
      txt('MIDNIGHT  /  07', 128, 232, 18, violet)
    })
    cell(2, () => {
      rect(0, 0, 256, 256, ink)
      rect(9, 9, 238, 238, gold)
      poly('M128 21 L227 169 L29 169Z', ink)
      poly('M128 42 L206 158 L50 158Z', gold)
      poly('M134 66 L94 121 L124 116 L119 148 L159 92 L131 99Z', ink)
      txt('خطر كهربائي', 128, 203, 34, ink)
    })
    cell(3, () => {
      rect(0, 0, 256, 256, cream)
      rect(9, 9, 238, 238, pink)
      rect(89, 93, 65, 93, cream)
      disc(121, 93, 32, cream)
      rect(113, 47, 17, 36, cream)
      rect(103, 35, 44, 15, cream)
      rect(151, 50, 28, 10, cream)
      rect(172, 51, 9, 68, cream)
      poly('M165 151 L190 151 L182 103 L172 103Z', cream)
      txt('طفاية حريق', 128, 213, 25, cream)
    })
    cell(4, () => {
      sheet('صيانة دورية', teal, '#baddd2')
      rows(['الإنارة', 'العدادات', 'التهوية', 'التمديدات'])
    })
    cell(5, () => {
      rect(0, 0, 256, 256, gold)
      for (let i = -2; i < 7; i++) {
        ctx.save()
        ctx.translate(i * 48, 0)
        poly('M0 0 L25 0 L-17 256 L-42 256Z', ink)
        ctx.restore()
      }
      rect(0, 0, 256, 15, ink)
      rect(0, 238, 256, 18, ink)
    })
    cell(6, () => {
      sheet('الوارد اليومي', violet)
      txt('استلام البضاعة', 128, 94, 32, ink)
      txt('قبل  ٦  صباحًا', 128, 149, 39, pink)
      rect(0, 182, 256, 59, teal)
      txt('RECEIVING', 128, 210, 29, cream)
    })
    cell(7, () => {
      sheet('مسارات التوصيل', teal, '#f0d0a3')
      for (let i = 0; i < 23; i++) {
        ctx.save()
        ctx.translate(random() * 256, 60 + random() * 186)
        ctx.rotate(random() * 0.8 - 0.4)
        rect(-82, 0, 151, 3, '#987484')
        rect(-42, -18, 3, 78, '#987484')
        ctx.restore()
      }
      poly('M-4 177 L68 165 L133 180 L179 85 L278 113 L278 123 L184 99 L139 193 L66 175 L-4 186Z', pink)
      disc(136, 186, 15, ink)
      disc(136, 186, 9, gold)
      txt('محطة', 83, 134, 24, ink, 72)
      txt('07', 166, 211, 33, ink)
    })
    cell(8, () => {
      rect(0, 0, 256, 256, cream)
      rect(7, 7, 242, 242, teal)
      txt('للموظفين فقط', 130, 79, 46, cream)
      txt('STAFF ONLY', 128, 175, 38, cream)
    })
    cell(9, () => {
      sheet('مراقبة أمنية', pink)
      poly('M48 89 L180 109 L151 158 L41 138Z', ink)
      poly('M163 161 L185 113 L208 119 L188 167Z', ink)
      rect(83, 140, 16, 31, ink)
      rect(44, 158, 55, 13, ink)
      txt('CCTV', 128, 211, 33, ink)
    })
    cell(10, () => {
      sheet('التقويم', pink)
      for (let i = 0; i < 31; i++) txt(String(i + 1), 29 + (i % 7) * 33, 82 + Math.floor(i / 7) * 35, 22, ink)
      ctx.lineWidth = 5
      ctx.strokeStyle = pink
      ctx.beginPath()
      ctx.ellipse(62, 151, 21, 17, -0.47, 0, 7)
      ctx.stroke()
    })
    cell(11, () => {
      rect(0, 0, 256, 256, teal)
      txt('دورة المياه', 128, 51, 37, cream)
      rect(33, 93, 190, 6, cream)
      txt('حافظ على', 128, 136, 37, cream)
      txt('نظافة المكان', 128, 194, 39, cream)
    })
    cell(12, () => {
      rect(0, 0, 256, 256, '#60406a')
      poly('M0 0 L196 0 L48 256 L0 256Z', '#95bbc7')
      poly(
        'M118 0 L155 0 L0 208 L0 175Z M179 0 L187 0 L28 255 L10 255Z M177 256 L256 55 L256 109 L209 256Z',
        '#dad3bc',
      )
      poly('M230 0 L207 54 L217 71 L166 153 L209 72 L158 48 L209 66 L200 59 L222 0Z', navy)
      for (let i = 0; i < 58; i++)
        disc(random() * 256, 239 - random() * random() * 73, random() * 3, '#493359b2')
    })
    cell(13, () => {
      for (let i = 0; i < 260; i++) {
        const x = 128 + (random() + random() - 1) * 117,
          y = 125 + (random() + random() - 1) * 87
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(0.18)
        rect(0, 0, random() * 31, random() * 7, random() < 0.17 ? '#d4968b' : '#472347')
        ctx.restore()
      }
    })
    cell(14, () => {
      rect(0, 0, 256, 256, cream)
      txt('مفقودات', 128, 40, 35, navy)
      rect(16, 70, 224, 3, navy)
      poly('M40 147 L47 133 L79 128 L99 103 L166 103 L193 127 L211 136 L213 161 L39 161Z', navy)
      poly('M89 127 L105 109 L124 109 L124 127Z M132 109 L159 109 L186 127 L132 127Z', cream)
      for (let i of [74, 178]) {
        disc(i, 159, 18, ink)
        disc(i, 159, 8, steel)
      }
      txt('مفاتيح سيارة', 128, 208, 29, navy)
    })
    cell(15, () => {
      rect(0, 0, 256, 256, '#eab975')
      txt('للتذكير', 128, 48, 35, pink)
      txt('آخر واحد', 128, 105, 35, ink)
      txt('يطفي النور', 128, 167, 34, ink)
      poly('M41 216 L203 191 L219 201Z', pink)
    })
  })
}

export function details(scene, sheet) {
  const root = group(scene),
    positions = [],
    uv = [],
    indices = []
  let p
  function decal(parent, x, y, z, w, h, i, yaw = 0, tilt = 0, roll = 0) {
    parent.updateWorldMatrix(true, false)
    const m = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(tilt, yaw, roll, 'YXZ'))
      .setPosition(x, y, z)
      .premultiply(parent.matrixWorld)
    const n = positions.length / 3
    for (let [a, d] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const v = new T.Vector3((a - 0.5) * w, (d - 0.5) * h, 0).applyMatrix4(m)
      positions.push(v.x, v.y, v.z)
      uv.push(((i % 4) + 0.018 + a * 0.964) * 0.25, (3 - Math.floor(i / 4) + 0.018 + d * 0.964) * 0.25)
    }
    indices.push(n, n + 1, n + 2, n + 2, n + 3, n)
  }
  function note(parent, x, y, z, i, w = 0.34, h = 0.455, angle = 0) {
    const g = group(parent, x, y, z)
    g.rotation.z = angle
    b(g, -0.009, -0.01, 0, w + 0.018, h + 0.018, 0.012, navy)
    decal(g, 0, 0, 0.01, w, h, i)
    b(g, 0, h * 0.483, 0.015, w * 0.25, 0.031, 0.008, '#cf9b78', 0, 0, 0, 0.08)
  }
  function extinguisher(x) {
    const g = group(p, x, 0.68, -5.725)
    b(g, 0, 0.191, -0.122, 0.176, 0.574, 0.044, ink)
    b(g, 0, 0.324, -0.054, 0.184, 0.065, 0.12, navy)
    c(g, 0, 0.097, 0, 0.102, 0.461, red)
    c(g, 0, 0.343, 0, 0.1, 0.035, red, 0, 0, 0.755)
    c(g, 0, 0.362, 0, 0.077, 0.017, red, 0, 0, 0.748)
    c(g, 0, 0.393, 0, 0.036, 0.058, steel)
    c(g, 0, -0.124, 0, 0.106, 0.049, ink)
    c(g, 0, 0.236, 0, 0.104, 0.028, gold)
    b(g, -0.042, 0.433, 0, 0.148, 0.031, 0.05, ink)
    b(g, -0.031, 0.475, 0, 0.165, 0.023, 0.037, navy, 1, 0, 0, -0.24)
    c(g, 0.012, 0.399, 0.047, 0.039, 0.034, ink, H)
    c(g, 0.012, 0.399, 0.07, 0.026, 0.026, cream, H)
    b(g, 0.096, 0.404, 0, 0.163, 0.025, 0.031, ink, 1, 0, 0, -0.13)
    c(g, 0.164, 0.25, 0, 0.019, 0.304, ink)
    c(g, 0.164, 0.066, 0, 0.041, 0.136, navy, 0, 0, 0.58)
    b(g, 0, 0.102, 0.1, 0.113, 0.163, 0.011, cream)
    b(g, 0, 0.155, 0.11, 0.081, 0.021, 0.005, red, 0.4)
    for (let i = 0; i < 5; i++) b(g, 0, 0.04 + 0.018 * i, 0.109, 0.082, 0.008, 0.006, ink, 0)
    decal(g, 0, 0.784, -0.177, 0.253, 0.304, 3)
  }
  function conduit(g, x, y, z, h) {
    c(g, x, y, z, 0.019, h, navy)
    c(g, x + 0.009, y, z + 0.01, 0.011, h, steel)
    for (let s of [-1, 1]) b(g, x, y + s * h * 0.286, z, 0.072, 0.051, 0.063, steel)
  }
  function vent(g, x, y, z) {
    b(g, x, y, z, 0.65, 0.347, 0.073, steel)
    b(g, x, y, z + 0.036, 0.579, 0.295, 0.019, ink)
    for (let i = -3; i <= 3; i++) b(g, x, y + i * 0.037, z + 0.052, 0.565, 0.015, 0.026, navy, 0.5, 0.38)
  }
  // Shop-side partitions and door returns.
  p = group(root)
  extinguisher(-3.08)
  extinguisher(3.16)
  for (let x of [-5.25, -1.75, 1.75, 5.25]) {
    for (let s of [-1, 1]) {
      b(p, x + s * 1.225, 0.058, -5.852, 1.036, 0.116, 0.051, ink)
      if (s < 0 || x < 0)
        decal(
          p,
          x + s * (x < 0 ? 1.23 : 1.35),
          x < 0 ? 0.216 : 0.387,
          -5.872,
          s < 0 ? 0.602 : 0.324,
          s < 0 ? 0.143 : 0.203,
          13,
          0,
          0,
          s * 0.13,
        )
      b(p, x + s * 0.74, 1.273, -5.886, 0.034, 2.536, 0.034, navy)
    }
    b(p, x, 2.582, -5.843, 1.512, 0.03, 0.061, steel)
    b(p, x, 2.411, -5.846, 1.438, 0.022, 0.045, ink)
  }
  for (let x of [-3.5, 0, 3.5]) {
    conduit(p, x, 1.703, -5.798, 3.341)
    b(p, x, 1.155, -5.791, 0.15, 0.182, 0.093, '#866887')
    b(p, x, 1.159, -5.739, 0.074, 0.119, 0.026, navy)
  }
  note(p, -6.404, 1.732, -5.879, 9, 0.426, 0.54, -0.027)
  note(p, -4.069, 1.394, -5.872, 1, 0.402, 0.475, 0.015)
  note(p, -0.587, 1.689, -5.875, 8, 0.763, 0.325)
  note(p, -0.699, 1.266, -5.869, 6, 0.272, 0.384, -0.053)
  note(p, -0.423, 1.23, -5.844, 14, 0.202, 0.317, 0.043)
  note(p, 0.492, 1.677, -5.863, 2, 0.391, 0.49)
  note(p, 4.148, 1.599, -5.871, 0, 0.349, 0.507, -0.048)
  for (let x of [-5.25, -1.75, 1.75, 5.25]) {
    b(p, x, 0.018, -5.934, 1.272, 0.034, 0.287, steel)
    for (let i = -1; i <= 1; i++) b(p, x, 0.039, -5.948 + i * 0.063, 1.255, 0.011, 0.023, ink, 0)
  }
  for (let x of [-1.75, 1.75]) decal(p, x, 0.011, -5.715, 1.279, 0.139, 5, 0, -H)
  bake(p)

  // Security office. The old rota, map and dropped keys are left where the last shift put them.
  p = group(root)
  b(p, -5.226, 2.471, -9.839, 2.483, 1.158, 0.085, navy)
  b(p, -5.226, 2.471, -9.78, 2.407, 1.085, 0.055, '#ac654a')
  for (let [x, y, w, h, i, a] of [
    [-6.075, 2.63, 0.452, 0.614, 1, 0.058],
    [-5.579, 2.363, 0.428, 0.588, 10, -0.044],
    [-4.937, 2.55, 0.749, 0.621, 7, -0.061],
    [-4.344, 2.291, 0.268, 0.354, 14, 0.118],
    [-6.09, 2.144, 0.324, 0.246, 15, -0.09],
  ]) {
    note(p, x, y, -9.739, i, w, h, a)
  }
  const keys = group(p, -4.237, 2.735, -9.7)
  for (let x of [-0.1, 0, 0.1]) {
    c(keys, x, 0, 0, 0.019, 0.046, ink, H)
    if (x > -0.1) {
      c(keys, x, -0.047, 0.018, 0.033, 0.014, gold, H)
      b(keys, x, -0.105, 0.018, 0.019, 0.081, 0.016, steel)
      b(keys, x + 0.012, -0.137, 0.018, 0.037, 0.018, 0.016, gold)
    }
  }
  for (let i = -4; i <= 4; i++) b(p, -5.252 + i * 0.29, 0.425, -8.968, 0.263, 0.585, 0.028, navy)
  b(p, -5.256, 0.084, -8.952, 2.826, 0.102, 0.079, ink)
  for (let s of [-1, 1]) {
    const x = -5.25 + 1.03 * s
    b(p, x, 0.497, -8.943, 0.671, 0.519, 0.032, '#594066')
    for (let y of [0.381, 0.624]) {
      b(p, x, y, -8.922, 0.627, 0.19, 0.025, navy)
      b(p, x, y, -8.896, 0.241, 0.048, 0.068, steel)
    }
  }
  for (let i = 0; i < 4; i++) {
    const file = group(p, -6.427 + i * 0.103, 0.877, -9.496)
    const height = i === 3 ? 0.353 : 0.422
    b(file, 0, height / 2, 0, 0.094, height, 0.345, [red, navy, '#127487', steel][i])
    b(file, 0, 0.218, 0.176, 0.057, 0.207, 0.015, cream)
    for (let j = 0; j < 5; j++) b(file, 0, 0.16 + j * 0.025, 0.186, 0.04, 0.007, 0.011, navy, 0)
    c(file, 0, 0.074, 0.181, 0.018, 0.009, ink, H)
  }
  const mug = group(p, -6.103, 0.868, -9.11)
  c(mug, 0, 0.082, 0, 0.076, 0.16, '#755878')
  c(mug, 0, 0.161, 0, 0.079, 0.014, cream)
  c(mug, 0, 0.169, 0, 0.071, 0.008, ink)
  for (let i = 0; i < 3; i++)
    c(mug, i * 0.025 - 0.025, 0.19, 0, 0.008, 0.237, [gold, red, steel][i], 0, (1 - i) * 0.24)
  b(p, -4.155, 0.883, -9.286, 0.462, 0.033, 0.597, red, 0.61, 0, 0.12)
  decal(p, -4.164, 0.912, -9.291, 0.423, 0.535, 4, 0.12, -H)
  const pen = group(p, -4.111, 0.929, -9.238, -0.39)
  c(pen, 0, 0, 0, 0.013, 0.2, navy, 0, H)
  c(pen, 0.088, 0, 0, 0.014, 0.013, gold, 0, H)
  c(pen, -0.112, 0, 0, 0.012, 0.025, steel, 0, H, 0.16)
  for (let i = 0; i < 4; i++)
    b(p, -5.772 + i * 0.039, 0.954, -9.239, 0.022, 0.012, 0.011, i === 0 ? red : cyan, -0.5)
  b(p, -5.738, 0.923, -9.247, 0.161, 0.038, 0.026, steel)
  b(p, -5.646, 0.922, -9.229, 0.085, 0.048, 0.017, gold)
  b(p, -5.254, 1.757, -9.487, 0.435, 0.053, 0.21, navy)
  let wall = group(p, -3.581, 0, -8, -H)
  vent(wall, 0.398, 2.726, 0)
  conduit(wall, 0.945, 1.792, 0.023, 3.51)
  note(wall, -0.662, 1.779, 0.026, 8, 0.74, 0.352)
  b(wall, 0.135, 0.066, 0.018, 3.534, 0.118, 0.037, ink)
  bake(p)

  // Stockroom and delivery markings.
  p = group(root)
  b(p, -1.75, 2.891, -9.813, 2.914, 0.603, 0.101, navy)
  for (let side of [-1, 1]) decal(p, -1.75 + side * 0.913, 2.89, -9.752, 0.907, 0.451, 5)
  decal(p, -1.75, 2.89, -9.751, 0.714, 0.518, 6)
  for (let x of [-2.91, -0.59]) {
    for (let j = 0; j < 4; j++) {
      b(p, x, 0.258 + j * 0.608, -6.985, 1.026, 0.086, 0.058, '#65395a')
      b(p, x, 0.267 + j * 0.608, -6.952, 0.966, 0.019, 0.011, gold)
      b(p, x, 0.183 + j * 0.608, -6.974, 1.06, 0.075, 0.121, navy)
      for (let side of [-1, 1]) {
        let a = group(p, x + side * 0.469, 0.266 + j * 0.608, -6.923)
        b(a, 0.001, 0, 0, 0.044, 0.062, 0.019, cream)
      }
    }
    for (let side of [-1, 1]) {
      b(p, x + side * 0.435, 1.254, -7.313, 0.051, 2.495, 0.631, navy)
      b(p, x + side * 0.435, 1.254, -6.988, 0.021, 2.476, 0.022, steel)
      const g = group(p, x + side * 0.484, 0, -8.56, side * H)
      for (let j = 0; j < 4; j++) {
        b(g, 0, 0.395 + 0.61 * j, 0.001, 1.979, 0.418, 0.052, j % 2 ? '#86534d' : '#b97143')
        for (let a of [-0.65, 0, 0.65]) {
          b(g, a, 0.534 + 0.61 * j, 0.031, 0.071, 0.147, 0.012, '#e6ac67')
          b(g, a - 0.138, 0.312 + 0.61 * j, 0.03, 0.189, 0.081, 0.012, cream)
          b(g, a + 0.314, 0.394 + 0.61 * j, 0.029, 0.024, 0.409, 0.013, navy)
        }
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    c(p, -1.978 + i * 0.104, 1.244, -9.223, 0.046, 0.101, cream)
    c(p, -1.978 + i * 0.104, 1.301, -9.223, 0.019, 0.014, ink)
  }
  for (let i of [-1, 1]) {
    b(p, -1.75 + i * 0.535, 0.019, -9.3, 0.064, 0.036, 0.871, '#783f51')
    decal(p, -1.75 + i * 0.508, 0.007, -7.766, 0.059, 1.79, 5, 0, -H)
  }
  note(p, -1.728, 1.869, -9.856, 14, 0.523, 0.667, 0.039)
  bake(p)

  // Utility room. Two rising conduit bundles and identification labels.
  p = group(root)
  b(p, 1.75, 0.164, -9.815, 3.39, 0.321, 0.121, navy)
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 0.75
    b(p, x, 2.254, -9.579, 0.703, 0.304, 0.081, ink)
    b(p, x, 2.254, -9.537, 0.618, 0.22, 0.019, i === 1 ? gold : steel)
    for (let j = 0; j <= i; j++) b(p, x - i * 0.073 + j * 0.146, 2.253, -9.522, 0.086, 0.173, 0.024, ink)
    for (let j = -1; j <= 1; j++) conduit(p, x + j * 0.181, 0.541, -9.744, 0.884)
    b(p, x, 0.857, -9.653, 0.663, 0.049, 0.075, ink)
    for (let k = -1; k <= 1; k++) c(p, x + k * 0.147, 0.873, -9.546, 0.021, 0.033, k === 0 ? red : cyan, H)
  }
  for (let s of [-1, 1]) {
    const x = 1.75 + s * 1.365
    c(p, x, 1.798, -9.762, 0.082, 3.546, s === 1 ? '#803052' : navy)
    for (let y of [0.228, 1.719, 2.953]) c(p, x, y, -9.764, 0.092, 0.124, steel)
    b(p, x, 2.405, -9.683, 0.294, 0.439, 0.156, navy)
    decal(p, x, 2.405, -9.598, 0.235, 0.321, 2)
    wall = group(p, 1.75 + s * 1.671, 0, -8, -s * H)
    b(wall, 0.012, 0.644, 0.017, 3.752, 1.226, 0.034, navy)
    b(wall, 0.012, 1.26, 0.044, 3.752, 0.039, 0.032, red)
    for (let j of [0, 1])
      b(wall, 0.034, 2.819 + j * 0.136, 0.047, 3.711, 0.076, 0.071, j === 0 ? navy : steel)
    vent(wall, 0.304, 2.303, 0.021)
    note(wall, 0.305, 1.789, 0.024, s < 0 ? 2 : 4, 0.428, 0.522)
    decal(wall, 0.712, 0.469, 0.042, 1.98, 0.576, 13)
  }
  decal(p, 1.75, 0.013, -9.252, 2.592, 0.143, 5, 0, -H)
  bake(p)

  // Washroom glazed wainscot, drain, cistern, soap and cracked foil over the mirror.
  p = group(root)
  function tile(g, width) {
    b(g, 0, 0.674, 0.023, width, 1.343, 0.024, '#5897a7')
    b(g, 0, 1.351, 0.042, width, 0.072, 0.048, navy)
    b(g, 0, 1.408, 0.026, width, 0.046, 0.039, '#62cace')
    b(g, 0, 0.062, 0.043, width, 0.113, 0.046, navy)
    for (let y = 0.286; y < 1.34; y += 0.266) b(g, 0, y, 0.038, width, 0.009, 0.005, '#3c4667', 0)
    for (let x = -width / 2; x <= width / 2; x += 0.267)
      b(g, x, 0.673, 0.038, 0.009, 1.262, 0.004, '#3c4667', 0)
    decal(g, 0, 0.218, 0.05, width * 0.771, 0.263, 13)
  }
  tile(group(p, 5.25, 0, -9.889), 3.32)
  for (let s of [-1, 1]) tile(group(p, 5.25 + 1.665 * s, 0, -8, -H * s), 3.754)
  b(p, 5.229, 0.009, -8.856, 0.316, 0.018, 0.316, navy)
  for (let i = -3; i <= 3; i++) b(p, 5.229 + i * 0.041, 0.023, -8.856, 0.027, 0.008, 0.304, steel, 0)
  decal(p, 4.42, 1.66, -9.729, 0.876, 0.832, 12)
  c(p, 4.42, 0.955, -9.47, 0.208, 0.031, steel)
  c(p, 4.42, 0.974, -9.47, 0.187, 0.016, '#d7b4b9')
  c(p, 4.42, 0.986, -9.47, 0.043, 0.008, navy)
  c(p, 4.42, 1.103, -9.73, 0.033, 0.241, steel)
  c(p, 4.42, 1.224, -9.637, 0.029, 0.205, steel, H)
  c(p, 4.42, 1.189, -9.533, 0.028, 0.081, navy)
  c(p, 4.42, 1.261, -9.735, 0.057, 0.041, cream)
  for (let i of [-1, 1]) c(p, 4.42 + i * 0.13, 0.982, -9.736, 0.042, 0.063, i < 0 ? cyan : red)
  b(p, 5.224, 1.396, -9.729, 0.249, 0.327, 0.169, cream)
  b(p, 5.224, 1.402, -9.635, 0.113, 0.181, 0.021, '#611f4f')
  c(p, 5.224, 1.214, -9.664, 0.026, 0.085, steel)
  b(p, 6, 1.173, -9.649, 0.678, 0.064, 0.429, cream)
  b(p, 5.773, 1.117, -9.449, 0.158, 0.058, 0.057, steel)
  c(p, 6, 0.538, -9.12, 0.232, 0.018, navy)
  c(p, 6, 0.548, -9.12, 0.183, 0.014, '#65adb9')
  b(p, 6.771, 0.783, -9.49, 0.263, 0.049, 0.043, steel)
  c(p, 6.693, 0.783, -9.316, 0.057, 0.384, steel, H)
  c(p, 6.693, 0.783, -9.316, 0.106, 0.243, cream, H)
  b(p, 6.747, 0.666, -9.316, 0.019, 0.276, 0.218, cream)
  vent(p, 6, 2.699, -9.803)
  note(p, 6, 1.839, -9.815, 11, 0.582, 0.647, -0.027)
  wall = group(p, 6.889, 0, -7.552, -H)
  note(wall, 0.23, 1.844, 0.024, 0, 0.397, 0.501, 0.031)
  b(wall, -0.529, 1.866, 0.061, 0.187, 0.212, 0.12, steel)
  b(wall, -0.529, 1.872, 0.129, 0.11, 0.162, 0.054, navy)
  bake(p)

  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const texture = sheet || paperAtlas()
  texture.anisotropy = 2
  root.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map: texture, alphaTest: 0.52 })))
  // Sharp occlusion at the feet of fixed objects. Feather only the outer ring.
  const vertices = [],
    weights = [],
    faces = []
  function shadow(x, z, w, d, y = 0.006, round = false) {
    const n = vertices.length / 3
    const points = round
      ? Array.from({ length: 16 }, (_, i) => [Math.sin((i * PI) / 8), Math.cos((i * PI) / 8)])
      : [
          [-1, 1],
          [1, 1],
          [1, -1],
          [-1, -1],
        ]
    const stride = points.length
    for (let [distance, alpha] of [
      [0, 0.62],
      [0.049, 0.54],
      [0.211, 0],
    ]) {
      for (let [dx, dz] of points) {
        vertices.push(x + dx * (w * 0.5 + distance), y, z + dz * (d * 0.5 + distance))
        weights.push(1, 1, 1, alpha)
      }
    }
    for (let j = 1; j < stride - 1; j++) faces.push(n, n + j, n + j + 1)
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < stride; i++) {
        const a = n + stride * row + i,
          b = n + stride * row + ((i + 1) % stride)
        faces.push(a, a + stride, b, b, a + stride, b + stride)
      }
  }
  shadow(-5.23, -9.314, 2.91, 0.95)
  shadow(-1.72, -9.276, 0.999, 0.861)
  shadow(-2.91, -8.444, 1.081, 2.762)
  shadow(-0.59, -8.444, 1.081, 2.762)
  shadow(1.749, -9.738, 3.068, 0.397)
  shadow(6.02, -9.164, 0.521, 0.636, 0.006, true)
  shadow(4.459, -9.58, 0.367, 0.372, 0.006, true)
  shadow(4.093, -7.563, 0.452, 0.438, 0.006, true)
  const shade = new T.BufferGeometry()
  shade.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  shade.setAttribute('color', new T.Float32BufferAttribute(weights, 4))
  shade.setIndex(faces)
  root.add(
    new T.Mesh(
      shade,
      new T.MeshBasicMaterial({ vertexColors: true, color: '#1a102a', depthWrite: false, transparent: true }),
    ),
  )
  return root
}
