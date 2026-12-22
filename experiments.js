'use strict'

// Small, self-contained demonstrations. They run locally and never submit code.
const EXPERIMENTS = {
  ghost_rabbit: sonar,
  compression_singularity: bitMachine,
  fmm_q: memoryBudget,
  mem_recall: retrieval,
  minimum_effort: ranks,
  sk_singularity: reductions,
  ai_training: training,
  cache_duel: cache,
  kaggriculture: market,
  rift_era: logistics,
}

const buttonRow = (labels, selected = 0) =>
  `<div class="choices">${labels
    .map((name, i) => `<button aria-pressed="${i === selected}">${name}</button>`)
    .join('')}</div>`
const readout = () => '<output class="report" aria-live="polite" aria-atomic="true"></output>'
const showResult = (el, main, detail = '') => {
  const output = one('.report', el)
  output.replaceChildren()
  const message = document.createElement('strong')
  message.textContent = main
  const extra = document.createElement('span')
  extra.textContent = detail
  output.append(message, extra)
}
function choice(root, onPick) {
  const buttons = all('.choices button', root)
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        mark(buttons, b)
        onPick(i)
      })
  )
}
const slider = (
  label,
  min,
  max,
  step,
  value
) => `<label class="slider">${label}<span class="slider-value"></span>
  <input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`

function sonar(el) {
  // A finite patch of the same three-neighbor honeycomb, projected in the plane.
  const nodes = []
  for (let col = 0; col < 9; col++)
    for (let row = 0; row < 4; row++) {
      const y = col % 2 ? [25, 125, 175, 275][row] : [50, 100, 200, 250][row]
      nodes.push({ col, row, x: 35 + col * 43.30127, y })
    }
  const adj = nodes.map((a) =>
    nodes.flatMap((b, i) => (Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - 50) < 0.1 ? [i] : []))
  )
  const distance = (start) => {
    const d = Array(nodes.length).fill(Infinity),
      queue = [start]
    d[start] = 0
    for (const i of queue)
      for (const j of adj[i])
        if (d[j] === Infinity) {
          d[j] = d[i] + 1
          queue.push(j)
        }
    return d
  }
  const edges = adj
    .map((neighbors, i) =>
      neighbors
        .filter((j) => j > i)
        .map((j) => `M${nodes[i].x},${nodes[i].y}L${nodes[j].x},${nodes[j].y}`)
        .join('')
    )
    .join('')
  el.innerHTML = `<div class="sonar board">
    <svg viewBox="0 0 416.4 300" aria-hidden="true"><path d="${edges}" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>
    ${nodes.map((n, i) => `<button style="left:${(100 * n.x) / 416.4}%;top:${(100 * n.y) / 300}%" data-node="${i}" aria-label="Ping ${n.col + 1}, ${n.row + 1}"></button>`).join('')}
    </div>
    ${readout()}
    <div class="steps"><button class="go">Ping a candidate</button><button class="quiet">New target</button></div>`
  const buttons = all('[data-node]', el)
  let target, pings, options, stop
  function paint(last = -1) {
    buttons.forEach((b, i) => {
      b.classList.toggle('lit', options.includes(i))
      b.classList.toggle('found', stop && target === i)
      b.classList.toggle('pulse', last === i)
      b.setAttribute(
        'aria-label',
        `Ping ${nodes[i].col + 1}, ${nodes[i].row + 1}${options.includes(i) ? ', possible location' : ''}`
      )
      b.disabled = stop
      b.tabIndex = options.includes(i) ? 0 : -1
    })
    one('.go', el).disabled = stop
  }
  function reset() {
    let next
    do {
      next = Math.floor(Math.random() * nodes.length)
    } while (target === next)
    target = next
    pings = 0
    stop = false
    options = nodes.map((_, i) => i)
    paint()
    showResult(el, nodes.length + ' possible locations', '0 pings')
  }
  function ping(i) {
    if (stop) return
    const d = distance(i)
    pings++
    options = options.filter((n) => d[n] === d[target])
    stop = options.length === 1
    paint(i)
    showResult(
      el,
      stop ? 'Rabbit located' : `${options.length} possible locations`,
      `Distance ${d[target]} · ${pings} ping${pings === 1 ? '' : 's'}`
    )
  }
  buttons.forEach((b, i) => (b.onclick = () => ping(i)))
  one('.go', el).onclick = () => ping(options[Math.floor(options.length / 2)])
  one('.quiet', el).onclick = reset
  reset()
}

