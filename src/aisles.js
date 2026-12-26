import * as T from 'three'

const ink = '#120d27',
  ivory = '#fff1c7',
  gold = '#ffca43',
  sky = '#9ff9ff'
const spots = {
  chips: [-2.5, 1.1, -0.45],
  dates: [-2.5, 1.1, -2.45],
  bread: [0.5, 1.1, -0.45],
  soap: [1.5, 1.1, -2.45],
  water: [5.5, 1.15, -4.6],
  cola: [5.5, 1.15, -2.6],
  milk: [5.5, 1.15, -0.6],
  juice: [5.5, 1.15, 1.4],
}

// Each label is inked in its own 256-square printing plate, shared by shelf and checkout.
const catalog = [
  // stock code, shape, metres, brand, flavor, base, flash, motif, price
  ['chips', 'bag', 0.192, 0.268, 0.085, 'قرمش', 'فلفل حار', '#e3293c', '#ffad28', 'pepper', 3],
  ['dates', 'box', 0.215, 0.201, 0.085, 'نخيل', 'تمر القصيم', '#60334d', '#e39342', 'palm', 9],
  ['bread', 'bag', 0.183, 0.282, 0.131, 'سنابل', 'خبز أبيض', '#ef9f4e', '#a23e53', 'bread', 2],
  ['soap', 'jug', 0.133, 0.248, 0.09, 'صفا', 'صابون اليدين', '#903e9a', '#f68cb6', 'bubbles', 7],
  ['water', 'bottle', 0.092, 0.262, 0.092, 'مزن', 'مياه شرب', '#5eacde', '#1d5188', 'mountains', 1],
  ['cola', 'can', 0.096, 0.163, 0.096, 'برق', 'كولا', '#c61839', '#f14042', 'bolt', 3],
  ['milk', 'carton', 0.12, 0.26, 0.118, 'مروج', 'حليب طازج', '#deecee', '#237bbd', 'cow', 5],
  ['juice', 'bottle', 0.108, 0.264, 0.108, 'قطاف', 'برتقال', '#ef6827', '#ffbc18', 'orange', 4],
  ['lime', 'bag', 0.184, 0.258, 0.091, 'قرمش', 'ملح وليمون', '#369758', '#afcf3c', 'orange', 3],
  ['salt', 'bag', 0.168, 0.241, 0.083, 'موج', 'ملح البحر', '#3f4eb2', '#20bee2', 'chips', 3],
  ['corn', 'bag', 0.173, 0.225, 0.078, 'قرمش', 'جبنة', '#e26d2a', '#ffca41', 'chips', 3],
  ['crunch', 'box', 0.192, 0.263, 0.084, 'فطور', 'رقائق الذرة', '#f8ba3f', '#ec4a3d', 'chips', 6],
  ['maamoul', 'box', 0.191, 0.159, 0.092, 'نخيل', 'معمول', '#92464d', '#ffbe50', 'bread', 6],
  ['coffee', 'box', 0.167, 0.212, 0.09, 'هيل', 'قهوة عربية', '#316668', '#f5c250', 'palm', 12],
  ['rice', 'bag', 0.18, 0.269, 0.11, 'الصفوة', 'أرز بسمتي', '#973449', '#ffcc72', 'palm', 8],
  ['biscuit', 'box', 0.177, 0.213, 0.109, 'لقمة', 'بسكويت', '#de6630', '#ffbc3a', 'bread', 4],
  ['toast', 'bag', 0.197, 0.275, 0.133, 'سنابل', 'توست بر', '#a55d46', '#c39358', 'bread', 3],
  ['wash', 'jug', 0.135, 0.273, 0.101, 'صفا', 'غسيل الصحون', '#0b937a', '#51d5a5', 'bubbles', 6],
  ['clean', 'box', 0.18, 0.256, 0.11, 'ناصع', 'مسحوق غسيل', '#29628b', '#bee6e4', 'bubbles', 10],
  ['tissue', 'box', 0.205, 0.156, 0.121, 'نسيم', 'مناديل ناعمة', '#7379b2', '#a7e0ea', 'mountains', 4],
  ['soda', 'can', 0.099, 0.182, 0.099, 'غيم', 'ليمون', '#099b79', '#b6dd43', 'orange', 3],
  ['fizz', 'can', 0.09, 0.152, 0.09, 'برق', 'زيرو', '#25243b', '#b9365b', 'bolt', 3],
  ['laban', 'carton', 0.122, 0.242, 0.119, 'مروج', 'لبن', '#ceeccc', '#168579', 'cow', 5],
  ['berry', 'bottle', 0.097, 0.24, 0.097, 'قطاف', 'توت', '#782668', '#d44165', 'berry', 4],
  ['ice', 'box', 0.172, 0.116, 0.127, 'ثلج', 'آيس كريم', '#3d659f', '#6cdfed', 'ice', 5],
  ['rose', 'box', 0.172, 0.116, 0.127, 'ثلج', 'فراولة', '#c43277', '#ff8b91', 'ice', 5],
  ['energy', 'can', 0.085, 0.207, 0.085, 'سهم', 'طاقة', '#462e79', '#04c5cb', 'bolt', 6],
  ['sparkling', 'bottle', 0.098, 0.254, 0.098, 'مزن', 'مياه فوارة', '#3f7194', '#6bcdbc', 'mountains', 2],
]
const stock = Object.fromEntries(
  catalog.map(([id, shape, w, h, d, , , , , , price], index) => [id, { index, shape, w, h, d, price }]),
)
const N = 8,
  CELL = 256
