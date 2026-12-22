'use strict'

const one = (selector, root = document) => root.querySelector(selector)
const all = (selector, root = document) => [...root.querySelectorAll(selector)]
const pad = (n) => String(n).padStart(2, '0')
const number = (n) => n.toLocaleString('en-US')
const icon = (name, extra = '') =>
  `<svg class="ic ${extra}" aria-hidden="true"><use href="#${name}"/></svg>`
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const wrap = (n, size) => (n + size) % size
const mark = (buttons, chosen) =>
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === chosen)))

function navigation() {
  const menu = one('#menu')
  const nav = one('#main-nav')
  const links = all('a', nav)
  const sections = links.map((link) => one(link.hash))
  function expand(open) {
    nav.classList.toggle('open', open)
    menu.setAttribute('aria-expanded', open)
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  }
  menu.onclick = () => expand(!nav.classList.contains('open'))
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) expand(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      expand(false)
      menu.focus()
    }
  })
  const active = () => {
    const start = one('.mast').offsetHeight + 80
    let index = sections.reduce((i, el, j) => (el.getBoundingClientRect().top < start ? j : i), 0)
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 5) index = links.length - 1
    links.forEach((a, i) => {
      if (index === i && !a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'location')
      if (index !== i) a.removeAttribute('aria-current')
    })
  }
  addEventListener('resize', () => {
    active()
    if (innerWidth > 739) expand(false)
  })
  addEventListener('scroll', active, { passive: true })
  active()
}

// A drifting field of projected points around the selected illustration.
// Keep the image itself still. Depth, speed and perspective belong to the field.
function field(art) {
  const canvas = one('#dust')
  const ctx = canvas.getContext('2d')
  const motion = one('#motion')
  const particles = Array.from({ length: 560 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random(),
    seed: Math.random() * 6.283,
    streak: Math.random() < 0.085,
  }))
  let w,
    h,
    tick = 0,
    last = 0,
    frame = 0,
    visible = false,
    paused = motionPreference.matches
  let rgb = [255, 108, 37],
    tx = 0,
    ty = 0,
    x = 0,
    y = 0
  function paint() {
    if (!ctx || !w || !h) return
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = ctx.strokeStyle = `rgb(${rgb.join(',')})`
    const count = Math.min(particles.length, Math.floor(w * 0.64))
    x += (tx - x) * 0.065
    y += (ty - y) * 0.065
    for (let i = 0; i < count; i++) {
      const p = particles[i]
      const z = 0.25 + 0.75 * p.z
      let u = (p.x + tick * 0.032 * z * z) % 1
      const v = p.y + 0.014 * Math.sin(p.seed + tick * 0.5)
      const a = u * w + x * (z - 0.5) * 42
      const b = v * h + y * (z - 0.5) * 32
      const fade = Math.max(0, Math.min(1, (1 - Math.abs(u * 2 - 1)) * 4, (1 - Math.abs(v * 2 - 1)) * 4))
      ctx.globalAlpha = fade * z * (0.44 + 0.28 * Math.cos(p.seed + tick * 0.73))
      const side = z * 1.65
      if (p.streak) {
        ctx.globalAlpha *= 0.55
        ctx.beginPath()
        ctx.moveTo(a, b)
        ctx.lineTo(a - side * 14, b + side * 1.2)
        ctx.lineWidth = side * 0.47
        ctx.stroke()
      }
      ctx.fillRect(a, b, side, side)
    }
    ctx.globalAlpha = 1
  }
  function loop(t) {
    if (t - last >= 32) {
      tick += Math.min(t - last, 66) / 1000
      last = t
      paint()
    }
    frame = requestAnimationFrame(loop)
  }
  function update() {
    cancelAnimationFrame(frame)
    if (!paused && visible && !document.hidden && !one('#detail').open) frame = requestAnimationFrame(loop)
    else paint()
    document.body.classList.toggle('still', paused)
    motion.title = paused ? 'Play animation' : 'Pause animation'
    motion.setAttribute('aria-label', motion.title)
    one('use', motion).setAttribute('href', paused ? '#play' : '#pause')
  }
  function resize() {
    if (!ctx) return
    w = art.clientWidth
    h = art.clientHeight
    const d = Math.min(1.65, devicePixelRatio || 1)
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
    ctx.setTransform(d, 0, 0, d, 0, 0)
    paint()
  }
  art.addEventListener('pointermove', (e) => {
    if (paused || e.pointerType === 'touch') return
    const box = canvas.getBoundingClientRect()
    tx = (e.clientX - box.left) / w - 0.5
    ty = (e.clientY - box.top) / h - 0.5
  })
  art.addEventListener('pointerleave', () => {
    tx = 0
    ty = 0
  })
  new ResizeObserver(resize).observe(art)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  }).observe(art)
  motion.onclick = () => {
    paused = !paused
    update()
  }
  motionPreference.addEventListener('change', (e) => {
    paused = e.matches
    update()
  })
  document.addEventListener('visibilitychange', update)
  one('#detail').addEventListener('toggle', update)
  resize()
  update()
  return (color) => {
    rgb = color
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16))
    paint()
  }
}