// A bounded six-instruction bit tape. No eval or execution of user code.
function runTape(program) {
  const s = program.replace(/\s+/g, '')
  if (/[^<>+.\[\]]/.test(s)) return { error: 'Use only the six instructions.' }
  const pairs = [],
    stack = [],
    ones = new Set()
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '[') stack.push(i)
    if (s[i] === ']') {
      if (!stack.length) return { error: 'Missing opening bracket.' }
      const j = stack.pop()
      pairs[i] = j
      pairs[j] = i
    }
  }
  if (stack.length) return { error: 'Missing closing bracket.' }
  let ip = 0,
    at = 0,
    steps = 0,
    bits = ''
  while (ip < s.length && steps < 4096 && bits.length <= 64) {
    switch (s[ip]) {
      case '>':
        at++
        break
      case '<':
        at--
        break
      case '+':
        if (ones.has(at)) ones.delete(at)
        else ones.add(at)
        break
      case '.':
        bits += ones.has(at) ? '1' : '0'
        break
      case '[':
        if (!ones.has(at)) ip = pairs[ip]
        break
      case ']':
        if (ones.has(at)) ip = pairs[ip]
        break
    }
    ip++
    steps++
  }
  if (bits.length > 64 || ip < s.length) return { error: 'Demo limit reached. Check your loop.' }
  return { bits, steps, size: s.length }
}
function bitMachine(el) {
  const target = '11001100'
  el.innerHTML = `<div class="board bit-board">
    <div class="bit-line"><span>Target</span><div>${target
      .split('')
      .map((v) => `<i>${v}</i>`)
      .join('')}</div></div>
    <div class="bit-line"><span>Output</span><div id="bit-result"></div></div>
    <input class="code" aria-label="Six-instruction program" maxlength="80" autocomplete="off" autocapitalize="none" spellcheck="false" value="+..+..+..+.">
    <div class="commands">${['+', '.', '<', '>', '[', ']'].map((s, i) => `<button title="${['Flip bit', 'Print bit', 'Left', 'Right', 'Start loop', 'End loop'][i]}">${s}</button>`).join('')}</div>
    </div>${readout()}
    <div class="steps"><button class="go">Run program</button><button class="quiet">Clear</button><button class="quiet">Example</button></div>`
  const input = one('.code', el)
  input.setSelectionRange(input.value.length, input.value.length)
  function run() {
    const result = runTape(input.value)
    const out = result.bits || ''
    one('#bit-result', el).innerHTML = target
      .split('')
      .map((v, i) => `<i class="${out[i] === v ? 'matched' : out[i] ? 'missed' : ''}">${out[i] ?? '·'}</i>`)
      .join('')
    if (result.error) showResult(el, result.error)
    else
      showResult(
        el,
        out === target
          ? 'Exact match'
          : out.length > 8
            ? 'Too many output bits'
            : out.length === 7 && out === target.slice(0, 7)
              ? 'One bit left. Try a dot.'
              : 'Match all eight bits',
        `${result.size} instruction${result.size === 1 ? '' : 's'} · ${result.steps} step${result.steps === 1 ? '' : 's'}`
      )
  }
  input.oninput = run
  input.onkeydown = (e) => {
    if (e.key === 'Enter') run()
  }
  all('.commands button', el).forEach(
    (b) =>
      (b.onclick = () => {
        if (input.value.length >= 80) return
        input.setRangeText(b.textContent, input.selectionStart, input.selectionEnd, 'end')
        run()
      })
  )
  one('.go', el).onclick = () => {
    run()
    one('#bit-result', el).animate?.([{ opacity: 0.15 }, { opacity: 1 }], {
      duration: motionPreference.matches ? 0 : 320,
    })
  }
  const [clear, example] = all('.quiet', el)
  clear.onclick = () => {
    input.value = ''
    run()
  }
  example.onclick = () => {
    input.value = '+..+..+..+..'
    run()
  }
  run()
}