export function drawSheets() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = CELL * N
  const c = canvas.getContext('2d', { willReadFrequently: true })
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const stamp = (i, fn, span = 1) => {
    c.save()
    c.translate((i % N) * CELL, Math.floor(i / N) * CELL)
    c.beginPath()
    c.rect(0, 0, 256 * span, 256)
    c.clip()
    fn()
    c.restore()
  }
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const mark = (fill, stroke = ink, l = 5) => {
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.lineWidth = l
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  const path = (s, fill, stroke = ink, l = 5) => {
    const p = new Path2D(s)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (stroke) {
      c.lineWidth = l
      c.strokeStyle = stroke
      c.stroke(p)
    }
  }
  const oval = (x, y, w, h, color, rot = 0, line = 5, edge = ink) => {
    c.beginPath()
    c.ellipse(x, y, w, h, rot, 0, Math.PI * 2)
    mark(color, edge, line)
  }
  const label = (txt, x, y, size, color, stroke = null, l = 6, max = 232, angle = 0) => {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.font = '900 ' + size + 'px Cairo, sans-serif'
    c.direction = /[\u0600-\u06ff]/.test(txt) ? 'rtl' : 'ltr'
    if (stroke) {
      c.lineWidth = l
      c.strokeStyle = stroke
      c.strokeText(txt, 0, 0, max)
    }
    c.fillStyle = color
    c.fillText(txt, 0, 0, max)
    c.restore()
  }
  const noise = (color) => {
    for (let y = 0; y < 256; y += 9)
      for (let x = 0; x < 256; x += 9) oval(x + (y % 2) * 4, y, 2, 2, color, 0, 1, null)
  }
  const motif = (key, a, b) => {
    if (key === 'pepper') {
      path(
        'M52 193 Q30 162 75 132 L79 157 L124 109 L113 155 L190 126 L162 176 L231 170 L185 204 Z',
        gold,
        ink,
        4,
      )
      path('M59 143 Q92 113 118 150 Q134 188 206 160 Q137 221 78 194 Q39 178 59 143', '#ff222e')
      path('M67 184 Q132 200 180 174 Q128 210 67 184', '#8b1941', null)
      path('M61 148 L52 129 L34 120 L58 118 L73 130 L97 127 L84 142 L91 154 L71 149 L63 164 Z', '#6baa44')
      path('M98 141 L120 168 L98 158Z', ivory, null)
    } else if (key === 'orange') {
      oval(137, 162, 65, 54, b, -0.2, 6)
      oval(137, 162, 55, 46, ivory, -0.2, 3)
      for (let i = 0; i < 8; i++) {
        c.save()
        c.translate(137, 162)
        c.scale(1, 0.83)
        c.rotate((i * Math.PI) / 4)
        path('M4 1 L48 2 Q49 19 37 31Z', b, null)
        c.restore()
      }
      path('M141 122 Q171 86 202 112 Q185 130 141 122', '#37a54b')
    } else if (key === 'chips') {
      for (let i of [0, 1, 2]) {
        let x = 82 + i * 41,
          y = i === 1 ? 147 : 174
        oval(x, y, 47, 22, '#db8b36', i - 0.75, 4)
        oval(x, y - 6, 46, 18, '#ffdb62', i - 0.75, 4)
        oval(x - 8, y - 10, 16, 5, ivory, i - 0.75, 1, null)
      }
    } else if (key === 'palm') {
      oval(126, 159, 53, 47, gold, 0, 2, null)
      path('M123 204 Q112 175 127 134 Q120 169 146 203 Z', ink)
      path(
        'M126 137 Q93 112 61 159 Q84 121 109 122 Q96 109 62 121 Q99 87 126 122 Q134 88 169 97 L137 120 Q180 100 202 132 Q150 115 137 135 Q183 126 180 158 Q152 129 130 138 Q168 158 152 176 Q142 149 126 138 Q92 155 90 178 Q90 150 126 137',
        ink,
      )
      path('M10 201 L87 195 L116 187 L174 198 L245 186 L239 219 L10 216Z', ink, null)
    } else if (key === 'bread') {
      path(
        'M56 187 L52 161 Q47 123 111 120 Q137 106 179 127 Q213 142 202 174 Q186 200 93 200Z',
        '#ed8934',
        ink,
        7,
      )
      path(
        'M62 157 Q77 118 110 127 L98 149 L129 119 L151 125 L138 152 L168 126 L185 137 L178 161 L193 143 L200 164 L122 176 L77 169 Z',
        '#ffcf6d',
        null,
      )
      path('M72 186 L144 188 L189 178 L165 190 L94 198Z', '#84353e', null)
    } else if (key === 'cow') {
      path('M78 137 Q17 105 44 148 L80 159 M174 136 Q222 104 216 142 L180 157', ink)
      path('M74 150 Q67 105 133 108 Q190 109 185 157 L177 194 L90 194Z', ivory)
      oval(106, 143, 23, 24, ink, -0.5)
      oval(111, 145, 6, 8, ivory)
      oval(159, 144, 6, 8, ink)
      oval(132, 187, 58, 23, '#f4938f')
      oval(111, 187, 4, 3, ink)
      oval(152, 187, 4, 3, ink)
    } else if (key === 'bubbles') {
      for (let [x, y, r] of [
        [61, 152, 16],
        [178, 131, 24],
        [123, 164, 40],
        [184, 186, 14],
      ]) {
        oval(x, y, r, r, '#c5f4f9', 0, 3)
        oval(x - r * 0.36, y - r * 0.32, r * 0.33, r * 0.24, 'white', -0.6, 1, null)
      }
      path('M165 191 L175 156 L151 164 L161 127 L124 180 L149 172Z', gold)
    } else if (key === 'mountains') {
      path('M-12 205 L55 142 L75 161 L133 101 L172 141 L195 119 L274 192 L268 226 L12 228Z', '#31558d')
      path(
        'M64 174 L133 102 L173 144 L133 124 L131 152 L114 133 L100 160 L99 145 Z M174 148 L194 119 L244 170 L193 137 L194 153Z',
        ivory,
        null,
      )
      path('M0 185 L95 193 L141 170 L192 188 L256 183 L256 235 L0 241Z', '#50c3d5', ink, 2)
    } else if (key === 'bolt') {
      path('M87 0 L186 0 L121 111 L207 87 L71 251 L109 157 L38 167Z', gold, ink, 7)
      path('M78 171 L129 152 L85 226 L175 115 L75 154Z', ivory, null)
    } else if (key === 'berry') {
      path('M129 142 Q79 131 89 102 L133 125 Q154 96 182 108 L144 146Z', '#61b147')
      for (let [x, y] of [
        [126, 141],
        [97, 161],
        [156, 161],
        [126, 183],
      ]) {
        oval(x, y, 24, 23, b)
        oval(x - 8, y - 8, 8, 4, ivory, -0.5, 1, null)
      }
    } else if (key === 'ice') {
      path('M82 149 L136 215 L173 136Z', gold)
      oval(128, 137, 53, 35, ivory)
      oval(139, 122, 21, 12, '#e63e5d')
    }
  }
  catalog.forEach(([id, shape, w, h, d, brand, flavor, a, b, m, p], i) =>
    stamp(i, () => {
      rect(0, 0, 256, 256, a)
      noise('#190c3018')
      if (['chips', 'pepper', 'bolt', 'orange'].includes(m)) {
        c.save()
        c.translate(120, 128)
        for (let j = 0; j < 13; j++) {
          c.rotate((Math.PI * 2) / 13)
          path('M0 0 L230 0 L230 43Z', b, null)
        }
        c.restore()
      } else path('M-10 47 L258 23 L262 70 L-4 138Z', b, null)
      path('M-10 168 Q120 238 266 148 L256 247 L0 248Z', b, ink, 3)
      motif(m, a, b)
      if (m === 'bolt') {
        label(brand, 129, 121, 89, ivory, ink, 16, 201, -0.18)
      } else {
        label(brand, 129, 64, 64, ivory, ink, 14, 196, -0.1)
      }
      rect(19, 209, 218, 32, ink)
      label(flavor, 128, 223, 22, ivory, null, 1, 189)
      if (shape === 'bag') {
        for (let y of [4, 240]) {
          rect(2, y, 252, 13, '#190929a3')
          for (let x = 5; x < 256; x += 8) rect(x, y, 3, 12, '#ffffff60')
        }
        path(
          'M2 5 L37 47 L18 43 L42 110 L4 84 M8 242 L45 179 L26 231 L72 216 L35 248 M255 32 L223 65 L234 115 L213 145 L248 125 M236 187 L224 221 L253 206',
          '#2a0d433b',
          null,
        )
      }
      path('M3 2 L28 2 L20 85 L10 152 L22 247 L0 255Z M214 14 L247 11 L234 102 L219 162Z', '#fffcdf3e', null)
      rect(232, 0, 24, 256, '#2506314d')
      c.strokeStyle = ink
      c.lineWidth = 15
      c.strokeRect(0, 0, 256, 256)
    }),
  )
  for (let n = 1; n <= 12; n++)
    stamp(27 + n, () => {
      rect(0, 0, 256, 256, ink)
      rect(7, 7, 242, 242, n % 3 === 0 ? '#ffe566' : ivory)
      rect(8, 8, 240, 53, n % 3 === 0 ? '#ce264a' : '#643856')
      label('MIDNIGHT   •   ماركت', 128, 33, 28, ivory)
      label(String(n), 166, 136, 143, ink, null, 1, 135)
      label('ر.س', 57, 144, 44, ink, null, 1, 76)
      for (let k = 16; k < 241; k += 5) rect(k, 209, 1 + (k % 4), 29, ink)
    })
  stamp(40, () => rect(0, 0, 256, 256, 'white'))
  stamp(41, () => {
    rect(0, 0, 256, 256, ink)
    for (let y = 12; y < 256; y += 22) rect(0, y, 256, 7, '#665975')
  })
  stamp(42, () => {
    rect(0, 0, 256, 256, '#23152e')
    noise('#120b27')
  })
  stamp(43, () => {
    rect(0, 0, 256, 256, '#d4ced9')
    for (let i = 0; i < 4; i++) rect(25, 30 + i * 14, 185, 6, ink)
    for (let k = 22; k < 233; k += 6) rect(k, 160, 1 + (k % 5), 70, ink)
  })
  for (let [i, title, en, a, b, key] of [
    [44, 'شيبس', 'SNACKS', '#d93441', '#ffbe3e', 'pepper'],
    [45, 'قهوة', 'QAHWA', '#204b65', '#e8b958', 'palm'],
    [46, 'مخبوزات', 'BAKERY', '#bc4939', '#ffaf40', 'bread'],
    [47, 'منزلية', 'HOME', '#4c3782', '#4689ad', 'bubbles'],
  ])
    stamp(i, () => {
      rect(0, 0, 256, 256, a)
      noise('#14032042')
      c.save()
      c.translate(120, 148)
      for (let j = 0; j < 13; j++) {
        c.rotate((Math.PI * 2) / 13)
        path('M0 0 L230 0 L230 42Z', b, null)
      }
      c.restore()
      motif(key, a, b)
      label(title, 128, 59, 57, ivory, ink, 9, 213, -0.1)
      rect(0, 210, 256, 51, ink)
      label(en, 128, 233, 31, ivory)
      c.strokeStyle = ink
      c.lineWidth = 16
      c.strokeRect(0, 0, 256, 256)
    })
  for (let [i, title, en, a] of [
    [48, 'مياه', 'WATER', '#2864a0'],
    [51, 'غازيات', 'SODA', '#bc244a'],
    [56, 'ألبان', 'DAIRY', '#12768c'],
    [59, 'عصائر', 'JUICE', '#c64b37'],
    [54, 'مثلجات', 'ICE CREAM', '#32509c'],
  ])
    stamp(
      i,
      () => {
        if (i === 54) c.scale(2 / 3, 1)
        c.save()
        c.scale(3, 1)
        rect(0, 0, 256, 256, a)
        path('M-50 201 L168 0 L200 0 L-6 210 M42 256 L266 5 L255 111 L145 256Z', '#ffffff27', null)
        c.restore()
        for (let y = 1; y < 256; y += 20)
          for (let x = 2; x < 768; x += 11)
            oval(x + (y % 40 === 1 ? 6 : 0), y, 2.4, 5, '#0d093728', 0, 1, null)
        c.scale(1, 2.25)
        label(title, 535, 53, 81, ivory, ink, 7, 315)
        label(en, 193, 61, 55, ivory, null, 1, 284)
      },
      3,
    )
  stamp(62, () => {
    rect(0, 0, 256, 256, ink)
    label('+ 3°', 102, 133, 133, sky, null, 1, 183)
    oval(215, 120, 16, 20, '#ff445a', 0, 1, null)
  })
  stamp(63, () => {
    rect(0, 0, 256, 256, '#d8294e')
    path('M0 23 L239 0 L255 14 L33 37 M0 209 L254 186 L256 224 L0 254', gold, null)
    label('عرض', 128, 112, 77, ivory, ink, 10, 224, -0.11)
    label('OFFER', 128, 171, 41, gold, ink, 8, 187, -0.11)
  })
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 2
  return tex
}

