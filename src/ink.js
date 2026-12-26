import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export const ink = '#100c21',
  red = '#ec3141',
  cream = '#ffe9ab',
  navy = '#302344',
  steel = '#72648a',
  gold = '#ffb238',
  cyan = '#80efff'
export function paint(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d', { willReadFrequently: true }), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function label(text, bg, fg, w = 512, h = 128, size = 74) {
  return paint(w, h, (c, w, h) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.fillStyle = fg
    c.font = '800 ' + size + 'px Cairo, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, w / 2, h * 0.52, w * 0.91)
  })
}
export function group(parent, x = 0, y = 0, z = 0, r = 0) {
  const o = new T.Group()
  parent.add(o)
  o.position.set(x, y, z)
  o.rotation.y = r
  return o
}
export function plane(p, x, y, z, w, h, map, r = 0, rx = 0, alpha = false) {
  const o = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: alpha, depthWrite: !alpha, side: T.DoubleSide }),
  )
  p.add(o)
  o.position.set(x, y, z)
  o.rotation.set(rx, r, 0, 'YXZ')
  return o
}
const basic = new T.MeshBasicMaterial({ vertexColors: true })
// Ink detail follows geometry UVs, stays antialiased as edges recede.
basic.onBeforeCompile = (s) => {
  s.vertexShader =
    'varying vec3 wp; varying vec2 face; varying float stroke; attribute float edge;\n' +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n face=uv;stroke=edge;wp=(modelMatrix*vec4(position,1.)).xyz;',
    )
  s.fragmentShader =
    'varying vec3 wp; varying vec2 face;varying float stroke;\n' +
    s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
 vec2 f=max(fwidth(face),vec2(0.0001));vec2 d=min(face,1.-face)/f;
 if(abs(wp.x)<7.1 && wp.z<5.97 && wp.z> -10.){
   // Fluorescent pools, deep purple toe-kicks and red spill from the sign.
   vec2 cell=abs(fract((wp.xz+vec2(0.,1.85))/vec2(3.5,4.))-.5);
   float shade=step(.365,length(cell*vec2(1.,.68)));
   diffuseColor.rgb*=mix(vec3(1.055,1.0,.98),vec3(.74,.58,.86),shade*.69);
   diffuseColor.rgb*=mix(vec3(.49,.35,.62),vec3(1.),smoothstep(.06,.71,wp.y));
   diffuseColor.rgb+=vec3(.04,.16,.23)*smoothstep(3.,6.9,wp.x)*.43;
   diffuseColor.r+=.095*smoothstep(3.3,5.96,wp.z);
   if(wp.z< -5.91 && wp.y<2.54)diffuseColor.rgb*=vec3(.68,.65,.9);
 }
 float l=smoothstep(.1,1.25,min(d.x,d.y)/max(.01,stroke));
 diffuseColor.rgb=mix(vec3(.004,.002,.012),diffuseColor.rgb,mix(1.,l,min(1.,stroke)*(1.-smoothstep(.04,.5,max(f.x,f.y)))));
 `,
    )
}
const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 16)
const sun = new T.Vector3(-0.38, 0.9, 0.45).normalize()
function geometry(p, geo, x, y, z, sx, sy, sz, col, e, rx, ry, rz) {
  const o = new T.Mesh(geo, basic)
  o.userData.ink = { col, e }
  o.scale.set(sx, sy, sz)
  o.position.set(x, y, z)
  o.rotation.set(rx, ry, rz, 'YXZ')
  p.add(o)
  return o
}
export function box(p, x, y, z, w, h, d, col, e = 1, rx = 0, ry = 0, rz = 0) {
  return geometry(p, cube, x, y, z, w, h, d, col, e, rx, ry, rz)
}
export function cyl(p, x, y, z, r, h, col, rx = 0, rz = 0, r2 = 1) {
  return geometry(
    p,
    r2 === 1 ? tube : new T.CylinderGeometry(r2, 1, 1, 18),
    x,
    y,
    z,
    r,
    h,
    r,
    col,
    0,
    rx,
    0,
    rz,
  )
}
export function bake(p) {
  p.updateWorldMatrix(true, true)
  let mat = p.matrixWorld.clone().invert(),
    list = [],
    all = []
  p.traverse((o) => {
    if (o.userData.ink && !o.userData.dynamic) all.push(o)
  })
  for (let o of all) {
    const { col, e } = o.userData.ink,
      g = o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(mat, o.matrixWorld))
    const n = g.attributes.normal,
      count = n.count,
      colors = new Float32Array(count * 3),
      edges = new Float32Array(count)
    let c = new T.Color(col),
      v = new T.Vector3()
    for (let i = 0; i < count; i++) {
      let k = v.fromBufferAttribute(n, i).dot(sun),
        a = c.clone()
      if (e >= 0) {
        if (k < -0.6) a.multiply(new T.Color('#553887')).lerp(new T.Color('#180e30'), 0.18)
        else if (k < 0) a.multiply(new T.Color('#a57ab9')).lerp(new T.Color('#281337'), 0.08)
        else if (k < 0.7) a.multiply(new T.Color('#ffc8b4'))
      }
      a.toArray(colors, i * 3)
      edges[i] = Math.abs(e)
    }
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    g.setAttribute('edge', new T.BufferAttribute(edges, 1))
    list.push(g)
    o.removeFromParent()
  }
  if (list.length) {
    let m = new T.Mesh(mergeGeometries(list), basic)
    p.add(m)
    list.forEach((g) => g.dispose())
    return m
  }
}
let bloom
export function glow(p, x, y, z, w, h, color, opacity = 0.38) {
  bloom ??= paint(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let [v, a] of [
      [0, 1],
      [0.2, 0.48],
      [0.52, 0.13],
      [1, 0],
    ])
      g.addColorStop(v, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const o = new T.Sprite(
    new T.SpriteMaterial({
      map: bloom,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      color,
      opacity,
    }),
  )
  o.position.set(x, y, z)
  o.scale.set(w, h, 1)
  p.add(o)
  return o
}
export function shade(p, x, z, w, d, a = 0.6, y = 0.011) {
  return plane(
    p,
    x,
    y,
    z,
    w,
    d,
    paint(64, 64, (c) => {
      let g = c.createRadialGradient(32, 32, 2, 32, 32, 32)
      g.addColorStop(0, 'rgba(9,3,30,' + a + ')')
      g.addColorStop(0.65, 'rgba(12,4,39,' + a * 0.75 + ')')
      g.addColorStop(1, 'rgba(8,4,24,0)')
      c.fillStyle = g
      c.fillRect(0, 0, 64, 64)
    }),
    0,
    -Math.PI / 2,
    true,
  )
}
export function floorMap() {
  return paint(1792, 2048, (c, w, h) => {
    c.fillStyle = '#746293'
    c.fillRect(0, 0, w, h)
    let seed = 997
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    function pool(x, z, r, color) {
      let q = c.createRadialGradient(x, z, 0, x, z, r)
      q.addColorStop(0, color)
      q.addColorStop(1, '#64378300')
      c.fillStyle = q
      c.fillRect(x - r, z - r, r * 2, r * 2)
    }
    for (let x of [245, 920, 1510]) for (let z of [820, 1560]) pool(x, z, 710, '#ffdc98')
    pool(1600, 980, 630, '#70f5ff')
    pool(50, 1350, 650, '#ff724c')
    pool(970, 2170, 770, '#ff5050')
    for (let i = 0; i < w; i += 80)
      for (let j = 0; j < h; j += 80) {
        c.fillStyle =
          rnd() < 0.45 ? 'rgba(65,24,72,' + rnd() * 0.24 + ')' : 'rgba(254,232,213,' + rnd() * 0.19 + ')'
        c.fillRect(i, j, 80, 80)
        c.strokeStyle = '#35204495'
        c.lineWidth = 1.6
        c.strokeRect(i, j, 80, 80)
        c.strokeStyle = '#ffe8c456'
        c.strokeRect(i + 2, j + 2, 77, 77)
        if (rnd() < 0.3) {
          c.fillStyle = '#27174444'
          c.fillRect(i + 2, j + 2, 3 + 12 * rnd(), 1.8)
        }
      }
    for (let [x, y, b, d] of [
      [4, 8.6, 1, 4.6],
      [8, 8.6, 1, 4.6],
      [13, 8.4, 1.25, 8],
      [11.8, 14.4, 3, 1.1],
      [3, 13.4, 4, 1],
      [0.3, 8, 1, 6],
    ]) {
      c.save()
      c.translate(x * 128, y * 128)
      c.scale(128, 128)
      c.fillStyle = '#1c0d38ae'
      c.shadowColor = '#130928'
      c.shadowBlur = 24
      c.fillRect(-b / 2 - 0.1, -d / 2 - 0.1, b + 0.2, d + 0.22)
      c.transform(1, 0, -0.08, 1, 0, 0)
      c.fillStyle = '#25184058'
      c.fillRect(-b / 2 - 0.3, -d / 2 - 0.1, b + 0.4, d + 0.36)
      c.restore()
    }
    for (let i = 0; i < 32000; i++) {
      c.fillStyle = rnd() > 0.5 ? '#160b3524' : '#fff6d924'
      c.fillRect(rnd() * w, rnd() * h, rnd() * 6, rnd() * 2)
    }
    for (let i = 0; i < 1800; i++) {
      let x = [190, 723, 1290, 1500][i % 4]
      c.fillStyle = i % 4 === 3 ? '#b2ffff48' : '#fffad62c'
      let y = 520 + rnd() * 1510
      c.fillRect(x + (rnd() + rnd() - 1) * 86, y, rnd() * 51, rnd() * 6)
    }
  })
}