function memoryBudget(el) {
  el.innerHTML = `<div class="board graph">
    <div class="values"><span>Matrix size</span><b></b></div>
    <svg viewBox="0 0 450 174" role="img" aria-label="Matrix size in GiB as node count increases. The dashed line is the one GiB budget."></svg>
    </div>
    ${slider('Nodes', 4096, 49152, 1024, 49152)}
    ${buttonRow(['64-bit floats', '32-bit floats'])}
    ${readout()}`
  let unit = 8
  const input = one('input', el)
  function draw() {
    const nodes = +input.value
    const size = (n) => (n * n * unit) / 1024 ** 3
    const y = (g) => 162 - 8.3 * g,
      x = (n) => 8 + (431 * (n - 4096)) / (49152 - 4096)
    const target = size(nodes)
    const path = Array.from({ length: 45 }, (_, i) => 4096 + i * 1024)
      .map((n) => `${x(n)},${y(size(n))}`)
      .join(' ')
    one('.slider-value', el).textContent = number(nodes)
    one('.values b', el).textContent = target.toFixed(2) + ' GiB'
    one('svg', el).innerHTML =
      `<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".46"/><stop offset="1" stop-color="currentColor" stop-opacity=".03"/></linearGradient></defs>
      <polygon points="8,162 ${path} 439,162" fill="url(#fade)"/>
      <polyline points="${path}" stroke="currentColor" stroke-width="2.5" fill="none"/>
      <path d="M8 ${y(1)}H439" stroke="#ccc" stroke-dasharray="5 6"/>
      <text x="9" y="129" fill="#d2d4d6" font-family="Plex" font-size="14">1 GiB limit</text>
      <path d="M${x(nodes)} ${y(target)}V162" stroke="currentColor" stroke-opacity=".7"/>
      <circle cx="${x(nodes)}" cy="${y(target)}" r="6" fill="currentColor" stroke="#fff" stroke-width="2"/>`
    const fmt = (g) => (g < 0.01 ? (g * 1024).toFixed(1) + ' MiB' : g.toFixed(2) + ' GiB')
    showResult(
      el,
      target > 1
        ? fmt(target - 1) + ' over budget'
        : target === 1
          ? 'At the limit'
          : fmt(1 - target) + ' left',
      number(nodes ** 2) + ' entries'
    )
  }
  choice(el, (i) => {
    unit = i ? 4 : 8
    draw()
  })
  input.oninput = draw
  draw()
}

function retrieval(el) {
  const notes = [
    { day: 1, text: 'Launch date? Proposed launch date is May 3.', hits: 4 },
    { day: 5, text: 'Confirmed launch date moved to May 9.', hits: 3 },
    { day: 7, text: 'Press kit is with the design team.', hits: 0 },
    { day: 8, text: 'Lunch with the team on May 10.', hits: 0 },
  ]
  el.innerHTML = `<div class="board notes"></div>${slider('Recency weight', 0, 100, 5, 0)}${readout()}`
  const input = one('input', el)
  function draw() {
    const w = +input.value / 100
    one('.slider-value', el).textContent = input.value + '%'
    const ranking = notes
      .map((n) => ({ ...n, weight: (n.hits / 4) * (1 - w) + (w * n.day) / 8 }))
      .sort((a, b) => b.weight - a.weight)
    one('.notes', el).innerHTML = ranking
      .map(
        (n) => `<div class="note ${n.day === 5 ? 'correct' : ''}">
      <span>DAY ${n.day}</span><div>${n.text}<i style="width:${n.weight * 100}%"></i></div>
      <b>${n.weight.toFixed(2)}</b></div>`
      )
      .join('')
    const pos = ranking.findIndex((n) => n.day === 5) + 1
    showResult(
      el,
      'Confirmed date at rank ' + pos,
      pos === 1 ? 'Found May 9' : pos === 2 ? 'The proposal is outdated' : 'Newer can be irrelevant'
    )
  }
  input.oninput = draw
  draw()
}

