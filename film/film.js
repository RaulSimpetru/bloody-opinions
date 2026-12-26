// The film about Bloody Opinions. draw(c, t) paints the moment t (seconds) and nothing is kept between frames, so they can be made in any order.
export const W = 1920, H = 1080, LENGTH = 63
// When the maker's mark (made-by.webm, from the rcs-mark project) starts; render.ts lays it over the pictures.
export const MARK = 56.6
// The first scene got longer: all other scenes count their time without these seconds. SAID and MARK are real times.
export const GAP = 5
export const SAID = { many: 0.9, each: 3.7, answer: 5.9, forget: 8.1, this: 12.3, asks: 17.4, words: 19.8, white: 22.6, next: 25.6, race: 29.2, look: 33, change: 37.2, all: 44, blood: 49.3, end: 55.3, raul: 57.3 }
const PAPER = [17, 17, 17], INK = [234, 234, 234], GREY = [68, 68, 68], WORD = [147, 147, 147], RED = [255, 90, 102]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, x) => a + (b - a) * x
const part = (t, from, long) => clamp((t - from) / long)
const out = x => x >= 1 ? 1 : 1 - 2 ** (-10 * x), soft = x => x * x * (3 - 2 * x), inOut = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2
const chance = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
// Colours mix as light does, like in the app.
const light = v => (v / 255) ** 2.2, blend = (a, b, x) => a.map((v, i) => 255 * mix(light(v), light(b[i]), x) ** (1 / 2.2)), css = (k, a = 1) => `rgba(${k.map(Math.round)},${a})`

let c
const font = (size, bold) => { c.font = `${bold ? 700 : 400} ${size}px "Helvetica Neue"` }
const faded = (a, f) => { if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a); f(); c.restore() }
function say(s, x, y, size, color, { bold = false, align = 'left' } = {}) { font(size, bold); c.fillStyle = css(color); c.textAlign = align; c.fillText(s, x, y); c.textAlign = 'left' }

/** The app's bend from (x, y) down to (u, v), as far as k, from one colour to another by height. */
function bend(x, y, u, v, k, from, to, w = 20) {
  if (k <= 0) return
  const m = (y + v) / 2, g = c.createLinearGradient(0, y, 0, v)
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, css(blend(from, to, soft(i / 8))))
  c.strokeStyle = g; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y)
  for (let i = 1; i <= 60; i++) { const s = i / 60 * k, n = 1 - s; c.lineTo(n * n * n * x + 3 * n * n * s * x + 3 * n * s * s * u + s * s * s * u, n * n * n * y + 3 * n * n * s * m + 3 * n * s * s * m + s * s * s * v) }
  c.stroke()
}
function pill(x, y, w, h, fill, edge) { c.beginPath(); c.roundRect(x - w / 2, y, w, h, h / 2); if (fill) { c.fillStyle = fill; c.fill() } if (edge) { c.strokeStyle = edge; c.lineWidth = 5; c.stroke() } }