// Draw directly into indexed vertex buffers. Each static fixture is one culling unit.
// The profile meshes use the same UV and lighting conventions as the fixtures.
function meshWriter() {
  const xyz = [],
    rgb = [],
    uv = [],
    indices = [],
    color = new T.Color()
  function face(a, b, c, d, tint, cell = 40, s = 0, t = 0, u = 1, v = 1) {
    const n = xyz.length / 3
    xyz.push(...a, ...b, ...c, ...d)
    color.set(tint)
    for (let i = 0; i < 4; i++) rgb.push(color.r, color.g, color.b)
    const x = cell % N,
      y = N - 1 - Math.floor(cell / N)
    const span = cell === 54 ? 2 : cell >= 48 && cell < 62 ? 3 : 1
    s = (x + 0.012 + (span - 0.024) * s) / N
    u = (x + 0.012 + (span - 0.024) * u) / N
    t = (y + 0.012 + 0.976 * t) / N
    v = (y + 0.012 + 0.976 * v) / N
    uv.push(s, t, u, t, u, v, s, v)
    indices.push(n, n + 1, n + 2)
    if (d !== c) indices.push(n + 2, n + 3, n)
  }
  function panel(x, y, z, w, h, color, cell = 40) {
    let a = x - w / 2,
      b = x + w / 2,
      l = y - h / 2,
      m = y + h / 2
    face([a, l, z], [b, l, z], [b, m, z], [a, m, z], color, cell)
  }
  function box(x, y, z, w, h, d, front, top = front, side = ink, cell = 40) {
    let a = x - w / 2,
      b = x + w / 2,
      l = y - h / 2,
      m = y + h / 2,
      p = z + d / 2,
      q = z - d / 2
    panel(x, y, p, w, h, front, cell)
    face([a, l, q], [a, l, p], [a, m, p], [a, m, q], side)
    face([b, l, p], [b, l, q], [b, m, q], [b, m, p], side)
    face([b, l, q], [a, l, q], [a, m, q], [b, m, q], side)
    face([a, m, p], [b, m, p], [b, m, q], [a, m, q], top)
    face([a, l, q], [b, l, q], [b, l, p], [a, l, p], ink)
  }
  function finish() {
    const g = new T.BufferGeometry()
    for (let [name, data, size] of [
      ['position', xyz, 3],
      ['color', rgb, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(data, size))
    g.setIndex(indices)
    return g
  }
  return { face, panel, box, finish }
}
function makePackage({ shape, index, w, h, d }) {
  const { face, finish } = meshWriter()
  const light = '#fffcf4',
    shade = '#a69fc9',
    half = '#cfb7ce',
    cold = '#b4e4ff'
  // Normalized radial profiles. Folds are uneven on purpose.
  const profiles = {
    bag: [
      [0, 0.96, 0.31],
      [0.045, 1, 0.67],
      [0.14, 0.96, 0.93],
      [0.61, 1, 1],
      [0.88, 0.96, 0.71],
      [0.96, 1, 0.22],
      [1, 1, 0.21],
    ],
    box: [
      [0, 0.96, 0.95],
      [0.024, 1, 1],
      [0.97, 1, 1],
      [1, 0.96, 0.95],
    ],
    carton: [
      [0, 0.95, 0.95],
      [0.025, 1, 1],
      [0.795, 1, 1],
      [0.82, 1, 1],
      [0.953, 1, 0.075],
      [1, 1, 0.075],
    ],
    can: [
      [0, 0.84],
      [0.034, 0.86],
      [0.1, 1],
      [0.91, 1],
      [0.95, 0.852],
      [0.985, 0.883],
      [1, 0.85],
    ],
    bottle: [
      [0, 0.88],
      [0.05, 1],
      [0.205, 0.95],
      [0.71, 0.956],
      [0.79, 1],
      [0.87, 0.49],
      [0.91, 0.43],
      [0.93, 0.51],
      [1, 0.51],
    ],
    jug: [
      [0, 0.87, 0.82],
      [0.045, 1, 1],
      [0.18, 0.91, 0.91],
      [0.61, 1, 1],
      [0.72, 0.84, 0.87],
      [0.81, 0.32, 0.51],
      [0.88, 0.32, 0.51],
      [0.89, 0.47, 0.68],
      [0.98, 0.47, 0.68],
      [1, 0.39, 0.59],
    ],
  }
  const rings = profiles[shape],
    round = ['can', 'jug', 'bottle'].includes(shape)
  const rim = round
    ? Array.from({ length: 10 }, (_, k) => [
        Math.sin((k / 5 - 0.5) * Math.PI),
        Math.cos((k / 5 - 0.5) * Math.PI),
      ])
    : shape === 'bag'
      ? [
          [-1, 0.32],
          [-0.82, 0.91],
          [0.64, 1],
          [1, 0.46],
          [1, -0.55],
          [0.77, -1],
          [-0.75, -0.91],
          [-1, -0.55],
        ]
      : [
          [-1, 1],
          [1, 1],
          [1, -1],
          [-1, -1],
        ]
  const point = (i, j) => {
    let [y, s, t = s] = rings[i],
      [x, z] = rim[j % rim.length]
    return [x * s * w * 0.5, h * y, z * t * d * 0.5]
  }
  const base = catalog[index][7],
    cap = catalog[index][8]
  for (let j = 0; j < rim.length; j++) {
    let s = round ? (j % 5) / 5 : shape === 'bag' ? [0, 0.096, 0.91, 0, 0, 0, 0, 0][j] : 0
    let e = round ? s + 0.2 : shape === 'bag' ? [0.096, 0.91, 1, 1, 1, 1, 1, 1][j] : 1
    let f = round
      ? [shade, half, light, light, '#9787ad', shade, half, light, light, shade][j]
      : shape === 'bag'
        ? [shade, light, half, '#614777', half, light, shade, '#614777'][j]
        : [light, shade, half, shade][j]
    for (let i = 0; i < rings.length - 1; i++) {
      const t = rings[i][0],
        v = rings[i + 1][0]
      let tone = f,
        cell = index,
        a = t,
        b = v
      if (shape === 'bottle' || shape === 'jug') {
        if (t >= 0.71) {
          cell = 40
          tone =
            t >= 0.88
              ? j === 2 || j === 7
                ? light
                : t >= 0.98
                  ? ink
                  : cap
              : j === 2 || j === 7
                ? cold
                : j === 1 || j === 6
                  ? shade
                  : base
        } else if (t < 0.205) {
          cell = 40
          tone = t < 0.05 ? ink : j === 2 || j === 7 ? cold : j === 1 || j === 6 ? shade : base
        } else {
          a = (t - 0.205) / 0.505
          b = (v - 0.205) / 0.505
        }
      } else if (shape === 'can') {
        if (t < 0.1 || t >= 0.91) {
          cell = 40
          tone = t < 0.034 || t > 0.98 ? ink : j === 3 || j === 7 ? light : shade
        } else {
          a = 0
          b = 1
        }
      } else if (shape === 'carton' && t >= 0.795) {
        cell = 40
        tone = t > 0.95 ? ink : t < 0.82 ? cap : j % 2 ? shade : light
      } else if ((shape === 'box' || shape === 'carton') && j % 2) {
        cell = 43
        tone = shade
      } else if (shape === 'carton') {
        a = t / 0.795
        b = v / 0.795
      } else if (shape === 'bag' && (j === 3 || j === 7)) {
        cell = 40
        tone = ink
      }
      face(point(i, j), point(i, j + 1), point(i + 1, j + 1), point(i + 1, j), tone, cell, s, a, e, b)
    }
    const n = rings.length - 1
    const middle = [0, h, 0],
      foot = [0, 0, 0]
    face(point(n, j), point(n, j + 1), middle, middle, shape === 'can' ? cold : cap)
    face(point(0, j + 1), point(0, j), foot, foot, ink)
  }
  return finish()
}

export function createAisles(scene, sheet) {
  const mat = new T.MeshBasicMaterial({ map: sheet || drawSheets(), vertexColors: true })
  const shapes = {},
    batches = {},
    toggles = {}
  let seed = 77137
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  for (let id in stock) {
    shapes[id] = makePackage(stock[id])
    batches[id] = []
  }
  function product(id) {
    return new T.Mesh(shapes[id], mat)
  }
  function fixture(x, z, angle, build) {
    const painter = meshWriter(),
      group = new T.Group()
    group.position.set(x, 0, z)
    group.rotation.y = angle
    group.updateMatrix()
    function pack(id, px, y, pz, yaw, tint, key, tilt = 0) {
      let m = new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt, yaw, 0, 'YXZ')).setPosition(px, y, pz)
      batches[id].push({ m: m.premultiply(group.matrix), tint, key })
    }
    build(painter, pack)
    group.add(new T.Mesh(painter.finish(), mat))
    scene.add(group)
  }
  const gloss = meshWriter()
  // Glints and diagonal glazes from the overhead tubes.
  function pane(x, y, z, w, h, shift, color = '#a2e8ff') {
    gloss.face([x, y, z], [x, y, z + w], [x, y + h, z + w + shift], [x, y + h, z + shift], color)
  }
  const warm = ['#ad93bb', '#d8bcd7', '#f4d5d2', '#fff6e6'],
    blue = '#494573',
    steel = '#84709a',
    pink = '#de4960'
  const dark = '#211730'
  function tier(p, pack, y, left, right, id, tint, key, fridge) {
    const { w, h, d, index, price } = stock[id],
      count = Math.floor((right - left) / (w + 0.004)),
      pitch = (right - left) / count
    const front = fridge ? 0.337 : 0.45
    const sign = fridge ? 0.401 : 0.507
    const anchor = (left + right) * 0.5
    p.panel(anchor, y - 0.023, sign, 0.123, 0.069, 'white', 27 + price)
    if ((id === 'chips' || id === 'coffee' || id === 'soap') && !key) {
      p.panel(anchor + 0.125, y - 0.049, sign + 0.006, 0.109, 0.116, 'white', 63)
    }
    if (count >= 7) p.panel(left + 0.128, y - 0.023, sign, 0.114, 0.064, 'white', 27 + price)
    for (let i = 0; i < count; i++) {
      let px = left + (i + 0.5) * pitch
      let toggle = key && (key === 'dates' || Math.abs(px - anchor) < 0.345) ? key : null
      let recessed = rand() < 0.14 && !toggle
      if (!toggle && rand() < 0.057) continue
      let pz = front - d * 0.5 - 0.009 - (recessed ? 0.087 : 0.016) * rand()
      pack(id, px, y, pz, (rand() - 0.5) * 0.26, tint, toggle)
      // The back row sits in shade. Bake simplified profiles into the fixture mesh.
      if (!toggle) {
        const a = px - w * 0.48,
          b = px + w * 0.48,
          l = y + 0.001,
          m = y + h,
          f = pz - d * 0.72,
          r = f - d * 0.8
        const shade = fridge ? '#514877' : '#543765',
          tone = fridge ? '#7e7eb4' : '#785e8a'
        if (i % 4 !== 0 || rand() > 0.5) {
          const top = ['jug', 'bottle'].includes(stock[id].shape) ? m - h * 0.2 : m
          p.panel(px, (y + top) * 0.5, f, w * 0.96, top - y, tone, index)
          p.face([a, l, r], [a, l, f], [a, top, f], [a, top, r], shade)
          p.face([b, l, f], [b, l, r], [b, top, r], [b, top, f], shade)
          p.face([a, top, f], [b, top, f], [b, top, r], [a, top, r], tone)
          if (top < m) p.panel(px, (top + m) * 0.5, f - d * 0.4, w * 0.39, m - top, tone)
        }
        p.face(
          [a, l, pz + d * 0.514],
          [b, l, pz + d * 0.514],
          [b + 0.022, l, r],
          [a + 0.022, l, r],
          fridge ? '#495887' : '#3c2452',
        )
      }
      if (h < 0.164 && fridge === false && i % 5 !== 1)
        pack(id, px, y + h, pz - 0.005, (rand() - 0.5) * 0.19, tint, toggle)
    }
  }
  // Each row is split into four merchandising runs, in the fixture's local +X order.
  function gondola(x, side, rows) {
    fixture(x, -1.4, (side * Math.PI) / 2, ({ box, panel, face }, pack) => {
      box(0, 0.791, 0.013, 4.55, 1.497, 0.047, 'white', ink, ink, 42)
      box(0, 0.072, 0.24, 4.55, 0.137, 0.48, ink)
      panel(0, 0.092, 0.481, 4.5, 0.042, blue)
      for (let i = 0; i < 4; i++) {
        const y = 0.174 + i * 0.349
        box(0, y - 0.028, 0.25, 4.586, 0.056, 0.5, ink, i === 3 ? '#bd94a8' : steel)
        panel(0, y - 0.027, 0.501, 4.53, 0.034, i === 3 ? pink : '#b3878b')
        panel(0, y - 0.016, 0.503, 4.52, 0.006, i === 3 ? '#ffac62' : '#ebc3aa')
        for (let j = 0; j < 4; j++) {
          const id = rows[i][j],
            left = -2.23 + j * 1.115
          const pos = spots[id]
          const key =
            i === 2 &&
            pos &&
            Math.abs(pos[0] - x - side * 0.5) < 0.01 &&
            Math.abs(-1.4 - side * (left + 0.55) - pos[2]) < 0.55
              ? id
              : null
          tier({ panel, face }, pack, y, left + 0.014, left + 1.101, id, warm[i], key, false)
        }
      }
      for (let offset of [-2.269, 0, 2.269]) {
        box(offset, 0.801, 0.057, 0.06, 1.46, 0.087, steel, ivory)
        for (let k = 0; k < 19; k++) panel(offset, 0.22 + k * 0.069, 0.102, 0.026, 0.034, ink)
      }
      box(0, 1.537, 0.026, 4.59, 0.025, 0.055, ink, steel)
    })
  }
  gondola(-3, 1, [
    ['maamoul', 'dates', 'salt', 'corn'],
    ['coffee', 'dates', 'lime', 'chips'],
    ['corn', 'chips', 'dates', 'coffee'],
    ['dates', 'maamoul', 'chips', 'lime'],
  ])
  gondola(-3, -1, [
    ['rice', 'rice', 'biscuit', 'crunch'],
    ['coffee', 'rice', 'biscuit', 'maamoul'],
    ['maamoul', 'coffee', 'crunch', 'biscuit'],
    ['coffee', 'maamoul', 'crunch', 'crunch'],
  ])
  gondola(1, -1, [
    ['toast', 'bread', 'biscuit', 'rice'],
    ['bread', 'toast', 'maamoul', 'crunch'],
    ['biscuit', 'toast', 'bread', 'crunch'],
    ['bread', 'toast', 'crunch', 'biscuit'],
  ])
  gondola(1, 1, [
    ['clean', 'wash', 'wash', 'clean'],
    ['wash', 'clean', 'soap', 'tissue'],
    ['wash', 'clean', 'soap', 'tissue'],
    ['tissue', 'tissue', 'soap', 'wash'],
  ])
  for (let x of [-3, 1])
    for (let s of [-1, 1])
      fixture(x, -1.4 + s * 2.26, s > 0 ? 0 : Math.PI, ({ box, panel }) => {
        let a = x < 0 ? (s > 0 ? 44 : 45) : s > 0 ? 46 : 47
        box(0, 0.798, 0, 1, 1.509, 0.08, ink, steel)
        panel(0, 0.814, 0.041, 0.945, 1.407, blue, 41)
        panel(0, 0.917, 0.043, 0.901, 1.126, 'white', a)
        panel(0, 0.273, 0.044, 0.756, 0.035, ink)
        for (let i = 0; i < 8; i++) panel(-0.35 + i * 0.1, 0.272, 0.045, 0.053, 0.013, steel)
        box(0, 1.508, 0.044, 0.974, 0.044, 0.014, x < 0 ? pink : gold, ivory)
        for (let k of [-1, 1]) panel(k * 0.47, 0.798, 0.045, 0.014, 1.47, steel)
      })
  const drinks = [
    ['water', 'sparkling', 'water', 'water', 'sparkling', 'water'],
    ['soda', 'energy', 'cola', 'fizz', 'cola', 'soda'],
    ['milk', 'milk', 'milk', 'laban', 'milk', 'laban'],
    ['berry', 'juice', 'juice', 'berry', 'juice', 'berry'],
  ]
  for (let k = 0; k < 4; k++)
    fixture(6, -4.6 + 2 * k, -Math.PI / 2, ({ box, panel, face }, pack) => {
      box(0, 1.202, -0.412, 2, 2.404, 0.171, blue, steel)
      box(0, 0.089, 0.015, 2, 0.178, 0.944, ink)
      panel(0, 0.085, 0.488, 1.88, 0.104, 'white', 41)
      box(0, 2.292, 0, 2, 0.334, 1, ink, steel)
      panel(0, 2.305, 0.501, 1.916, 0.245, 'white', [48, 51, 56, 59][k])
      panel(0, 2.168, 0.502, 1.89, 0.012, sky)
      for (let row = 0; row < 6; row++) {
        const y = 0.216 + row * 0.319
        box(0, y - 0.026, 0.007, 1.916, 0.052, 0.764, ink, '#81b1d4')
        panel(0, y - 0.021, 0.39, 1.913, 0.027, '#526394')
        for (let b = 0; b < 3; b++) {
          const id = drinks[k][row],
            left = -0.932 + b * 0.62
          tier(
            { panel, face },
            pack,
            y,
            left,
            left + 0.617,
            id,
            b === 1 ? '#dcfaff' : '#bbdcff',
            b === 1 && row === 2 ? id : null,
            true,
          )
        }
      }
      for (let s of [-1, 1]) {
        box(0.977 * s, 1.158, 0, 0.046, 1.956, 0.979, ink, blue, blue)
        box(0.934 * s, 1.153, 0.393, 0.038, 1.947, 0.037, sky, ivory, '#55c5e9')
        box(0.53 * s, 1.14, 0.436, 0.043, 1.938, 0.066, ink, steel, blue)
        panel(0.538 * s, 1.161, 0.47, 0.01, 1.889, steel)
        for (let y of [0.85, 1.373]) box(0.527 * s, y, 0.48, 0.048, 0.033, 0.07, blue, steel)
        box(0.527 * s, 1.111, 0.514, 0.046, 0.56, 0.045, blue, sky)
        panel(0.523 * s, 1.111, 0.537, 0.017, 0.535, '#b1c8df')
      }
      panel(0.71, 0.086, 0.492, 0.198, 0.107, 'white', 62)
      const z = -4.6 + 2 * k
      for (let side of [-1, 1]) {
        let left = z + (side < 0 ? -0.917 : 0)
        pane(5.521, 0.185, left, 0.917, 1.932, 0, '#394c80')
        pane(5.516, 0.185, left + 0.019, 0.127, 1.932, 0.606)
        pane(5.516, 0.185, left + 0.175, 0.018, 1.932, 0.606, ivory)
        pane(5.516, 1.238, left + 0.528, 0.098, 0.879, 0.246, sky)
        pane(5.516, 0.185, left + 0.002, 0.085, 0.5, 0.13, sky)
      }
    })
  for (let s of [-1, 1])
    fixture(4.8, 4.4, s < 0 ? Math.PI : 0, ({ box, panel, face }, pack) => {
      box(0, 0.075, 0.249, 2.905, 0.15, 0.503, ink)
      box(0, 0.415, 0.241, 3, 0.619, 0.611, ink, '#776f9a', blue)
      panel(0, 0.406, 0.548, 2.927, 0.524, 'white', 54)

      box(0, 0.826, 0.508, 3, 0.235, 0.084, ink, steel, blue)
      panel(0, 0.84, 0.551, 2.952, 0.15, 'white', 41)
      for (let j = -8; j <= 8; j++) {
        for (let r = 0; r < 2; r++)
          pack(
            j % 3 === 0 ? 'rose' : 'ice',
            0.173 * j,
            0.794,
            0.14 + 0.144 * r,
            0,
            '#b8daff',
            null,
            -Math.PI / 2,
          )
      }
      for (let x of [-1.457, 0, 1.457]) box(x, 0.83, 0.228, 0.052, 0.241, 0.558, blue, '#adcceb', ink)
      box(0, 0.919, 0.038, 2.946, 0.045, 0.062, blue, '#bcc8ed')
      box(0, 0.922, 0.47, 2.969, 0.047, 0.066, blue, '#bcc8ed')
      box(0.152, 0.961, 0.263, 0.04, 0.06, 0.228, ink, steel)
    })
  for (let left of [3.36, 4.83]) {
    const y = 0.946,
      a = 4.854,
      b = 3.946
    gloss.face([left, y, a], [left + 1.405, y, a], [left + 1.405, y, b], [left, y, b], '#5faaee')
    for (let x of [0.09, 0.32, 0.94])
      gloss.face(
        [left + x, y, a],
        [left + x + 0.154, y, a],
        [left + x + 0.408, y, b],
        [left + x + 0.254, y, b],
        sky,
      )
  }
  const glass = new T.Mesh(
    gloss.finish(),
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.137, depthWrite: false }),
  )
  scene.add(glass)
  for (let id in batches) {
    const list = batches[id]
    if (!list.length) continue
    const batch = new T.InstancedMesh(shapes[id], mat, list.length)
    list.forEach(({ m, tint, key }, i) => {
      batch.setMatrixAt(i, m)
      batch.setColorAt(i, new T.Color(tint))
      if (key) (toggles[key] ??= []).push({ batch, i, m })
    })
    scene.add(batch)
  }
  const hidden = new T.Matrix4().makeScale(0, 0, 0)
  function set(id, full) {
    for (let { batch, i, m } of toggles[id] || []) {
      batch.setMatrixAt(i, full ? m : hidden)
      batch.instanceMatrix.needsUpdate = true
    }
  }
  // A chapter can disturb the date packages or pull milk toward the front.
  function untidy(id, on) {
    const entries = toggles[id] || []
    for (let j = 0; j < entries.length; j++) {
      const { batch, i, m } = entries[j]
      let pose = m
      if (on && id === 'dates' && j !== entries.length - 1) {
        pose = m
          .clone()
          .multiply(new T.Matrix4().makeTranslation(0, stock[id].h, 0))
          .multiply(new T.Matrix4().makeRotationZ(Math.PI))
      } else if (on && id === 'milk') {
        pose = m
          .clone()
          .multiply(new T.Matrix4().makeTranslation(0, 0, j % 2 ? -0.141 : -0.012))
          .multiply(new T.Matrix4().makeRotationY(j % 2 ? 0.32 : Math.PI))
      }
      batch.setMatrixAt(i, pose)
      batch.instanceMatrix.needsUpdate = true
    }
  }
  return { spots, product, set, untidy }
}