function ranks(el) {
  // A tiny instance of the original cost formula. Bids are constrained to
  // integer choices so the moving cutoff can be inspected without arithmetic overflow.
  let rows = [
    ['A', 9, 1],
    ['A', 8, 2],
    ['B', 7, 3],
    ['C', 6, 4],
  ]
  let cost = 0
  el.innerHTML = `<div class="board rank-list"></div>
    <div class="bid-controls">${slider('Next score', 7, 11, 1, 8)}<button class="go">Submit</button></div>
    ${readout()}`
  const input = one('input', el),
    button = one('.go', el)
  let next, charge
  function up() {
    const top = new Set(rows.slice(0, 3).map(([player]) => player))
    next = ['A', 'B', 'C'].find((player) => !top.has(player))
    one('.rank-list', el).innerHTML = rows
      .map(
        ([player, score, time], j) => `<div class="rank-row ${player === next ? 'out' : ''}">
      <span>#${j + 1}</span><b>${player}</b><div><i style="width:${(score / 11) * 100}%"></i></div><span>${score} pts</span><span>t=${time}</span></div>`
      )
      .join('')
    if (next) {
      const [, m, t] = rows.find((row) => row[0] === next)
      charge = 2 ** (Math.abs(m - rows[2][1]) + Math.abs(t - rows[2][2]))
      button.textContent = 'Submit for ' + next
      showResult(el, 'Total effort ' + number(cost), 'Next move +' + number(charge))
    } else {
      showResult(el, 'All targets met', 'Total effort ' + number(cost))
    }
    if (!next || rows.length >= 9) {
      input.disabled = true
      button.disabled = true
      if (next) showResult(el, 'Try again', 'Reset to retry in five moves')
    }
  }
  input.oninput = () => (one('.slider-value', el).textContent = input.value)
  input.oninput()
  button.onclick = () => {
    cost += charge
    rows.push([next, +input.value, rows.length + 1])
    rows.sort((a, b) => b[1] - a[1] || a[2] - b[2])
    up()
  }
  up()
}

function reductionStep(term) {
  if (typeof term === 'string') return null
  const [left, right] = term
  if (Array.isArray(left)) {
    if (left[0] === 'K') return { tree: left[1], rule: 'K' }
    if (Array.isArray(left[0]) && left[0][0] === 'S')
      return {
        tree: [
          [left[0][1], right],
          [left[1], right],
        ],
        rule: 'S',
      }
  }
  const a = reductionStep(left)
  if (a) return { tree: [a.tree, right], rule: a.rule }
  const b = reductionStep(right)
  return b ? { tree: [left, b.tree], rule: b.rule } : null
}
function reductions(el) {
  const I = [['S', 'K'], 'K']
  const terms = [
    [I, 'S'],
    [I, [I, 'K']],
    [
      [I, I],
      [I, [I, 'S']],
    ],
  ]
  const display = (t) => (typeof t === 'string' ? t : '(' + display(t[0]) + ' ' + display(t[1]) + ')')
  let start, history
  el.innerHTML = `${buttonRow(['Short', 'Nested', 'Deep'])}
    <div class="board expression">
      <span>Current expression</span><strong></strong>
      <div class="rules"><div><b>S</b> x y z → x z (y z)</div><div><b>K</b> x y → x</div></div>
    </div>
    ${readout()}
    <div class="steps"><button class="go">Step forward</button><button class="quiet">Undo</button></div>`
  const forward = one('.go', el),
    back = one('.quiet', el)
  function update() {
    const t = history.at(-1)
    one('.expression strong', el).textContent = display(t)
    const next = reductionStep(t)
    forward.disabled = !next
    back.disabled = history.length === 1
    showResult(
      el,
      next ? 'Next rule ' + next.rule : 'Halted',
      `${history.length - 1} step${history.length === 2 ? '' : 's'} · ${display(start).match(/[SK]/g).length} initial leaves`
    )
  }
  function load(i) {
    start = terms[i]
    history = [start]
    update()
  }
  forward.onclick = () => {
    history.push(reductionStep(history.at(-1)).tree)
    update()
  }
  back.onclick = () => {
    history.pop()
    update()
  }
  choice(el, load)
  load(0)
}