// The offline build supplies the same artwork as inline data URLs.
const artwork = (key, size = 'tiles') =>
  typeof BUNDLED_ART === 'undefined' ? `assets/${size}/${key}.webp` : BUNDLED_ART[key][size]

function hero() {
  const art = one('#art')
  const featured = one('.feature')
  const recolor = field(art)
  let current = 0,
    pointer
  function show(delta) {
    current = wrap(current + delta, SUITE.length)
    const item = SUITE[current]
    one('.hero').style.setProperty('--art', item.color)
    recolor(item.color)
    const shot = new Image(1536, 1024)
    shot.alt = item.art
    shot.draggable = false
    shot.id = 'main-art'
    shot.sizes = '(max-width:739px) 96vw, 64vw'
    shot.srcset = `${artwork(item.key)} 672w, ${artwork(item.key, 'art')} 1536w`
    shot.src = artwork(item.key)
    const figure = one('#figure')
    figure.replaceChildren(shot)
    if (!document.body.classList.contains('still')) {
      shot.animate(
        [
          { opacity: 0, transform: `translateX(${delta * 24}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 390, easing: 'cubic-bezier(.17,.62,.24,1)' }
      )
    }
    one('#feature-title').textContent = item.title
    one('#current').textContent = pad(current + 1)
    one('#feature-link').href = one('#try').href = '#challenge/' + item.key
  }
  one('#prev').onclick = () => show(-1)
  one('#next').onclick = () => show(1)
  featured.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      show(e.key === 'ArrowRight' ? 1 : -1)
    }
  }
  art.onpointerdown = (e) => {
    if (!e.isPrimary) return
    pointer = [e.clientX, e.clientY]
    art.setPointerCapture(e.pointerId)
  }
  art.onpointercancel = () => {
    pointer = null
  }
  art.onpointerup = (e) => {
    if (!pointer || !e.isPrimary) return
    const dx = e.clientX - pointer[0]
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(e.clientY - pointer[1]) * 1.25) show(dx < 0 ? 1 : -1)
    pointer = null
  }
}

function library() {
  const gallery = one('#gallery')
  gallery.innerHTML = SUITE.map(
    (c, i) => `
    <a href="#challenge/${c.key}" class="card ${c.track.toLowerCase()}" style="--tone:${c.color}" aria-haspopup="dialog">
      <div class="card-head">
        <span class="card-no"><b>${pad(i + 1)}</b>${c.track}</span>
        <div class="card-arrow">${icon('external')}</div>
      </div>
      <div class="card-art"><img loading="lazy" src="${artwork(c.key)}" width="672" height="448" alt=""></div>
      <div class="card-info">
        <h3>${c.title}</h3>
        <p>${c.summary}</p>
        <div class="card-meta"><span>${c.language}</span><span>${c.topic}</span></div>
      </div>
    </a>`
  ).join('')
  const filters = all('[data-filter]')
  const cards = all('.card', gallery)
  const views = all('.views button')
  filters.forEach(
    (b) =>
      (b.onclick = () => {
        mark(filters, b)
        const filter = b.dataset.filter
        cards.forEach((c, i) => {
          c.hidden = filter !== 'All' && filter !== SUITE[i].track
        })
        one('#filter-status').textContent = cards.filter((c) => !c.hidden).length + ' challenges shown'
      })
  )
  views.forEach(
    (b) =>
      (b.onclick = () => {
        mark(views, b)
        gallery.classList.toggle('list', b.id === 'list-view')
      })
  )
}

function reader() {
  const dialog = one('#detail')
  const experiment = one('#demo')
  const copy = one('#copy')
  let active = -1,
    opener = null,
    release = null,
    copyTimer
  const prefix = '#challenge/'
  // Some browsers restrict the History API on local files. Standard fragments
  // still work there and keep Back and Forward navigation available.
  const isFile = location.protocol === 'file:'
  function replaceFragment(fragment) {
    if (isFile) location.replace(fragment)
    else history.replaceState(history.state, '', fragment)
  }
  const currentIndex = () => SUITE.findIndex((c) => prefix + c.key === location.hash)
  const title = document.title
  function render() {
    const i = currentIndex()
    if (i < 0) {
      if (dialog.open) {
        dialog.close()
        if (opener?.isConnected && !opener.closest('[hidden]')) opener.focus({ preventScroll: true })
      }
      document.title = title
      release?.()
      release = null
      active = -1
      return
    }
    if (active === i && dialog.open) return
    release?.()
    active = i
    const c = SUITE[i]
    document.title = c.title + ' — AVL Final Bench'
    dialog.style.setProperty('--tone', c.color)
    one('#position').textContent = pad(i + 1) + ' / ' + c.track + ' · ' + c.language
    one('#progress').textContent = pad(i + 1) + ' / ' + pad(SUITE.length)
    one('#description').innerHTML = `
      <h2 id="problem-name">${c.title}</h2>
      <p>${c.objective}</p>
      <dl>${c.facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <h3>How it’s scored</h3>
      <p>${c.scoring}</p>
      <a class="text-link" href="${SOURCE}/tree/main/${c.key}#readme" target="_blank" rel="noopener">Full specification ${icon('external')}</a>`
    experiment.innerHTML = `
      <div class="demo-kicker"><span class="mini">Interactive demo</span>
        <button class="reset" aria-label="Reset demo" title="Reset demo">${icon('reset')}Reset</button>
      </div>
      <h3 id="demo-title">${c.demoTitle}</h3>
      <p class="demo-copy">${c.demoText}</p>
      <div id="experiment"></div>`
    clearTimeout(copyTimer)
    one('span', copy).textContent = 'Copy link'
    if (!dialog.open) dialog.showModal()
    one('.dialog-scroll').scrollTop = 0
    function run() {
      const target = one('#experiment')
      target.replaceChildren()
      release = EXPERIMENTS[c.key](target, c)
    }
    one('.reset', experiment).onclick = () => {
      release?.()
      run()
    }
    run()
  }
  function close() {
    if (history.state?.avlFromPage || (isFile && opener)) history.back()
    else {
      replaceFragment('#challenges')
      render()
      one('#challenges').scrollIntoView({ behavior: 'instant' })
    }
  }
  function step(dir) {
    const i = wrap(active + dir, SUITE.length)
    replaceFragment(prefix + SUITE[i].key)
    render()
  }
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#challenge/"]')
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0)
      return
    e.preventDefault()
    opener = link
    if (isFile) location.hash = link.hash
    else history.pushState({ avlFromPage: true }, '', link.hash)
    render()
  })
  dialog.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
  }
  one('#close').onclick = close
  one('#problem-next').onclick = () => step(1)
  one('#problem-prev').onclick = () => step(-1)
  dialog.addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea,select,#experiment') || e.altKey || e.ctrlKey || e.metaKey) return
    if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
    }
  })
  copy.onclick = async () => {
    const url = 'https://bench.nannlabs.com/' + location.hash
    const challenge = active
    try {
      await navigator.clipboard.writeText(url)
      if (active !== challenge) return
      one('span', copy).textContent = 'Copied'
      clearTimeout(copyTimer)
      copyTimer = setTimeout(() => (one('span', copy).textContent = 'Copy link'), 1800)
    } catch {
      if (active === challenge) window.prompt('Copy the challenge URL', url)
    }
  }
  addEventListener('popstate', render)
  addEventListener('hashchange', render)
  render()
}

function dataLab() {
  const picker = one('#sample')
  const chart = one('#spectrum')
  const cursor = one('.plot-cursor')
  const note = one('#explanation')
  const tabs = all('[data-mode]')
  const shortcuts = all('[data-sample]')
  one('#sample-total').textContent = number(SAMPLES.length)
  one('#bit-total').textContent = number(SAMPLES.reduce((s, a) => s + a.size, 0))
  SAMPLES.forEach((sample, i) => {
    const name = sample.file.split('.')[0].split('_')
    picker.add(new Option((name[0] === 'mini' ? 'Mini ' : 'Specimen ') + pad(+name[1]), i))
  })
  let idx = 0,
    mode = 'bits',
    view,
    caption
  const fraction = (a, b) => ((100 * a) / b).toFixed(2) + '%'
  function draw() {
    const sample = SAMPLES[idx]
    const { width, height } = chart.getBoundingClientRect()
    if (!width || !height) return
    const d = Math.min(2, devicePixelRatio || 1)
    const w = (chart.width = Math.round(width * d))
    const h = (chart.height = Math.round(height * d))
    const ctx = chart.getContext('2d')
    if (!ctx) return
    const amber = '#ff7538'
    ctx.fillStyle = '#0c0e12'
    ctx.fillRect(0, 0, w, h)
    const peak = mode === 'lag' ? 1 : Math.max(...sample.bytes)
    if (mode === 'bits') {
      view = Array.from(sample.preview, (c) => parseInt(c, 16).toString(2).padStart(4, '0')).join('')
      for (let i = 0; i < view.length; i++) {
        const x = i % 128,
          y = i >> 7
        ctx.fillStyle = view[i] === '1' ? amber : '#20242a'
        ctx.fillRect(
          Math.round((x * w) / 128),
          Math.round((y * h) / 32),
          Math.max(1, Math.floor(w / 128 - 0.25)),
          Math.max(1, Math.floor(h / 32 - 0.5))
        )
      }
      caption = 'First 4,096 bits, read across each row. Orange is 1, charcoal is 0.'
    } else {
      view = mode === 'bytes' ? sample.bytes : sample.agreement.map((n, i) => n / (sample.size - i - 1))
      ctx.fillStyle = '#282a2e'
      for (let j = 1; j <= 4; j++) ctx.fillRect(0, Math.floor((h * j) / 4), w, d)
      const step = w / view.length
      view.forEach((value, i) => {
        const bh = Math.round((value / peak) * (h - 5))
        ctx.fillStyle = mode === 'lag' && value < 0.5 ? '#77818e' : amber
        ctx.fillRect(Math.floor(i * step), h - bh, Math.max(1, Math.floor(step * 0.88)), bh)
      })
      caption =
        mode === 'bytes'
          ? `Occurrences of each byte, from 00 to FF. The tallest bar represents ${number(peak)} occurrences.`
          : 'Fraction of matching bits after shifts of 1–128 positions. Orange marks at least 50% agreement.'
    }
    chart.setAttribute('aria-label', picker.selectedOptions[0].text + ' — ' + caption)
    clear()
  }
  function clear() {
    note.textContent = caption
    cursor.hidden = true
  }
  function inspect(e) {
    const rect = chart.getBoundingClientRect()
    const x = Math.max(0, Math.min(0.99999, (e.clientX - rect.left) / rect.width))
    const y = Math.max(0, Math.min(0.99999, (e.clientY - rect.top) / rect.height))
    const i = mode === 'bits' ? Math.floor(x * 128) + Math.floor(y * 32) * 128 : Math.floor(x * view.length)
    note.textContent =
      mode === 'bits'
        ? `Bit ${number(i + 1)} of 4,096 in this excerpt  ·  Value ${view[i]}`
        : mode === 'bytes'
          ? `Byte 0x${i.toString(16).padStart(2, '0').toUpperCase()}  ·  ${number(view[i])} occurrences`
          : `Shift ${i + 1}  ·  ${fraction(view[i], 1)} of overlapping bits match`
    cursor.hidden = false
    cursor.style.left = x * 100 + '%'
  }
  function select(i) {
    idx = wrap(i, SAMPLES.length)
    picker.value = idx
    const s = SAMPLES[idx]
    const stats = [
      ['Total bits', number(s.size)],
      ['Share of ones', fraction(s.ones, s.size)],
      ['Longest run', s.longest + ' bits'],
      ['Distinct bytes', s.bytes.filter(Boolean).length + ' / 256'],
    ]
    one('#data-readings').innerHTML = stats
      .map(([label, value]) => `<div><strong>${value}</strong><span>${label}</span></div>`)
      .join('')
    one('#sample-source').href = SOURCE + '/blob/main/compression_singularity/data/samples/' + s.file
    mark(
      shortcuts,
      shortcuts.find((el) => +el.dataset.sample === idx)
    )
    draw()
  }
  tabs.forEach(
    (t) =>
      (t.onclick = () => {
        mode = t.dataset.mode
        mark(tabs, t)
        draw()
      })
  )
  shortcuts.forEach(
    (b) =>
      (b.onclick = () => {
        select(Number(b.dataset.sample))
        if (innerWidth < 961) one('#analyzer').scrollIntoView({ block: 'center' })
      })
  )
  picker.onchange = () => select(+picker.value)
  one('#sample-prev').onclick = () => select(idx - 1)
  one('#sample-next').onclick = () => select(idx + 1)
  chart.addEventListener('pointermove', inspect)
  chart.addEventListener('pointerdown', inspect)
  chart.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'touch') clear()
  })
  new ResizeObserver(draw).observe(chart)
  select(0)
}

navigation()
library()
hero()
dataLab()
reader()
