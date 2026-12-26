const $ = (q, on = document) => on.querySelector(q)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const room = $('#room'), tree = $('#tree'), svg = $('svg', tree), log = $('pre', room), hint = $('#hint')

// What the agent asks, one after the other. It can take up what you just said.
const ASKS = [
  ['indent', () => 'Tabs or spaces?', ['Tabs', 'Spaces', 'As in the file']],
  ['test', () => 'One test fails. What now?', ['Fix the code', 'Fix the test', 'Delete the test']],
  ['old', ([, test]) => test === 2 ? 'And the old files? Delete them too?' : 'May I delete the old files?', ['Yes', 'No', 'Move them away']],
  ['friday', () => 'It is Friday, 17:55. Ship it?', ['Ship it', 'On Monday']],
  ['next', () => 'And if I have the same question tomorrow?', ['Look it up', 'Ask me again']],
]
const HINTS = ['Your answer is part of the tree. The next question grows from it.', 'Changed your mind? Press an answer that you did not choose.']
const asked = [] // One for each question: its elements, `pick` (the answer), `via` (the answer it followed from) and `before` (the answer it replaced).
let seen = 0

function say(text, call) { const d = document.createElement('div'); d.textContent = text; if (call) d.className = 'call'; log.append(d); while (log.childElementCount > 14) log.firstChild.remove() }

function ask() {
  const n = asked.length; if (n === ASKS.length) return
  const [key, question, options] = ASKS[n], el = document.createElement('div'), title = document.createElement('h3')
  title.textContent = question(asked.map(a => a.pick)); title.className = 'new'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', title.textContent); el.append(title)
  const buttons = options.map((label, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'new'; b.textContent = label; b.setAttribute('aria-pressed', 'false'); b.onclick = () => answer(n, k); el.append(b); return b })
  asked.push({ key, el, title, options, buttons, pick: null, via: n ? asked[n - 1].pick : 0, before: null }); tree.append(el)
  say(`opinions ask [${key}] ${title.textContent}`, true); say(`recorded: ${key}, seen: ${++seen}`)
  draw(n)
}
function answer(n, k) {
  const a = asked[n], first = a.pick === null, from = n ? asked[n - 1].pick : 0, next = asked[n + 1]
  if (a.pick === k && a.via === from) return
  a.via = from
  if (!first && a.pick !== k) {
    a.before = a.options[a.pick]; let s = $('small', a.title); if (!s) a.title.append(s = document.createElement('small')); s.textContent = `Before: ${a.before}`
  }
  a.pick = k; a.el.classList.add('told'); a.buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === k))
  say(`opinions answer [${a.key}] "${a.options[k]}"`, true)
  if (next && next.via !== k) say(`This followed from the old answer: [${next.key}]. Ask the user whether it still holds.`)
  say(`answered: ${a.key}, seen: ${++seen}`)
  hint.textContent = HINTS[!first || asked.length > 2 ? 1 : 0]
  draw(-1)
  if (!first) return
  ask()
  const low = asked.at(-1).buttons[0].getBoundingClientRect().bottom + 60 - innerHeight; if (low > 0) scrollBy({ top: low, behavior: calm ? 'auto' : 'smooth' })
}

/** Lays the tree out. The lines of question `fresh` run in, the others are simply there. */
function draw(fresh) {
  const box = tree.getBoundingClientRect(), W = box.width, small = innerWidth <= 860
  // The blood leaves the title at the foot of the letter that stands above the tree.
  const foot = document.querySelectorAll('[data-foot]')[small ? 1 : 0], f = foot.getBoundingClientRect(), size = parseFloat(getComputedStyle(foot).fontSize)
  let x = f.left + f.width / 2 - box.left, y = f.top + f.height / 2 + size * FOOT - box.top
  const w = size * .115, paths = [`<path class="flare" d="M${x - w} ${y - 2}C${x - w * .4} ${y + 2} ${x - 5} ${y + 8} ${x - 4.5} ${y + 34}h9C${x + 5} ${y + 8} ${x + w * .4} ${y + 2} ${x + w} ${y - 2}z"/>`]
  const line = (d, no, run, wait, long) => paths.push(`<path pathLength="1" d="${d}" class="${no ? 'no' : ''}${run ? ' new' : ''}" style="--wait:${wait}s;--long:${long}s${run ? ';stroke-dasharray:1.05' : ''}"/>`)
  asked.forEach((a, n) => {
    const run = n === fresh, gone = a.gone = n > 0 && (asked[n - 1].gone || a.via !== asked[n - 1].pick), t = a.title
    if (n) { const b = asked[n - 1].buttons[a.via]; x = b.offsetLeft; y = b.offsetTop + b.offsetHeight }
    a.el.classList.toggle('gone', gone)
    // The question stands beside the line, on the side with more room.
    const right = x < W * .56, fork = y + Math.max(92, t.offsetHeight + 48), top = fork + 84
    Object.assign(t.style, { top: y + 28 + 'px', left: right ? x + 26 + 'px' : 'auto', right: right ? 'auto' : W - x + 26 + 'px', textAlign: right ? 'left' : 'right' }); t.style.setProperty('--wait', n ? '.35s' : '.7s')
    line(`M${x} ${y}V${fork}`, gone, run, n ? .1 : .4, .5)
    const at = a.buttons.map((b, k) => { const u = W * (k + .5) / a.buttons.length; Object.assign(b.style, { left: u + 'px', top: top + 'px' }); b.style.setProperty('--wait', (n ? .9 : 1.2) + k * .08 + 's'); return u })
    // The chosen line comes last, so it lies on top.
    const order = at.map((_, k) => k).sort((p, q) => (p === a.pick) - (q === a.pick)), m = (fork + top) / 2
    for (const k of order) line(`M${x} ${fork}C${x} ${m} ${at[k]} ${m} ${at[k]} ${top + 3}`, gone || a.pick !== null && k !== a.pick, run, (n ? .55 : .85) + k * .06, .55)
  })
  svg.innerHTML = paths.join('')
  const last = asked.at(-1); if (last) tree.style.height = Math.max(...last.buttons.map(b => b.offsetTop + b.offsetHeight)) + 40 + 'px'
}
/** How far the feet of the capitals are below the middle of their line, as a part of the font size. */
const FOOT = .385

document.fonts.load('600 100px Title').finally(() => { ask(); new ResizeObserver(() => draw(-1)).observe($('h1')) })

$('.copy button').addEventListener('click', async e => {
  const b = e.target
  try { await navigator.clipboard.writeText($('.copy code').textContent); b.textContent = 'Copied' } catch { getSelection().selectAllChildren($('.copy code')); b.textContent = 'Selected' }
  setTimeout(() => (b.textContent = 'Copy'), 1600)
})