// The tree. An option is [label, x]; `picks` are the moments an answer comes in, and which option it takes.
const DROP = 190, TALL = 92, SIZE = 34
const TREE = [
  { x: 0, y: 0, ask: 12.5, q: ['Where is', 'the data kept?'], o: [['Files', -470], ['SQLite', 0], ['Cloud', 470]], picks: [[17.4, 1]] },
  { x: 0, y: 420, from: [0, 1], ask: 20.7, q: ['How do we', 'back it up?'], o: [['Each Night', -320], ['Each Week', 320]], picks: [[22.4, 0]] },
  { x: -320, y: 840, from: [1, 0], ask: 26.6, q: ['Who can', 'write to it?'], o: [['One Agent', -640], ['All Agents', 60]], picks: [[29.9, 0], [35.0, 1]] },
  { x: -640, y: 1260, from: [2, 0], ask: 30.4, q: ['Which one?'], o: [['Claude', -860], ['Codex', -430]], picks: [[31.4, 0]] },
  { x: 60, y: 1260, from: [2, 1], ask: 36.4, q: ['What if two', 'write at once?'], o: [['One Waits', 60], ['Both Write', 470]], picks: [[37.7, 0]] },
]
// What the project becomes later: more questions of its own beside the first one, seen from far away.
;[-2550, -1650, 1300, 2200].forEach((x, i) => {
  let right = i % 2
  for (let n = 0; n < 3; n++) {
    const at = 38.9 + i * .12 + n * 1.08, k = (n + right) % 2
    TREE.push({ x, y: n * 420, from: n ? [TREE.length - 1, (n - 1 + right) % 2] : null, ask: at, q: [], o: [['', x - 240], ['', x + 240]], picks: [[at + .5, k]] }); x += k ? 240 : -240
  }
})
/** How white an option is, and how red, at t. */
function state(d, k, t) {
  let white = 0
  for (const [at, which] of d.picks) white = mix(white, which == k ? 1 : 0, soft(part(t, at, .6)))
  return { white, red: 1 - soft(part(t, d.picks[0][0], .5)) }
}
function fork(d, t) {
  if (t < d.ask) return
  const p = d.from && TREE[d.from[0]], came = d.from ? state(p, d.from[1], t).white : 1
  if (p) {
    const top = d.y - 420 + DROP + TALL, start = blend(GREY, INK, came)
    bend(d.x, top - mix(-10, 6, came), d.x, d.y, soft(part(t, d.ask, .45)), start, INK)
  } else bend(0, -650, d.x, 0, soft(part(t, d.ask - .5, .7)), INK, INK)
  const go = d.ask + (p ? .35 : .15)
  faded(part(t, go, .5), () => d.q.forEach((s, i) => say(s, d.x + 42, d.y - 62 + (i - (d.q.length - 1) / 2) * 42, 36, WORD)))
  const all = d.o.map(([label, x], k) => ({ label, x, k, ...state(d, k, t) })).sort((a, b) => a.white - b.white)
  for (const o of all) { const end = blend(blend(GREY, INK, o.white), RED, o.red); bend(d.x, d.y, o.x, d.y + DROP - mix(14, 0, Math.max(o.white, o.red)), soft(part(t, go + o.k * .08, .7)), INK, end) }
  for (const o of all) faded(part(t, go + .6 + o.k * .08, .3), () => {
    font(SIZE, true); const w = o.label ? c.measureText(o.label).width + 88 : 210, y = d.y + DROP
    faded(Math.max(o.red, o.white), () => pill(o.x, y, w, TALL, css(blend(PAPER, INK, o.white)), css(blend(INK, RED, o.red))))
    const color = blend(blend(WORD, PAPER, o.white), RED, o.red)
    if (o.label) say(o.label, o.x, y + 58 - 8 * (1 - Math.max(o.white, o.red)), SIZE, color, { bold: true, align: 'center' })
    else if (o.white < .5) faded(.5, () => pill(o.x, y + 30, 120, 16, css(GREY)))
  })
}
// Where the camera looks (the middle of the picture) and how near it is.
const SHOTS = [[0, 0, 60, 1.25], [18.8, 0, 60, 1.25], [20.6, 0, 430, 1.15], [22.8, 0, 430, 1.15], [24.4, -200, 760, 1.1], [29, -200, 860, 1.1], [30.8, -330, 1210, 1.0], [38.8, -330, 1210, 1.0], [41.8, -175, 390, .325], [44, -175, 390, .315]]
function camera(t) { let i = SHOTS.findLastIndex(s => t >= s[0]); const a = SHOTS[i], b = SHOTS[i + 1] ?? a, k = b == a ? 0 : inOut(part(t, a[0], b[0] - a[0])); return [mix(a[1], b[1], k), mix(a[2], b[2], k), Math.exp(mix(Math.log(a[3]), Math.log(b[3]), k))] }