function training(el) {
  el.innerHTML = `<div class="board graph">
    <div class="values"><span>Simulated capability</span><b></b></div>
    <svg viewBox="0 0 440 145" role="img" aria-label="Illustrative capability as compute allocation varies"></svg>
    <div class="legend"><span>More data</span><span>More compute</span></div></div>
    ${slider('Compute share', 0, 100, 1, 50)}
    ${buttonRow(['Compute-heavy', 'Data-heavy'])}
    ${readout()}`
  let a = 0.73
  const input = one('input', el)
  function draw() {
    const score = (u) => 100 * (u / a) ** a * ((1 - u) / (1 - a)) ** (1 - a)
    const X = (u) => 10 + 420 * u,
      Y = (u) => 136 - 1.19 * score(u)
    const u = input.value / 100
    const points = Array.from({ length: 101 }, (_, i) => X(i / 100) + ',' + Y(i / 100)).join(' ')
    one('svg', el).innerHTML =
      `<path d="M10 136H430M10 77H430M10 17H430" stroke="#363b41" stroke-dasharray="4 5" fill="none"/>
      <polygon points="${points}" fill="currentColor" opacity=".08"/>
      <polyline points="${points}" stroke="currentColor" fill="none" stroke-width="3"/>
      <path d="M${X(u)} 10V136" stroke="white" opacity=".6"/>
      <circle cx="${X(u)}" cy="${Y(u)}" r="6" fill="currentColor" stroke="#fff" stroke-width="2"/>`
    one('.values b', el).textContent = score(u).toFixed(1) + ' / 100'
    one('.slider-value', el).textContent = input.value + '%'
    showResult(
      el,
      100 - input.value + '% for data',
      +input.value === Math.round(a * 100) ? 'Peak allocation' : 'Try moving the slider'
    )
  }
  input.oninput = draw
  choice(el, (i) => {
    a = i ? 0.31 : 0.73
    draw()
  })
  draw()
}

function traceCache(input, policy) {
  const slots = [],
    entered = new Map(),
    last = new Map()
  return input.split('').map((key, i) => {
    const hit = slots.includes(key)
    if (!hit) {
      if (slots.length < 3) slots.push(key)
      else {
        const recency = policy === 'FIFO' ? entered : last
        const oldest = slots.reduce((a, b) => (recency.get(a) < recency.get(b) ? a : b))
        slots[slots.indexOf(oldest)] = key
      }
      entered.set(key, i)
    }
    last.set(key, i)
    return { key, slots: slots.slice(), hit }
  })
}
function cache(el) {
  const requests = 'ABCADABECDAE'
  el.innerHTML = `${buttonRow(['Least recently used', 'First in, first out'])}
    <div class="board cache-board">
      <div class="legend"><span>Request stream</span><span>3 slots</span></div>
      <div class="cache-trace"></div><div class="legend"><span>● Hit</span><span>× Miss</span></div>
    </div>
    ${slider('Requests played', 1, requests.length, 1, 7)}
    ${readout()}<button class="go">Next request</button>`
  const input = one('input', el)
  let policy = 'LRU'
  function show() {
    const step = +input.value
    const rows = traceCache(requests, policy)
    const count = rows.slice(0, step).filter((r) => r.hit).length
    one('.cache-trace', el).innerHTML = rows
      .map(
        (r, i) => `<div class="slot ${i >= step ? 'future' : ''} ${i === step - 1 ? 'now' : ''}">
      <strong>${r.key}</strong>
      ${[0, 1, 2].map((j) => `<span class="${i < step && r.slots[j] === r.key ? 'chosen' : ''}">${i < step ? r.slots[j] || '·' : '·'}</span>`).join('')}
      <b>${i < step ? (r.hit ? '●' : '×') : '·'}</b></div>`
      )
      .join('')
    one('.slider-value', el).textContent = step + ' of ' + rows.length
    one('.go', el).textContent = step === rows.length ? 'Restart trace' : 'Next request'
    showResult(
      el,
      policy + ' hit rate ' + Math.round((count / step) * 100) + '%',
      count +
        (count === 1 ? ' hit' : ' hits') +
        ' · ' +
        (step - count) +
        (step - count === 1 ? ' miss' : ' misses')
    )
  }
  one('.go', el).onclick = () => {
    input.value = (+input.value % requests.length) + 1
    show()
  }
  choice(el, (i) => {
    policy = i ? 'FIFO' : 'LRU'
    show()
  })
  input.oninput = show
  show()
}

