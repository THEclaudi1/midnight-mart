// The cast. Dimensions in centimetres, +Z faces the till.
// Patterns are cut in bind pose and sewn together into one skinned mesh per actor.
import * as T from 'three'
const V = T.Vector3,
  ink = 0x130e23,
  boneWhite = 0xfff2db,
  brass = 0xffbb50
const sin = Math.sin,
  cos = Math.cos,
  PI = Math.PI

function material(edge) {
  return new T.ShaderMaterial({
    side: edge ? T.BackSide : T.DoubleSide,
    vertexColors: true,
    vertexShader: `
    #include <skinning_pars_vertex>
    attribute float pen;
    varying vec3 pigment, n;
    varying float painted;
    varying vec3 local;
    void main() {
      vec3 transformed = position;
      vec3 objectNormal = normal;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      local=position;
      n=normalize(objectNormal);
      pigment=color; painted=pen;
      ${edge ? 'transformed += normalize(objectNormal)*pen;' : ''}
      gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
    }`,
    fragmentShader: edge
      ? `varying float painted;void main(){if(painted<.001)discard;gl_FragColor=vec4(.006,.004,.015,1.);
      #include <colorspace_fragment>
    }`
      : `
    varying vec3 pigment,n,local;
    void main(){
      vec3 N=normalize(n);
      float key=dot(N,normalize(vec3(-.52,.72,.64)));
      float rim=dot(N,normalize(vec3(.86,.3,-.48)));
      float edge=dot(N,normalize(vec3(-.8,.35,-.55)));
      vec3 c=pigment;
      if(c.b>1.2){
        vec2 checker=floor(vec2(local.x+local.y+local.z,local.x-local.y-local.z)*.73);
        float p=mod(checker.x,2.)+mod(checker.y,2.);
        c=mix(vec3(.72,.09,.19),vec3(1.,.88,.75),p*.5);
      }
      if(length(c)>.30){
        vec3 lit=c*vec3(1.,.96,.90)+vec3(.04,.01,.035);
        vec3 halfTone=c*vec3(.79,.62,.77)+vec3(.03,.01,.08);
        vec3 dark=c*vec3(.43,.28,.49)+vec3(.05,.022,.11);
        c=key>.34?lit:key>-.15?halfTone:dark;
        if(key<.34){
          vec2 dotPos=fract(gl_FragCoord.xy/4.+vec2(0.,.5*mod(floor(gl_FragCoord.x/4.),2.)))-.5;
          c*=.81+.19*smoothstep(.11,.34,length(dotPos));
        }
        if(rim>.70)c+=vec3(.42,.10,.16);
        if(edge>.71)c+=vec3(.07,.28,.4);
      }
      gl_FragColor=sRGBTransferEOTF(vec4(clamp(c,0.,1.),1.));
      #include <colorspace_fragment>
    }`,
  })
}
const paint = material(false),
  line = material(true)