/** What the user types, at the foot of the picture. */
function typed(t, s, at, leave) {
  if (t < at - .3 || t > leave + .4) return
  faded(part(t, at - .3, .3) * (1 - part(t, leave, .4)), () => {
    font(46); const all = c.measureText(s).width + 110, x = W / 2 - all / 2, n = Math.floor(clamp((t - at) * 26, 0, s.length))
    pill(W / 2, 930, all, 96, css([34, 34, 34]))
    say(s.slice(0, n), x + 55, 994, 46, INK); if (n < s.length || (t * 2 % 1) < .5) { c.fillStyle = css(INK); c.fillRect(x + 58 + c.measureText(s.slice(0, n)).width, 952, 4, 52) }
  })
}
function tree(t) {
  const [x, y, z] = camera(t)
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-x, -y); TREE.forEach(d => fork(d, t))
  faded(part(t, 39.1, .4), () => { pill(0, -790, 560, 170, css(INK)); say('My App', 0, -678, 84, PAPER, { bold: true, align: 'center' }) })
  // The old words stay beside the changed answer.
  faded(part(t, 36, .5) * (1 - part(t, 38.6, .6)), () => { say('Before: “only one”', -760, 1080, 32, WORD, { align: 'right' }) })
  c.restore()
  typed(t, 'sqlite, keep it simple', 15, 18.3)
  typed(t, 'every night is fine', 21.5, 22.9)
  typed(t, 'only one', 29.4, 30.3)
  typed(t, 'no, all of them. i use both', 33.4, 36)
}
/** 24 agents write at one moment. One gets in, 23 bounce off. */
export const RACE = 26.3
function race(t) {
  if (t < 24 || t > 30) return
  const [x, y, z] = camera(t), gx = W / 2 + (-320 - x) * z, gy = H / 2 + (840 - DROP + 40 - y) * z
  for (let i = 0; i < 24; i++) {
    const a = (.02 + .96 * i / 23) * Math.PI, far = i % 2 ? 1 : .84, sx = gx + Math.cos(a) * 1150 * far, sy = gy + Math.sin(a) * 640 * far, one = i == 13
    const hx = gx + Math.cos(a) * 190, hy = gy + Math.sin(a) * 120, show = out(part(t, 24.3 + i * .03, .5))
    const k = part(t, 25.3, RACE - 25.3) ** 2, back = out(part(t, RACE + .02 * (i % 5), 1.2)), hold = .42
    const at = one ? [mix(mix(sx, gx, hold), gx, k), mix(mix(sy, gy, hold), gy, k)] : [mix(mix(mix(sx, gx, hold), hx, k), mix(sx, gx, .02), back), mix(mix(mix(sy, gy, hold), hy, k), mix(sy, gy, .02), back)]
    const color = one ? INK : blend(RED, GREY, back)
    faded(show * (one ? 1 - part(t, RACE, .1) : 1 - part(t, 29.2, .5)), () => { c.fillStyle = css(one ? INK : color); c.beginPath(); c.arc(...at, one ? 17 : 13, 0, 7); c.fill() })
  }
  const go = 1 - part(t, 29.2, .4), line = (s, at, y, k) => faded(out(part(t, at, .5)) * go, () => say(s, 90, y, 66, k, { bold: true }))
  line('24 Agents at Once', 24.5, 130, INK); line('1 Gets In', RACE + .1, 214, INK); line('23 Look Again', 28.1, 298, WORD)
}