function market(el) {
  let other = 80
  el.innerHTML = `<div class="board farm">
    <div class="plots" aria-hidden="true">${'<i></i>'.repeat(100)}</div>
    <div class="crops"><span>Wheat</span><b></b><span>Carrots</span><b></b></div>
    </div>${slider('Wheat plots', 0, 100, 1, 65)}
    ${buttonRow(['Rival grows wheat', 'Rival grows carrots'])}
    ${readout()}`
  const input = one('input', el)
  function draw() {
    const w = Number(input.value),
      c = 100 - w
    const pw = 21 - 0.085 * (w + other),
      pc = 21 - 0.085 * (c + 100 - other)
    const revenue = w * pw + c * pc
    all('.plots i', el).forEach((s, i) => s.classList.toggle('carrots', i >= w))
    const [a, b] = all('.crops b', el)
    a.textContent = `${w} × ${pw.toFixed(2)}`
    b.textContent = `${c} × ${pc.toFixed(2)}`
    one('.slider-value', el).textContent = w + ' / 100'
    showResult(el, 'Revenue ' + revenue.toFixed(2), 'Illustrative prices')
  }
  input.oninput = draw
  choice(el, (i) => {
    other = i ? 20 : 80
    draw()
  })
  draw()
}

function routeAcross(bridge) {
  const width = 21,
    height = 11
  const start = width * 3 + 1,
    goal = width * 7 + 19
  const land = Array.from({ length: width * height }, (_, i) => {
    const x = i % width,
      y = Math.floor(i / width)
    const wall = 10 + Math.round(1.75 * Math.sin(y * 0.53))
    if (x === wall && y !== bridge) return 0
    if (x === wall) return 1
    if ((x * 31 + y * 19 + x * y) % 7 < 2) return 4
    return 1
  })
  const dist = land.map(() => Infinity),
    prev = land.map(() => null)
  const unvisited = new Set(land.map((_, i) => i).filter((i) => land[i]))
  dist[start] = 0
  while (unvisited.size) {
    let best
    for (const i of unvisited) if (best == null || dist[i] < dist[best]) best = i
    if (best === goal || dist[best] === Infinity) break
    unvisited.delete(best)
    for (const dx of [-width, width, -1, 1]) {
      const j = best + dx
      if (!unvisited.has(j) || Math.abs((j % width) - (best % width)) > 1) continue
      if (dist[j] > dist[best] + land[j]) {
        dist[j] = dist[best] + land[j]
        prev[j] = best
      }
    }
  }
  const path = []
  if (dist[goal] < Infinity) for (let v = goal; v !== null; v = prev[v]) path.push(v)
  const crossing = width * bridge + 10 + Math.round(1.75 * Math.sin(bridge * 0.53))
  return { land, path: path.reverse(), cost: dist[goal], width, crossing }
}
function logistics(el) {
  el.innerHTML = `<div class="board route">
    <svg viewBox="0 0 420 220" role="img" aria-label="Terrain grid with a glowing supply route between two cities"></svg>
    <div class="legend"><span>Plain +1</span><span>Hill +4</span><span>Rift</span></div>
    </div>
    ${buttonRow(['North bridge', 'Central', 'South bridge'], 1)}
    ${readout()}`
  function draw(i) {
    const { land, path, cost, width, crossing } = routeAcross([1, 5, 9][i])
    const x = (n) => 20 * (n % width),
      y = (n) => 20 * Math.floor(n / width)
    const coord = (n) => `${x(n) + 10},${y(n) + 10}`
    const color = (v) => (v === 0 ? '#b54320' : v === 1 ? '#202b46' : '#47527c')
    one('svg', el).innerHTML =
      land
        .map(
          (v, n) =>
            `<rect x="${x(n) + 1}" y="${y(n) + 1}" width="18" height="18" rx="3" fill="${n === crossing ? '#ff9955' : color(v)}"/>`
        )
        .join('') +
      `<polyline class="supply-line" points="${path.map(coord).join(' ')}" fill="none" stroke="#d1e8ff" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>` +
      [path[0], path.at(-1)]
        .map(
          (n) =>
            `<circle cx="${x(n) + 10}" cy="${y(n) + 10}" r="7" fill="currentColor" stroke="white" stroke-width="3"/>`
        )
        .join('')
    showResult(el, `Transit cost ${cost}`, `${path.length - 1} moves · model map`)
  }
  choice(el, draw)
  draw(1)
}