const shadowGeometry = new T.PlaneGeometry(111, 86)
const shadowMaterial = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: `varying vec2 u;
    void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 u;
    void main(){gl_FragColor=vec4(.006,.003,.023,.76*(1.-smoothstep(.1,1.,dot(u,u))));
    #include <colorspace_fragment>
    }`,
})
export function createActor(id) {
  const root = new T.Group(),
    bones = [],
    pos = [],
    nrm = [],
    indices = [],
    skin = [],
    weight = [],
    col = [],
    pen = []
  function joint(parent, x, y, z) {
    const b = new T.Bone()
    b.position.set(x, y, z)
    b.origin = (parent.origin?.clone() || new V()).add(b.position)
    b.i = bones.push(b) - 1
    parent.add(b)
    return b
  }
  function piece(b, c, g, w = 0.27, blend) {
    const p = g.attributes.position,
      n = g.attributes.normal
    const clr = c === -1 ? [1, 1, 2] : new T.Color(c).convertLinearToSRGB().toArray()
    const v = new V()
    const offset = pos.length / 3
    for (let i = 0; i < (g.index || p).count; i++) indices.push(offset + (g.index ? g.index.getX(i) : i))
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k)
      const f = blend ? blend(v) : 0
      v.add(b.origin)
      pos.push(v.x, v.y, v.z)
      nrm.push(n.getX(k), n.getY(k), n.getZ(k))
      col.push(...clr)
      pen.push(w)
      skin.push(b.i, b.parent.i || 0, 0, 0)
      weight.push(1 - f, f, 0, 0)
    }
    g.dispose()
  }
  function oval(b, c, x, y, z, rx, ry, rz, w = 0.18, angle = 0) {
    piece(
      b,
      c,
      new T.SphereGeometry(1, rx > 4 ? 14 : 9, rx > 4 ? 10 : 6)
        .scale(rx, ry, rz)
        .rotateZ(angle)
        .translate(x, y, z),
      w,
    )
  }
  function stroke(b, c, w, ...pts) {
    piece(
      b,
      c,
      new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new V(...p))), pts.length * 2, w, 5),
      0,
    )
  }
  function patch(b, c, ...pts) {
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3))
    let f = []
    for (let i = 2; i < pts.length; i++) f.push(0, i - 1, i)
    g.setIndex(f)
    g.computeVertexNormals()
    const n = g.attributes.normal
    for (let j = 0; j < n.count; j++) if (n.getZ(j) < 0) n.setXYZ(j, -n.getX(j), -n.getY(j), -n.getZ(j))
    piece(b, c, g, 0)
  }
  // [height, half-width, depth, centre z, centre x] from hem up.
  function cut(b, c, rings, w = 0.26, pleat = 0, blend, n = 18) {
    const v = [],
      f = []
    rings.forEach(([y, x, z, d = 0, h = 0], j) => {
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * PI) / n,
          k = j * n + i,
          m = j * n + ((i + 1) % n)
        v.push(h + x * sin(a), y, d + (z + pleat * sin(7 * a)) * cos(a))
        if (j) f.push(k - n, m - n, k, m - n, m, k)
      }
    })
    const end = (rings.length - 1) * n
    for (let i = 2; i < n; i++) f.push(0, i, i - 1, end, end + i - 1, end + i)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.setIndex(f)
    g.computeVertexNormals()
    piece(b, c, g, w, blend)
  }
  const woman = id === 1 || id === 3,
    elder = id === 4,
    last = id === 6,
    driver = id === 2,
    boy = id === 5
  const robe = ![2, 5].includes(id)
  const tone = [0xd68d65, 0xe9a17b, 0xad6849, 0xeab082, 0xbf7850, 0xc9805a, 0x55415b][id]
  const shade = [0x883d39, 0xa4544a, 0x682835, 0xad5644, 0x773232, 0x853934, 0x33223b][id]
  const coat = [0xede4de, 0x292442, 0x375680, 0xffc593, 0x364163, 0x269486, 0x211c33][id]
  const trim = [0x968dad, 0x8d70c4, 0xfd702e, 0xae2654, 0x7883ae, 0x176067, 0x504263][id]
  const hair = elder ? 0xbeb0ab : 0x2e192d
  const size = [1, 0.935, 1.015, 0.955, 0.98, 1.03, 1.085][id]
  const pelvis = joint(root, 0, 91, 0),
    chest = joint(pelvis, 0, 25, 0),
    head = joint(chest, 0, 45, 1)
  const mouth = joint(head, 0, -6.15, 0),
    eyes = [],
    arms = [],
    legs = []
  const width = woman ? 17 : driver ? 22 : elder ? 21 : 19
  const skirt = joint(pelvis, 0, 0, 0),
    hem = joint(skirt, 0, -28, 0)
  if (robe) {
    cut(
      hem,
      coat,
      [
        [-50, 23, 22, 0],
        [-48, 23, 22],
        [-17, 21, 18],
        [8, 19.5, 15],
        [25, 19, 14],
        [36, 17, 12],
      ],
      0.38,
      1.25,
      (p) => T.MathUtils.smoothstep(p.y, -54, 9),
      32,
    )
    for (const s of [-1, 1]) {
      patch(skirt, trim, [s * 13, -15, 12], [s * 14, -70, 18], [s * 11, -74, 18])
      stroke(skirt, ink, 0.19, [s * 16, -14, 9], [s * 18, -58, 12], [s * 19, -78, 12])
    }
  }
  cut(pelvis, robe ? coat : 0x312846, [
    [-10, 17, 12],
    [-2, 19, 14],
    [13, 17, 12],
    [21, 16, 12],
  ])
  cut(
    chest,
    coat,
    [
      [-23, 19, 14],
      [-19, 19, 15],
      [-15, 18, 14],
      [-4, width - 2, driver ? 17 : 13],
      [8, width, 14],
      [19, width + 1, 13],
      [24, width + 2, 10],
      [28, width - 5, 8],
      [29, 6, 6],
    ],
    0.33,
    0.35,
    (p) => T.MathUtils.smoothstep(-p.y, 0, 18),
  )
  cut(chest, shade, [
    [24, 7, 7],
    [33, 5.8, 6],
    [39, 6, 6],
  ])
  if (!woman && !boy) {
    for (const s of [-1, 1]) {
      patch(chest, trim, [s * 7, 28, 7], [s * 18, 24, 8], [s * 13, 26, 7])
      stroke(chest, ink, 0.13, [s * 6, 27, 6], [s * 12, 26, 6.7], [s * 19, 24, 6])
    }
    cut(
      chest,
      coat,
      [
        [25, 8, 8],
        [31, 7, 7],
      ],
      0.24,
    )
    stroke(chest, ink, 0.18, [0, 30, 7.3], [0, 24, 11], [0, 16, 14], [0, 5, 14.5])
    for (let y = 8; y <= 23; y += 5)
      oval(chest, brass, 0, y, 14.1 - Math.max(y - 18, 0) * 0.45, 0.52, 0.52, 0.4, 0.1)
    stroke(
      chest,
      ink,
      0.17,
      [5, 16, 13.5],
      [6, 7, 13.6],
      [10, 5, 12.5],
      [14, 7, 10],
      [14, 16, 10],
      [5, 16, 13.5],
    )
    stroke(chest, brass, 0.45, [8, 18, 13.4], [8, 13, 13.5])
  }
  if (boy) {
    oval(chest, trim, 0, 23, -9, 17, 11, 9)
    cut(chest, coat, [
      [21, 10, 13],
      [24, 15, 13],
      [30, 11, 11],
    ])
    stroke(chest, ink, 0.23, [-13, -12, 11], [-9, -3, 13], [0, -3, 14.5], [9, -3, 13], [13, -12, 11])
    patch(chest, boneWhite, [-6, 4, 14], [-2, 12, 14.8], [0, 8, 14.9], [4, 12, 14], [8, 5, 13])
    stroke(chest, ink, 0.27, [-6, 4, 14], [-2, 12, 14.8], [0, 8, 14.9], [4, 12, 14], [8, 5, 13])
    for (const s of [-1, 1]) stroke(chest, boneWhite, 0.34, [s * 4, 25, 13], [s * 3, 16, 14], [s * 5, 8, 14])
  }
  for (const s of [-1, 1]) {
    if (driver || last || woman) {
      const front = (x, y, z) => [x * s, y, z]
      const color = driver ? trim : last ? 0x392c49 : id === 3 ? 0x582644 : trim
      patch(
        chest,
        color,
        front(5, 15, 15),
        front(9, 29, 8),
        front(driver ? 22 : 14, 25, 7),
        front(driver ? 18 : 8, -18, 14),
        front(4, -18, 18),
        front(4, 1, 19),
      )
      stroke(chest, ink, 0.28, front(10, 28, 9), front(5, 15, 15.2), front(4, 1, 19.1), front(4, -18, 18.15))
      if (driver)
        for (const y of [13, -6])
          stroke(chest, 0xfff489, 1.36, front(5, y, 18.2), front(10, y, 17), front(18, y, 14))
      if (driver) {
        stroke(chest, ink, 0.19, front(5, 0, 19), front(12, 0, 17), front(17, 0, 14))
        if (s < 0) {
          patch(
            chest,
            boneWhite,
            front(6, 6, 18.5),
            front(14, 6, 16.8),
            front(14, 10, 16.8),
            front(6, 10, 18.5),
          )
          stroke(chest, ink, 0.4, front(7, 9, 18.5), front(9, 9, 18), front(13, 9, 17.3))
          stroke(chest, ink, 0.18, front(10, 7.5, 18), front(11, 7.5, 17.8), front(13, 7.5, 17.3))
        }
      }
      if (last) patch(chest, trim, front(1, 9, 15), front(8, 34, 9), front(19, 28, 10))
    }
    // Legs, shoes and trouser creases.
    const leg = joint(pelvis, 9 * s, 0, 0),
      knee = joint(leg, 0, -43, 0),
      foot = joint(knee, 0, -40, 0)
    legs.push({ leg, knee, foot, s })
    const pants = robe ? coat : driver ? 0x344062 : 0x332e4d
    if (!robe)
      cut(leg, pants, [
        [-45, 7, 8],
        [-39, 8, 8],
        [-18, 9, 10],
        [-7, 10, 11],
        [1, 9, 10],
      ])
    cut(
      knee,
      pants,
      robe
        ? [
            [-42, 5, 6],
            [-40, 5, 6],
            [-26, 4, 4],
          ]
        : [
            [-42, 7, 7],
            [-40, 8, 8],
            [-37, 7, 6],
            [-33, 7.6, 8],
            [-30, 7, 7],
            [-13, 7.8, 8, -1],
            [0, 7.3, 8],
            [4, 7, 7],
          ],
    )
    cut(foot, boy ? boneWhite : ink, [
      [-7.8, 6, 13, 6],
      [-5, 6.5, 14, 6],
      [-2, 6, 14, 6],
      [0, 6, 12, 4],
      [4, 5, 8],
      [7, 5, 6],
    ])
    cut(
      foot,
      0x463851,
      [
        [-8, 6.25, 13.6, 6],
        [-6, 6.75, 14.4, 6],
      ],
      0.18,
    )
    for (let z = 8; z <= 12; z += 2)
      stroke(
        foot,
        trim,
        0.25,
        [-4, 2 - (z - 8) * 0.5, z],
        [0, 3 - (z - 8) * 0.5, z],
        [4, 2 - (z - 8) * 0.5, z],
      )
    const arm = joint(chest, s * (width + 1), 21, 0),
      elbow = joint(arm, 0, -31, 0),
      wrist = joint(elbow, 0, -25, 0)
    arms.push({ arm, elbow, wrist, s })
    cut(
      arm,
      coat,
      [
        [-33, 6.5, 7],
        [-30, 7.5, 8],
        [-27, 6.5, 7],
        [-19, 7.5, 8.5],
        [-9, 7.2, 8.5],
        [0, 8, 9],
        [4, 6, 7],
        [6, 3, 4],
      ],
      0.29,
      0.3,
    )
    cut(
      elbow,
      coat,
      [
        [-24, 5, 5],
        [-20, 5.6, 6],
        [-18, 6.8, 7.4],
        [-15, 5.9, 6.5],
        [-7, 7.1, 8],
        [0, 7, 7.5],
        [3, 6, 6],
      ],
      0.22,
      0.28,
      (p) => T.MathUtils.smoothstep(p.y, -4, 4) * 0.7,
    )
    cut(
      elbow,
      boy || woman ? trim : coat,
      [
        [-26, 5, 5],
        [-21, 5.8, 5.8],
      ],
      0.19,
    )
    patch(arm, trim, [s * 6, -25, 4], [s * 7, -20, 4], [s * 7.2, -18, 3])
    stroke(arm, ink, 0.13, [s * 4, -27, 5.6], [s * 5, -25, 6], [s * 7, -24, 3])
    stroke(arm, ink, 0.14, [s * 6, -26, 4], [s * 7, -25, 2], [s * 7.3, -25, 0])
    stroke(elbow, ink, 0.18, [s * 5, -13, 4], [s * 6, -16, 2], [s * 6.7, -17, -3])
    oval(elbow, brass, s * 5.5, -23.5, 0, 0.45, 0.68, 0.68, 0.08)
    cut(
      wrist,
      tone,
      [
        [-10, 1.9, 3.7, 1, -s],
        [-7, 2.2, 4.5, 1],
        [-4, 2.5, 4.6, 1],
        [1, 2.8, 3.6],
        [3, 3, 3.5],
      ],
      0.18,
    )
    const fingers = joint(wrist, -s, -8, 0)
    arms.at(-1).fingers = fingers
    for (let k = 0; k < 4; k++) {
      const z = k * 2 - 2,
        h = [5.4, 6.8, 7.4, 6.4][k]
      cut(
        fingers,
        tone,
        [
          [-1 - h, 0.69, 0.78, z, -s * 2],
          [1 - h, 0.91, 1, z, -s * 1.5],
          [-1, 1, 1.1, z, 0],
          [1, 1, 1.2, z, s],
        ],
        0.11,
        0,
        null,
        8,
      )
    }
    oval(wrist, tone, -s * 1.8, -7, 5, 1.6, 4.5, 1.55, 0.13, -s * 0.46)
  }
  // Facial planes. The jaw, brow and cheek are distinct profiles. Ink strokes
  // and lid geometry follow the curvature of the face rather than billboards.
  const jaw = woman ? 5.5 : driver ? 7.8 : boy ? 6 : 7,
    hw = driver ? 10.8 : woman ? 9.7 : 10
  cut(
    head,
    tone,
    [
      [-11.7, 3, 4, 5.3],
      [-10, jaw, 7, 3],
      [-8, jaw + 1, 8, 2.7],
      [-5, hw - 1, 9.8, 1],
      [-1, hw, 11.4, 0.2],
      [1, hw, 11.1],
      [3, hw, 10.8],
      [4.5, hw, 11.6],
      [7, hw - 0.1, 11.8],
      [11, 8.5, 10.5],
      [13.5, 5, 7],
      [14, 2, 3],
    ],
    0.24,
    0,
    null,
    32,
  )
  if (elder || id === 0 || last) {
    const depth = elder ? 4 : 1
    cut(
      head,
      last ? ink : hair,
      [
        [-11.5 - depth, 3, 4, 6],
        [-10 - depth * 0.7, jaw - 0.5, 7, 3.6],
        [-8, jaw + 1.3, 8, 3.35],
        [-7, jaw + 1.6, 8, 3.3],
      ],
      0.18,
      0.16,
    )
    patch(head, shade, [-2.6, -7, 11.6], [2.6, -7, 11.6], [0, -8.5, 11.65])
  }
  for (const s of [-1, 1]) {
    const p = (x, y, z) => [x * s, y, z]
    if (!woman) {
      oval(head, tone, s * 9.8, -1, 1, 1.9, 3.25, 1.8, 0.21, -s * 0.18)
      stroke(head, shade, 0.4, p(9.6, 0, 2.8), p(10.8, 0.6, 2.65), p(10.6, -1, 2.8), p(9.8, -2, 2.9))
      if (elder || id === 0 || last) {
        patch(
          head,
          hair,
          p(9, -2, 5.9),
          p(9.2, 2, 5),
          p(9.4, -5, 3),
          p(7.2, -9, 7),
          p(3, -9, 10.5),
          p(5, -6, 9.1),
        )
        const tuft = elder ? 0x75616d : 0x513144
        for (let j = 0; j < 3; j++) {
          const x = 1.5 + j
          stroke(
            head,
            tuft,
            0.12,
            p(x, -8.4, 11.47 - 0.23 * x),
            p(x - 0.3, -9, 11.3 - 0.23 * x),
            p(x - 0.45, -9.7, 11.11 - 0.23 * x),
          )
        }
        stroke(head, hair, 1, p(9, 2, 5), p(9, -3, 5), p(6, -7, 8.9))
      }
    }
    // Small tapered expression lines and lower-lid accents.
    if (elder || driver || last) {
      stroke(head, shade, 0.102, p(6.31, 1.03, 9.25), p(7.2, 0.68, 8.16), p(7.99, 0.45, 7.13))
      stroke(head, shade, 0.095, p(5.97, 0.36, 9.51), p(6.49, 0.04, 9.1), p(7.19, -0.4, 8.31))
    }
    if (id === 0 || driver || elder)
      stroke(head, shade, 0.09, p(4.3, -4, 10.64), p(5.16, -4.71, 9.87), p(5.47, -5.32, 9.61))
    // Eye contour, sclera, iris and glint.
    const eye = joint(head, s * 4, 1.15, 10.2)
    const brow = joint(head, s * 4, 3.9, 10.6)
    const pupil = joint(eye, -s * 0.3, 0, 1.1)
    eyes.push({ eye, brow, pupil, s })
    const ew = [2.35, 2.49, 2.22, 2.56, 2.36, 2.27, 2.36][id]
    const eh = [0.93, 1, 0.8, 1.2, 0.75, 1.07, 0.79][id]
    eye.rotation.z = s * [0.014, -0.06, -0.09, 0.14, 0.007, -0.023, 0.1][id]
    oval(eye, ink, 0, 0.08, 0, ew + 0.36, eh + 0.25, 1.08, 0, s * 0.09)
    oval(eye, last ? 0xfe6746 : boneWhite, 0, 0, 0.2, ew, eh, 1, 0, s * 0.09)
    oval(pupil, ink, 0, 0.13, 0, 1.02, eh + 0.1, 0.28, 0)
    oval(
      pupil,
      last ? 0xffedbe : id === 1 ? 0x9c7b4c : boy ? 0x67524a : id === 3 ? 0x602f2e : 0x8e4c34,
      0,
      0.07,
      0.15,
      0.71,
      eh * 0.79,
      0.25,
      0,
    )
    oval(pupil, ink, 0, 0.14, 0.33, 0.44, 0.63, 0.13, 0)
    oval(pupil, 0xfff8f1, -0.38, 0.38, 0.43, 0.21, 0.21, 0.15, 0)
    stroke(
      eye,
      ink,
      woman ? 0.29 : 0.18,
      p(-ew, 0.02, 1),
      p(-0.3, eh, 1.1),
      p(ew - 0.45, eh * 0.62, 0.85),
      p(ew + 0.8, 0.7, -0.65),
    )
    if (woman) patch(eye, ink, p(1.2, 1.1, 1.11), p(3.7, 1.7, -0.3), p(1.8, 0.42, 1.03))
    stroke(head, shade, 0.14, p(2.3, 0.05, 11.37), p(4, -0.5, 10.99), p(6, -0.14, 9.5), p(7, 0.47, 8.7))
    const bc = elder ? 0x56434b : ink
    stroke(
      brow,
      bc,
      woman ? 0.42 : 0.63,
      p(-2.6, 0, 0.65),
      p(-1, 0.25, 0.58),
      p(1, 0.45, -0.05),
      p(2.4, 0.41, -1.3),
    )
    patch(brow, bc, p(1.6, 1, 0.1), p(3.9, -0.3, -2.8), p(1.6, -0.1, 0.1))
    if (id !== 3 && id !== 1) stroke(head, shade, 0.13, p(7, -1.25, 8.6), p(6, -2, 9.4), p(4.6, -2.55, 10.1))
    if (id === 3) {
      for (let j = 0; j < 9; j++) {
        const x = 3.5 + 0.36 * j,
          y = -2.3 - 0.52 * Math.cos(j * j)
        oval(head, shade, s * x, y, 0.69 + 10.98 * Math.sqrt(1 - (x / 9.55) ** 2), 0.11, 0.11, 0.11, 0)
      }
    }
    if (id === 1 && s < 0) oval(head, ink, s * 5, -2.25, 9.99, 0.23, 0.23, 0.23, 0)
    if (id === 0 || last) {
      stroke(head, shade, 0.09, p(6.7, -1.1, 8.9), p(6, -1.65, 9.52), p(5.2, -1.92, 10.1))
      stroke(head, shade, 0.09, p(6.7, -0.74, 8.94), p(6, -1.3, 9.57), p(5.2, -1.5, 10.11))
    }
    if (elder || driver || last) {
      stroke(head, shade, 0.16, p(6, -1, 9.5), p(4, -1.6, 10.9), p(3, -1.3, 11.2))
      stroke(head, shade, 0.16, p(2.1, -3, 11.2), p(3.7, -4, 10.4), p(4.7, -6.5, 9.45))
      stroke(head, shade, 0.13, p(1, 6.1, 11.8), p(4, 6.2, 11), p(6, 6, 9.5))
    }
    if (boy) {
      const frame = []
      for (let j = 0; j <= 18; j++)
        frame.push(
          p(4.4 + 3.7 * sin((j * PI) / 9), 0.96 + 2.95 * cos((j * PI) / 9), 12.45 - 0.7 * sin((j * PI) / 9)),
        )
      stroke(head, ink, 0.34, ...frame)
      stroke(head, ink, 0.26, p(8, 1.7, 11.6), p(10, 1.7, 6), p(10, 2, 1))
      stroke(head, 0x89b8d7, 0.17, p(5, 3, 12.8), p(6.8, 1.6, 12.4))
    }
  }
  if (boy) stroke(head, ink, 0.3, [-0.71, 1.58, 13], [0, 1.92, 13.2], [0.71, 1.58, 13])
  // Nose, philtrum, lips.
  cut(
    head,
    tone,
    [
      [-3.31, 0.72, 1.1, 11.4],
      [-2.74, 1.97, 1.8, 11.6],
      [-2, 1.55, 2.25, 11.7],
      [0.3, 1, 1.44, 11.35],
      [3, 1.18, 1.15, 10.7],
      [4.3, 1.5, 1, 10.58],
    ],
    0.12,
  )
  stroke(head, shade, 0.2, [0.9, 2, 11.75], [1.2, -0.7, 12.1], [1.58, -2, 12.4])
  stroke(
    head,
    ink,
    0.19,
    [-1.73, -2.67, 12.43],
    [-0.7, -3.17, 12.44],
    [0, -3.38, 12.36],
    [1.07, -3.1, 12.39],
    [1.84, -2.77, 12.38],
  )
  stroke(head, 0xffc99a, 0.11, [-0.7, -1.76, 13.6], [-0.3, -2.21, 13.97], [0.3, -2.19, 13.95])
  if (driver || elder || id === 0) {
    for (const s of [-1, 1]) {
      stroke(
        head,
        hair,
        driver ? 1.15 : 0.69,
        [0, -4.2, 11.96],
        [s * 2, -4.48, 11.6],
        [s * 3.86, -5.1, 10.2],
        [s * 4.84, -6.22, 9.45],
      )
      stroke(head, ink, 0.15, [s * 0.73, -4.33, 12.99], [s * 2, -4.86, 12.48], [s * 3.1, -5.22, 11.8])
    }
  }
  const lip = id === 1 ? 0x951741 : id === 3 ? 0xcf4950 : shade
  stroke(
    head,
    lip,
    0.33,
    [-3.4, -5.88, 10.3],
    [-1, -5.69, 11.08],
    [0, -5.87, 11.18],
    [1, -5.72, 11.08],
    [3.4, -5.9, 10.3],
  )
  oval(mouth, ink, 0, 0, 11.05, 3.27, 0.85, 0.34, 0)
  oval(mouth, 0xffe8c6, 0, 0.36, 11.29, 2.55, 0.31, 0.13, 0)
  oval(mouth, 0xa43644, 0, -0.45, 11.3, 1.55, 0.21, 0.11, 0)
  const rise = [0.2, 0.4, -0.5, -0.2, -0.34, 0.06, 0.62][id]
  stroke(
    head,
    ink,
    0.18,
    [-3.5, -5.84 + rise, 10.26],
    [-1, -6, 11.23],
    [1, -6, 11.23],
    [3.5, -5.85 + rise, 10.25],
  )
  stroke(head, lip, 0.34, [-2, -6.81, 11.14], [0, -7.02, 11.37], [2, -6.82, 11.14])
  if (woman || elder) {
    // Scarf and shemagh drape in separate folds over the shoulders.
    const veil = elder ? -1 : trim
    if (id === 1) {
      for (let j = 0; j < 3; j++)
        stroke(
          head,
          j === 1 ? ink : coat,
          0.2,
          [-9, 6 + j * 0.45, 7.8],
          [-6, 7 + j * 0.4, 10.5],
          [0, 7.4 + j * 0.5, 13.08],
          [6, 7 + j * 0.4, 10.5],
          [9, 6 + j * 0.45, 7.8],
        )
    }
    cut(
      head,
      veil,
      [
        [-17, 14, 9, -5],
        [-11, 12, 8, -5],
        [-1, 12, 10, -5],
        [8, 11.8, 11, -4],
        [12, 10.4, 11, -1],
        [15, 7, 8],
        [16, 2, 3],
      ],
      0.3,
      0.48,
    )
    cut(
      head,
      veil,
      [
        [7, 10.8, 12],
        [11, 11, 13],
        [14.7, 7.9, 10],
        [16, 4, 5],
      ],
      0.24,
    )
    for (const s of [-1, 1]) {
      cut(
        head,
        veil,
        [
          [-17, 4, 8, 1, s * 11],
          [-9, 2.75, 6, 2, s * 10],
          [0, 2, 6, 2, s * 10],
          [8, 2.3, 6, 3, s * 9],
          [11, 2, 6, 1, s * 8],
        ],
        0.24,
        0.28,
      )
      stroke(
        head,
        ink,
        0.19,
        [s * 10, -9, 7.7],
        [s * 9, 1, 7],
        [s * 8, 5, 8.75],
        [s * 4, 7.5, 11.65],
        [0, 7, 12.3],
      )
      if (woman) stroke(head, veil, 1.53, [s * 10, 3, 6.6], [s * 8, 6, 8.6], [s * 5, 8, 11], [0, 8.5, 11.6])
    }
    if (woman) {
      cut(
        chest,
        trim,
        [
          [14, 5, 4, 11],
          [20, 14, 10, 6],
          [25, 17, 14, 2],
          [29, 14, 13, 2],
          [34, 11, 10, 2],
        ],
        0.27,
        0.52,
      )
      stroke(chest, ink, 0.31, [-13, 25, 11], [0, 21, 16.7], [12, 27, 12])
      stroke(chest, coat, 0.4, [-12, 27, 11], [0, 23, 16.6], [11, 28, 12])
      oval(chest, brass, 7, 23, 15, 1.4, 1.4, 0.53)
    } else
      for (const y of [9, 11])
        piece(
          head,
          ink,
          new T.TorusGeometry(11.5, 1, 6, 28)
            .rotateX(PI / 2)
            .scale(1, 1, 1.18)
            .translate(0, y, 0),
        )
  } else {
    cut(
      head,
      hair,
      [
        [5, 10, 11, -1],
        [8, 10.7, 12.1, -0.5],
        [12, 9.4, 11],
        [15, 5, 6],
      ],
      0.21,
    )
    cut(
      head,
      hair,
      [
        [-4, 8, 6, -6],
        [1, 10.3, 8, -5],
        [8, 10.5, 10, -3],
      ],
      0.23,
    )
    if (id === 0) {
      cut(
        head,
        boneWhite,
        [
          [7, 10.8, 12.4],
          [8, 11, 12.6],
          [12, 10.7, 12.2],
          [14, 9, 10],
          [15.6, 5, 7],
        ],
        0.18,
      )
      cut(
        head,
        trim,
        [
          [8, 11.15, 12.7],
          [8.7, 11.1, 12.65],
        ],
        0,
      )
      for (let j = 0; j < 28; j++)
        stroke(
          head,
          trim,
          0.15,
          [10.98 * sin((j * PI) / 14), 9.5, 12.6 * cos((j * PI) / 14)],
          [10.81 * sin((j * PI) / 14 + 0.07), 11.5, 12.4 * cos((j * PI) / 14 + 0.07)],
        )
    }
    if (boy)
      for (let j = 0; j < 28; j++) {
        const a = j * 2.4,
          h = j * 0.44 + 5,
          r = 10.5 * Math.sqrt(1 - ((h - 5) / 13) ** 2)
        oval(head, j % 3 ? hair : 0x392038, sin(a) * r, h, cos(a) * r * 1.14, 3.8, 3.6, 3.44, 0.18)
        if (cos(a) > 0)
          stroke(
            head,
            0x6a3e56,
            0.23,
            [sin(a) * r - 2.6, h + 0.5, cos(a) * r * 1.14 + 2.5],
            [sin(a) * r - 1.8, h + 1.5, cos(a) * r * 1.14 + 2.85],
            [sin(a) * r - 0.55, h + 2, cos(a) * r * 1.14 + 2.9],
          )
      }
    if (driver || last) {
      cut(
        head,
        coat,
        [
          [5.7, 11, 13],
          [7, 11.5, 13.5],
          [last ? 17 : 12, last ? 10 : 10, last ? 11 : 12],
          [last ? 18 : 15, last ? 9 : 6, last ? 10 : 6],
        ],
        0.26,
      )
      cut(
        head,
        trim,
        [
          [6, 11.5, 13.3],
          [8, 11.6, 13.6],
        ],
        0.14,
      )
      oval(head, coat, 0, 6, last ? 0 : 12, last ? 18 : 10, 0.67, last ? 20 : 9, 0.23)
      if (driver) stroke(head, boneWhite, 0.54, [-3, 9, 13], [-1, 11, 12], [1, 10, 12.7], [3, 12, 11.7])
    }
  }
  const hand = joint(arms[0].wrist, 6, -10, 2)
  hand.rotation.x = PI / 2
  const meshGeo = new T.BufferGeometry()
  for (const [name, data, count] of [
    ['position', pos, 3],
    ['normal', nrm, 3],
    ['color', col, 3],
    ['skinIndex', skin, 4],
    ['skinWeight', weight, 4],
    ['pen', pen, 1],
  ]) {
    meshGeo.setAttribute(
      name,
      name === 'skinIndex'
        ? new T.Uint16BufferAttribute(data, count)
        : new T.Float32BufferAttribute(data, count),
    )
  }
  meshGeo.setIndex(indices)
  root.updateMatrixWorld(true)
  const skeleton = new T.Skeleton(bones)
  for (const mat of [line, paint]) {
    const suit = new T.SkinnedMesh(meshGeo, mat)
    root.add(suit)
    suit.bind(skeleton)
    suit.boundingSphere = new T.Sphere(new V(0, 90, 0), 125)
  }
  const shadow = new T.Mesh(shadowGeometry, shadowMaterial)
  shadow.rotation.x = -PI / 2
  shadow.position.set(0, 1.25, 1)
  root.add(shadow)
  root.scale.setScalar(size * 0.01)
  // Child product models are authored in metres, regardless of wearer.
  hand.scale.setScalar(100 / size)
  let glance = 0,
    t = 0,
    step = 0,
    blink = 1.4 + id * 0.24,
    walk = 0,
    talk = 0,
    turn = 0,
    angry = 0,
    afraid = 0,
    reach = 0,
    hold = 0,
    focus = 0
  function update(dt, { action = 'idle', speed = 0, talking = false, look = 0, mood = 'normal' } = {}) {
    t += dt
    const ease = (x, y, k = 8) => T.MathUtils.damp(x, +y, k, dt)
    walk = ease(walk, Math.min(speed / 0.75, 1))
    talk = ease(talk, talking, 18)
    if (t > blink + 0.22) blink = t + 2.6 + sin(t * 7) + id * 0.12
    turn = ease(turn, T.MathUtils.clamp(look, -1.1, 1.1))
    angry = ease(angry, mood === 'angry')
    afraid = ease(afraid, mood === 'scared')
    reach = ease(reach, action === 'pick' || action === 'pay', 5)
    hold = ease(hold, action === 'carry')
    focus = ease(focus, action === 'watch' || action === 'wait', 4)
    const breath = sin(t * (1.95 + id * 0.07)),
      sway = sin(t * 1.4 + id)
    const stride = robe ? 0.48 : 0.61
    step = (step + (dt * speed) / (stride * size)) % 2
    const gait = cos(step * PI) * walk
    // Compress the pelvis arc to keep the stance foot planted during weight transfer.
    const span = 100 * stride * walk
    const planted = (0.5 - (step % 1)) * span
    pelvis.position.y = 8 + Math.sqrt(83 ** 2 - planted ** 2) - 0.45 * walk - 0.55 * angry
    pelvis.position.x = 1.94 * sin(step * PI) * walk + sway * 0.8 * (1 - walk)
    pelvis.rotation.y = -0.1 * gait
    chest.rotation.set(
      0.045 * walk + 0.016 * breath + 0.095 * reach + 0.09 * angry - 0.055 * afraid,
      0.2 * gait + 0.17 * turn + 0.03 * sway + 0.18 * reach,
      0.018 * sway,
    )
    chest.position.y = 25 + 0.28 * breath
    skirt.rotation.x = -0.015 * walk + 0.015 * sin(step * PI * 2) * walk
    hem.scale.z = 1 + walk * 0.31 + 0.31 * gait * gait
    skirt.rotation.z = 0.035 * gait
    head.rotation.set(
      0.034 * sin(t * 2) +
        0.28 * reach -
        0.044 * walk +
        0.115 * angry -
        0.124 * afraid +
        0.032 * talk * sin(t * 6 + id),
      turn * 0.78 + 0.074 * sway + (1 - talk) * focus * 0.095 * sin(t * 1.48 + id) - 0.135 * reach,
      0.038 * sin(t * 1.53 + id) +
        talk * 0.052 +
        0.12 * focus * (last ? 1 : 0) +
        0.058 * talk * sin(t * 2.8 + id),
    )
    const jawOpen =
      talk * (0.66 + 0.34 * sin(t * 4.8)) * Math.abs(sin(t * 14) + 0.32 * sin(t * 23) + 0.15 * sin(t * 9))
    mouth.scale.x = 1 + 0.16 * jawOpen - 0.08 * angry
    mouth.scale.y = 0.09 + jawOpen + 0.35 * afraid
    mouth.position.y = -6.12 - 0.39 * jawOpen
    glance = ease(glance, last ? 0 : Math.round(sin(t * 2 + id)) * (1 - 0.8 * talk), 15)
    for (const { eye, brow, pupil, s } of eyes) {
      eye.scale.y =
        (1 - 0.88 * Math.max(0, 1 - Math.abs(t - blink - 0.1) * 10)) * (1 + 0.19 * afraid - 0.21 * angry)
      pupil.position.x = -s * 0.3 + 0.37 * turn + 0.16 * glance
      pupil.position.y = -0.18 * reach - 0.14 * focus * (sin(t * 1.9 + id) > 0.58 ? 1 : 0)
      brow.rotation.z =
        s *
        ([-0.03, -0.13, 0.035, 0.04, -0.18, 0.08, 0.12][id] +
          0.29 * angry -
          0.22 * afraid +
          talk * 0.085 * sin(t * 5 + s))
      brow.position.y =
        3.86 + 0.15 * breath + 0.49 * afraid - 0.48 * angry + 0.27 * talk * (sin(t * 5 + s) + 1)
    }
    for (const { arm, elbow, wrist, fingers, s } of arms) {
      const show = s === -1 ? reach : 0,
        grip = s === -1 ? hold : 0,
        gesture = s === 1 ? talk : 0
      arm.rotation.set(
        +0.32 * s * gait * (1 - show - grip) -
          0.95 * show -
          0.29 * grip -
          0.3 * gesture -
          0.1 * afraid +
          0.027 * sway,
        0.08 * s,
        s * (0.156 + 0.019 * breath + 0.18 * gesture + 0.15 * afraid),
      )
      elbow.rotation.set(
        -0.17 -
          0.063 * breath -
          0.22 * walk -
          0.52 * show -
          1.25 * grip -
          gesture * (0.49 + 0.36 * sin(t * 4)) -
          0.45 * angry,
        -s * (0.12 + 0.33 * grip),
        -s * (0.19 * show + 0.09 * grip + 0.13 + 0.11 * angry),
      )
      fingers.rotation.z = -s * (0.14 + 0.72 * grip + 0.39 * angry + 0.28 * show - 0.15 * gesture)
      wrist.rotation.set(0.06 * breath + 0.27 * show, 0.1 * s + s * 0.51 * gesture, -s * 0.06)
    }
    for (const { leg, knee, foot, s } of legs) {
      // Two-link IK with a cubic swing. At heel contact and toe-off, velocity
      // is the inverse of root motion and vertical velocity is zero.
      const f = (step + (s < 0 ? 1 : 0)) % 2,
        u = Math.max(0, f - 1)
      const z =
        span * (f < 1 ? 0.5 - f : -0.5 - u + 6 * u * u - 4 * u * u * u) + s * 9 * sin(pelvis.rotation.y)
      const y = pelvis.position.y - 8 - walk * (robe ? 6 : 9) * sin(u * PI) ** 2
      const d = Math.min(Math.hypot(z, y), 83)
      const bend = Math.acos((d * d - 43 ** 2 - 40 ** 2) / (2 * 43 * 40))
      leg.rotation.x = -Math.atan2(z, y) - Math.atan2(40 * sin(bend), 43 + 40 * cos(bend))
      knee.rotation.x = bend
      foot.rotation.x = -leg.rotation.x - bend + 0.21 * walk * sin(u * PI * 2) * sin(u * PI)
    }
  }
  update(0)
  return {
    root,
    hand,
    update,
    dispose() {
      meshGeo.dispose()
      skeleton.dispose()
      root.removeFromParent()
    },
  }
}