// Before the app: the same questions, spread over many windows.
const ASKS = ['Which port?', 'Keep the old file?', 'SQLite or cloud?', 'Can I delete this?', 'Which name?', 'Test it now?', 'Red or grey?', 'Which branch?', 'Back it up?', 'Try again?', 'Which licence?', 'Is this right?']
const ANSWERS = ['8080', 'No', 'SQLite', 'Yes', 'Opinions', 'Yes', 'Both', 'Main', 'Each Night', 'Once', 'MIT', 'Almost']
function windows(t) {
  const fly = inOut(part(t, 6.1 + GAP, .9))
  for (let i = 0; i < 12; i++) {
    const w = 440, h = 310, x = 50 + (i % 4) * 460, y = 45 + Math.floor(i / 4) * 340, at = .1 + chance(i) * .8, ask = 3.5 + (i * 5 % 12) * .13
    faded(out(part(t, at, .5)) * (1 - part(t, 5.9 + GAP, .5)), () => {
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 22); c.fillStyle = css([26, 26, 26]); c.fill(); c.clip()
      const run = (t - at) * (2.2 + 2.2 * chance(i + 40)), dim = 1 - .75 * part(t, ask, .4)
      for (let n = Math.max(0, Math.floor(run) - 9); n <= run; n++) {
        const from = Math.max(run - 7.2, 0), ly = y + 34 + (n - from) * 36, grow = n + 1 > run ? run - n : 1, long = 90 + 270 * chance(n * 7 + i * 31)
        faded(dim, () => { c.fillStyle = css(chance(n * 3 + i) > .8 ? [120, 120, 120] : GREY); c.beginPath(); c.roundRect(x + 30, ly, Math.max(12, long * grow), 12, 6); c.fill() })
      }
      c.restore()
    })
    // Your answer comes in under the question. Later it is gone, and the question is still there.
    const told = 5.8 + (i * 5 % 12) * .12, gone = part(t, 8.3 + (i * 7 % 12) * .13, .6)
    faded(out(part(t, told, .3)) * (1 - part(t, 5.9 + GAP, .3)), () => {
      font(32, true); const wide = c.measureText(ANSWERS[i]).width + 60, at = y + h / 2 + 58
      faded(1 - gone, () => { pill(x + w / 2, at, wide, 66, css(INK)); say(ANSWERS[i], x + w / 2, at + 44, 32, PAPER, { bold: true, align: 'center' }) })
      faded(gone, () => pill(x + w / 2, at, wide, 66, null, css(GREY)))
    })
    faded(part(t, ask, .15) * (1 - part(t, 6.9 + GAP, .1)), () => {
      font(32, true); const pop = 1 + .25 * Math.exp(-(t - ask) * 9), wide = mix(c.measureText(ASKS[i]).width + 66, 20, fly), tall = mix(78, 20, fly)
      const px = mix(x + w / 2, W / 2, fly), py = mix(y + h / 2, 330, fly)
      c.save(); c.translate(px, py); c.scale(pop, pop); pill(0, -tall / 2, wide, tall, css(blend(PAPER, RED, fly)), css(RED)); faded(1 - fly * 3, () => say(ASKS[i], 0, 11, 32, RED, { bold: true, align: 'center' })); c.restore()
    })
  }
}
/** The logo: one line comes down and splits, into red and into grey. */
function logo(t, at, s, x, y) {
  const down = soft(part(t, at, .35)), k = soft(part(t, at + .3, .7)); if (down <= 0) return
  c.save(); c.translate(x, y); c.scale(s, s)
  const half = (u, to) => bend(50, 34, u, 79, k, INK, to, 11)
  half(73, [124, 124, 124]); half(27, RED); c.strokeStyle = css(INK); c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(50, 20); c.lineTo(50, 20 + 14 * down); c.stroke(); c.restore()
}
// Fades the whole picture, so lines that cross do not show through each other.
const cover = a => faded(a, () => { c.fillStyle = css(PAPER); c.fillRect(0, 0, W, H) })
function title(t) {
  {
    logo(t, 6.9, 5, W / 2 - 250, 230)
    faded(part(t, 7.4, .5), () => say('Bloody Opinions', W / 2, 830, 150, INK, { bold: true, align: 'center' }))
    faded(part(t, 9.2, .5), () => say('Every Answer in One Tree', W / 2, 920, 48, WORD, { align: 'center' }))
  }
  cover(part(t, 11.4, .4))
}
// Measured on 26 December 2026 (M-series Mac): the size of the app; `footprint` 17 s after the start (181 MB in the first seconds, 142 MB while lines move, 68 MB just after);
// the middle of 20 runs of `opinions tree` on 16 decisions.
const NUMBERS = [['6.4 MB', 'App Size'], ['49 MB', 'Memory at Rest'], ['8 ms', 'To Read a Tree']]
// Blood has its own look, the one of the bleed film: black, red serif capitals that glow, and drips that run down.
const HOT = '#ff3a29', serif = size => { c.font = `600 ${size}px Title`; c.fontStretch = 'extra-condensed' }
function drip(t, x, y, at, far, w, long) {
  const a = part(t, at, long); if (a <= 0) return
  const end = y + far * (1 - (1 - a) ** 2.2), r = w * (.62 + .3 * a), near = Math.max(y, end - r * 3), neck = y + Math.min(40, end - y)
  c.beginPath(); c.moveTo(x - w * 1.5, y); c.quadraticCurveTo(x - w * .5, y + 6, x - w * .42, neck); c.lineTo(x - w * .34, near); c.quadraticCurveTo(x - w * .4, end - r, x - r, end)
  c.arc(x, end, r, Math.PI, 0, true); c.quadraticCurveTo(x + w * .4, end - r, x + w * .34, near); c.lineTo(x + w * .42, neck); c.quadraticCurveTo(x + w * .5, y + 6, x + w * 1.5, y); c.fill()
}
function written(t) {
  const s = 'WRITTEN IN BLOOD', size = 192, y = 390; serif(size); c.fillStyle = HOT
  const left = (W - c.measureText(s).width) / 2, at = i => left + c.measureText(s.slice(0, i + 1)).width - c.measureText(s[i]).width
  // [letter, how far its stem is from its left side, start, length, width, number]
  const drips = [[1, 47, 45.0, 250, 15, 0], [8, 48, 45.35, 250, 15, 1], [15, 47, 45.7, 250, 15, 2], [4, 60, 45.5, 95, 11], [11, 47, 45.2, 130, 13], [6, 40, 46, 60, 9]]
  for (let i = 0; i < s.length; i++) {
    const up = out(part(t, 43.95 + i * .035, .7)); if (up <= 0) continue
    c.save(); c.beginPath(); c.rect(0, y - size, W, size * 1.28); c.clip(); c.globalAlpha = clamp(up * 3); c.fillText(s[i], at(i), y + size * 1.25 * (1 - up)); c.restore()
  }
  for (const [i, dx, from, far, w, n] of drips) {
    const x = at(i) + dx * size / 250; drip(t, x, y - 5, from, far, w, n === undefined ? 2.6 : 1.3); if (n === undefined) continue
    faded(out(part(t, from + .75, .5)), () => { c.textAlign = 'center'; serif(160); c.fillText(NUMBERS[n][0], x, 815); c.font = '500 32px Mono'; c.fontStretch = 'normal'; c.fillText(NUMBERS[n][1].toUpperCase(), x, 885) })
  }
}
let ink, small
function blood(t) {
  const to = c, w = to.canvas.width, h = to.canvas.height, layer = (w, h) => new OffscreenCanvas(w, h).getContext('2d')
  ink ??= layer(w, h); small ??= layer(W / 4, H / 4)
  c = ink; c.reset(); c.scale(w / W, h / H); written(t); c = to
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H)
  const g = c.createRadialGradient(W / 2, 480, 0, W / 2, 480, 1000); g.addColorStop(0, 'rgba(190,10,14,.16)'); g.addColorStop(.5, 'rgba(120,4,8,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H)
  c.save(); c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = 'lighter'
  for (const [r, a] of [[2, .5], [8, .5], [28, .45]]) { small.globalCompositeOperation = 'copy'; small.filter = `blur(${r}px)`; small.imageSmoothingQuality = 'high'; small.drawImage(ink.canvas, 0, 0, W / 4, H / 4); c.globalAlpha = a; c.drawImage(small.canvas, 0, 0, W, H) }
  c.restore(); c.drawImage(ink.canvas, 0, 0, W, H)
  cover(1 - part(t, 43.9, .3)); cover(part(t, 49.2, .5))
}
export async function fonts() {
  for (const [name, url, more] of [['Title', 'fonts/notoserif.ttf', { weight: '100 900', stretch: '62.5% 100%' }], ['Mono', 'fonts/openmono-brand-500.woff2', { weight: '500' }]]) { const f = new FontFace(name, `url(${url})`, more); await f.load(); document.fonts.add(f) }
}
export function draw(to, real) {
  const t = real < 5.7 ? real : Math.max(5.7, real - GAP)
  c = to; c.setTransform(c.canvas.width / W, 0, 0, c.canvas.width / W, 0, 0); c.globalAlpha = 1; c.fillStyle = css(PAPER); c.fillRect(0, 0, W, H)
  if (t < 7.1) windows(real)
  if (t > 6.8 && t < 12) title(t)
  race(t)
  if (t > 11.8 && t < 44) { tree(t); cover(part(t, 43.3, .6)) }
  if (t > 43.9 && t < 49.7) blood(t)
  if (t > 49.7) {
    logo(t, 49.7, 4, W / 2 - 200, 230)
    faded(part(t, 50.2, .5), () => say('Bloody Opinions', W / 2, 760, 130, INK, { bold: true, align: 'center' }))
  }
}
