import { useCallback, useEffect, useRef, useState } from 'react'
import { bus } from './bus'
import {
  cases,
  certifications,
  experience,
  libraries,
  links,
  projects,
  stack,
  stats,
  ticker,
} from './data'


const HOLD_MS = 1100

/* ------------------------------------------------------------------ boot */

function Boot({ onEnter }) {
  const [progress, setProgress] = useState(0)
  const [hold, setHold] = useState(0)
  const holding = useRef(false)
  const raf = useRef(0)
  const last = useRef(0)
  const holdVal = useRef(0)
  const done = useRef(false)

  // fake-but-honest loader: counts up while the 3D scene and fonts settle
  useEffect(() => {
    let p = 0
    const id = setInterval(() => {
      p = Math.min(100, p + 1 + Math.random() * 3.2)
      setProgress(Math.floor(p))
      if (p >= 100) clearInterval(id)
    }, 38)
    return () => clearInterval(id)
  }, [])

  const startedAt = useRef(0)
  const timer = useRef(0)

  const complete = useCallback(() => {
    if (done.current) return
    done.current = true
    holding.current = false
    cancelAnimationFrame(raf.current)
    clearTimeout(timer.current)
    holdVal.current = 1
    setHold(1)
    onEnter()
  }, [onEnter])

  // Progress is derived from wall-clock time (not frame deltas) so it stays
  // accurate on slow devices; a timeout guarantees completion at HOLD_MS.
  const tick = useCallback(
    (t) => {
      if (done.current) return
      if (holding.current) {
        holdVal.current = Math.min(1, (performance.now() - startedAt.current) / HOLD_MS)
        if (holdVal.current >= 1) return complete()
      } else {
        const dt = t - (last.current || t)
        holdVal.current = Math.max(0, holdVal.current - (dt * 1.6) / HOLD_MS)
      }
      last.current = t
      setHold(holdVal.current)
      if (holding.current || holdVal.current > 0) raf.current = requestAnimationFrame(tick)
      else last.current = 0
    },
    [complete],
  )

  const start = () => {
    if (progress < 100 || done.current || holding.current) return
    holding.current = true
    startedAt.current = performance.now() - holdVal.current * HOLD_MS
    clearTimeout(timer.current)
    timer.current = setTimeout(() => holding.current && complete(), HOLD_MS - holdVal.current * HOLD_MS)
    cancelAnimationFrame(raf.current)
    last.current = 0
    raf.current = requestAnimationFrame(tick)
  }
  const stop = () => {
    if (!holding.current) return
    holding.current = false
    clearTimeout(timer.current)
    cancelAnimationFrame(raf.current)
    last.current = 0
    raf.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const kd = (e) => {
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
        e.preventDefault()
        start()
      }
    }
    const ku = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') stop()
    }
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    return () => {
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      cancelAnimationFrame(raf.current)
    }
  })

  const ready = progress >= 100
  const circ = 2 * Math.PI * 44

  return (
    <div className="boot" role="dialog" aria-label="Intro">
      <div className="boot-grid" aria-hidden="true" />
      <div className="boot-top mono">
        <span>M.B / PORTFOLIO</span>
        <span>SESSION {new Date().getFullYear()}·{String(new Date().getMonth() + 1).padStart(2, '0')}</span>
      </div>

      <div className="boot-center">
        <button
          className={`hold ${ready ? 'ready' : ''} ${hold > 0 ? 'active' : ''}`}
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          aria-label="Press and hold to enter the site"
          disabled={!ready}
        >
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle className="hold-track" cx="50" cy="50" r="44" />
            <circle
              className="hold-fill"
              cx="50"
              cy="50"
              r="44"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - (ready ? hold : progress / 100))}
            />
          </svg>
          <span className="hold-label mono">{ready ? (hold > 0 ? 'KEEP HOLDING' : 'HOLD TO ENTER') : 'LOADING'}</span>
        </button>
        <p className="boot-hint mono">{ready ? 'press and hold · or hold space' : 'warming up the stars'}</p>
      </div>

      <div className="boot-count" aria-hidden="true">
        {String(progress).padStart(2, '0')}
        <small>%</small>
      </div>
      <button className="boot-skip mono" onClick={onEnter}>
        skip intro
      </button>
    </div>
  )
}

/* --------------------------------------------------------------- helpers */

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in')
            io.unobserve(en.target)
          }
        }),
      { threshold: 0.15 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  })
}

function CountUp({ to, suffix = '', active }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!active) return
    if (bus.reduced) {
      setV(to)
      return
    }
    const t0 = performance.now()
    let id
    const step = (t) => {
      const x = Math.min(1, (t - t0) / 1600)
      setV(Math.round(to * (1 - Math.pow(1 - x, 4))))
      if (x < 1) id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [active, to])
  return (
    <>
      {v.toLocaleString('en-US')}
      {suffix}
    </>
  )
}

function Stat({ item }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([en]) => en.isIntersecting && setSeen(true), {
      threshold: 0.5,
    })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <div className="stat" ref={ref}>
      <div className="stat-num">
        <CountUp to={item.value} suffix={item.suffix} active={seen} />
      </div>
      <div className="stat-label mono">{item.label}</div>
    </div>
  )
}

function Cursor() {
  const ref = useRef(null)
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    let x = 0
    let y = 0
    let cx = 0
    let cy = 0
    let id
    const move = (e) => {
      x = e.clientX
      y = e.clientY
    }
    const loop = () => {
      cx += (x - cx) * 0.22
      cy += (y - cy) * 0.22
      if (ref.current) ref.current.style.transform = `translate(${cx}px, ${cy}px)`
      id = requestAnimationFrame(loop)
    }
    const over = (e) =>
      ref.current?.classList.toggle('big', !!e.target.closest('a, button, [data-hover]'))
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    id = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      cancelAnimationFrame(id)
    }
  }, [])
  return <div className="cursor" ref={ref} aria-hidden="true" />
}

function Case({ item }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="case" data-open={open} data-reveal>
      <div className="mono kicker">{item.kicker}</div>
      <h3>{item.title}</h3>
      <p className="case-ctx">{item.context}</p>
      <div className="case-more" aria-hidden={!open}>
        <div>
          <div className="mono case-h">How it flows</div>
          <ol className="flow">
            {item.flow.map((n, i) => (
              <li className={`node ${n.k || ''}`} style={{ '--n': i }} key={n.t}>
                <span className="node-n mono">{String(i + 1).padStart(2, '0')}</span>
                <span className="node-t">{n.t}</span>
                {n.note && <span className="node-note mono">↳ {n.note}</span>}
              </li>
            ))}
          </ol>
          <div className="mono case-h">What I built</div>
          <ul>
            {item.built.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <div className="tags mono">{item.stack.join(' · ')}</div>
          <p className="case-impact">{item.impact}</p>
        </div>
      </div>
      <button className="case-toggle mono" onClick={() => setOpen(!open)} aria-expanded={open} data-hover>
        {open ? '− close' : '+ how it works'}
      </button>
    </article>
  )
}

/* ----------------------------------------------------------------- viewer */

function Viewer({ project, onClose }) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={project.name} onClick={onClose}>
      <div className="viewer-card" onClick={(e) => e.stopPropagation()}>
        <aside className="viewer-side">
          <div className="mono kicker">{project.kicker}</div>
          <h3>{project.name}</h3>
          <p>{project.blurb}</p>
          <ul className="facts mono">
            {project.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <div className="tags mono">{project.stack.join(' · ')}</div>
          <div className="viewer-actions">
            <a className="btn solid" href={project.live} target="_blank" rel="noreferrer">
              Open live ↗
            </a>
            <a className="btn" href={project.repo} target="_blank" rel="noreferrer">
              Source ↗
            </a>
            <button className="btn ghost" onClick={onClose}>
              Close · esc
            </button>
          </div>
        </aside>
        <div className="viewer-frame">
          {!loaded && <div className="frame-loading mono">booting live demo…</div>}
          <iframe
            title={`${project.name} live demo`}
            src={project.live}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            referrerPolicy="no-referrer"
          />
          <div className="frame-note mono">
            Blank? Some sites block embedding — use “Open live” instead.
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------- motion helpers */

function Letters({ text, start = 0 }) {
  return (
    <>
      {[...text].map((c, i) => (
        <span className="ch" style={{ '--i': start + i }} key={i} aria-hidden="true">
          {c}
        </span>
      ))}
    </>
  )
}

function Badge() {
  return (
    <a className="badge" href={links.linkedin} target="_blank" rel="noreferrer" data-hover aria-label="Connect on LinkedIn">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text>
          <textPath href="#circ">open to founders · building ai systems · </textPath>
        </text>
      </svg>
      <span className="core">↗</span>
    </a>
  )
}

// Ticker speed follows scroll velocity and flips direction with it.
function Ticker() {
  const track = useRef(null)
  useEffect(() => {
    let x = 0
    let dir = -1
    let lastY = window.scrollY
    let vel = 0
    let id
    const loop = () => {
      const y = window.scrollY
      const dy = y - lastY
      lastY = y
      vel += (Math.abs(dy) - vel) * 0.12
      if (dy !== 0) dir = dy > 0 ? -1 : 1
      x += dir * (0.7 + vel * 0.55)
      const el = track.current
      if (el) {
        const w = el.scrollWidth / 3
        if (x <= -w) x += w
        if (x > 0) x -= w
        el.style.transform = `translate3d(${x}px,0,0)`
      }
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track" ref={track}>
        {[...ticker, ...ticker, ...ticker].map((t, i) => (
          <span key={i}>
            {t} <b>✺</b>{' '}
          </span>
        ))}
      </div>
    </div>
  )
}

// Scroll progress bar, click bursts and 3D card tilt, all via cheap global listeners.
function useFx() {
  useEffect(() => {
    const bar = document.querySelector('.progress')
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight
      if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`
    }
    const onDown = (e) => {
      if (e.target.closest('.boot-wrap')) return
      const n = bus.reduced ? 0 : 16
      for (let i = 0; i < n; i++) {
        const d = document.createElement('span')
        d.className = `burst s${i % 4}`
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.5
        const r = 60 + Math.random() * 110
        d.style.left = e.clientX + 'px'
        d.style.top = e.clientY + 'px'
        d.style.setProperty('--dx', Math.cos(a) * r + 'px')
        d.style.setProperty('--dy', Math.sin(a) * r + 'px')
        d.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg')
        document.body.appendChild(d)
        setTimeout(() => d.remove(), 950)
      }
    }
    const onMove = (e) => {
      const el = e.target.closest?.('.case, .lib')
      document.querySelectorAll('.case[style*="--rx"], .lib[style*="--rx"]').forEach((c) => {
        if (c !== el) {
          c.style.removeProperty('--rx')
          c.style.removeProperty('--ry')
        }
      })
      if (!el || bus.reduced) return
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      el.style.setProperty('--ry', `${px * 7}deg`)
      el.style.setProperty('--rx', `${-py * 7}deg`)
    }
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('pointerdown', onDown)
    addEventListener('pointermove', onMove)
    onScroll()
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('pointerdown', onDown)
      removeEventListener('pointermove', onMove)
    }
  }, [])
}

/* Living background for the hero: twinkling four-point stars that drift upward,
   swell and brighten near the cursor, and get nudged away by it. */
function Sky() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const hero = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!ctx || !hero) return
    const COLS = ['#fbf4de', '#fbf4de', '#fff3a8', '#ffd23f', '#1e3a14', '#ffffff']
    let W = 0
    let H = 0
    let dpr = 1
    let stars = []
    let raf = 0
    let visible = true
    const mouse = { x: -9999, y: -9999 }

    const build = () => {
      const r = hero.getBoundingClientRect()
      dpr = Math.min(devicePixelRatio || 1, 2)
      W = Math.ceil(r.width)
      H = Math.ceil(r.height)
      canvas.width = W * dpr
      canvas.height = H * dpr
      const n = Math.round(Math.min(130, Math.max(44, (W * H) / 11000)))
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        ox: 0,
        oy: 0,
        s: 4 + Math.pow(Math.random(), 2.2) * 15,
        ph: Math.random() * 6.28,
        sp: 0.6 + Math.random() * 1.6,
        vy: 0.06 + Math.random() * 0.22,
        rot: Math.random() * 1.2,
        c: COLS[(Math.random() * COLS.length) | 0],
      }))
    }

    const star = (x, y, r, rot) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.beginPath()
      ctx.moveTo(0, -r)
      ctx.quadraticCurveTo(0, 0, r, 0)
      ctx.quadraticCurveTo(0, 0, 0, r)
      ctx.quadraticCurveTo(0, 0, -r, 0)
      ctx.quadraticCurveTo(0, 0, 0, -r)
      ctx.fill()
      ctx.restore()
    }

    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!visible) return
      const t = now / 1000
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      for (const st of stars) {
        if (!bus.reduced) {
          st.y -= st.vy
          if (st.y < -20) {
            st.y = H + 20
            st.x = Math.random() * W
          }
        }
        // cursor: stars lean away a little, swell and glow when it is close
        const dx = st.x + st.ox - mouse.x
        const dy = st.y + st.oy - mouse.y
        const d = Math.hypot(dx, dy)
        let near = 0
        let tx = 0
        let ty = 0
        if (d < 170 && !bus.reduced) {
          near = 1 - d / 170
          tx = (dx / (d || 1)) * near * 38
          ty = (dy / (d || 1)) * near * 38
        }
        st.ox += (tx - st.ox) * 0.1
        st.oy += (ty - st.oy) * 0.1
        const tw = 0.5 + 0.5 * Math.sin(t * st.sp + st.ph)
        const r = st.s * (0.35 + 0.75 * tw * tw) * (1 + near * 1.1)
        ctx.globalAlpha = Math.min(1, 0.35 + 0.65 * tw + near * 0.5)
        ctx.fillStyle = st.c
        star(st.x + st.ox, st.y + st.oy, r, st.rot + t * 0.08 * st.sp + near * 1.2)
      }
      ctx.globalAlpha = 1
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    let rt = 0
    const onResize = () => {
      clearTimeout(rt)
      rt = setTimeout(build, 200)
    }
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting))
    io.observe(hero)
    build()
    raf = requestAnimationFrame(frame)
    addEventListener('pointermove', onMove)
    addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(rt)
      io.disconnect()
      removeEventListener('pointermove', onMove)
      removeEventListener('resize', onResize)
    }
  }, [])
  return <canvas className="sky-canvas" ref={ref} aria-hidden="true" />
}

/* Name built from particles: they swirl in on entry, scatter from the cursor and
   from clicks, then spring back. The h1 stays in the DOM (hidden) for a11y/SEO. */
function NameParticles() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const hero = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!ctx || !hero) return
    const COLS = ['#15260e', '#fbf4de']
    let P = null
    let W = 0
    let H = 0
    let dpr = 1
    let raf = 0
    let visible = true
    let builtOnce = false
    const mouse = { x: -9999, y: -9999 }

    const build = () => {
      const h1 = hero.querySelector('h1')
      const words = [...h1.querySelectorAll('.word')]
      const hr = hero.getBoundingClientRect()
      dpr = Math.min(devicePixelRatio || 1, 2)
      W = Math.ceil(hr.width)
      H = Math.ceil(hr.height)
      canvas.width = W * dpr
      canvas.height = H * dpr
      const off = document.createElement('canvas')
      off.width = W
      off.height = H
      const o = off.getContext('2d', { willReadFrequently: true })
      const cs = getComputedStyle(h1)
      const fs = parseFloat(cs.fontSize)
      o.fillStyle = '#000'
      o.textBaseline = 'alphabetic'
      words.forEach((w, i) => {
        const r = w.getBoundingClientRect()
        o.font = `${i === 1 ? 'italic ' : ''}400 ${fs}px ${cs.fontFamily}`
        if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing
        const text = w.textContent
        const m = o.measureText(text)
        const A = m.fontBoundingBoxAscent ?? fs * 0.9
        const D = m.fontBoundingBoxDescent ?? fs * 0.25
        o.fillText(text, r.left - hr.left, r.top - hr.top + (r.height - (A + D)) / 2 + A + fs * 0.09)
      })
      const data = o.getImageData(0, 0, W, H).data
      let step = Math.max(2, Math.round(fs / 90))
      let pts
      for (;;) {
        pts = [[], []]
        for (let y = 0; y < H; y += step) {
          for (let x = 0; x < W; x += step) {
            if (data[(y * W + x) * 4 + 3] > 120) {
              const wi = y > (words[1].getBoundingClientRect().top - hr.top) ? 1 : 0
              pts[wi].push(x + (Math.random() - 0.5) * step * 0.6, y + (Math.random() - 0.5) * step * 0.6)
            }
          }
        }
        if ((pts[0].length + pts[1].length) / 2 < 36000) break
        step++
      }
      const flat = [...pts[0], ...pts[1]]
      const n = flat.length / 2
      const bounds = [pts[0].length / 2, n]
      const q = {
        n,
        bounds,
        x: new Float32Array(n),
        y: new Float32Array(n),
        vx: new Float32Array(n),
        vy: new Float32Array(n),
        tx: new Float32Array(n),
        ty: new Float32Array(n),
        ang: new Float32Array(n),
        rad: new Float32Array(n),
        ph: new Float32Array(n),
        live: new Uint8Array(n),
        size: step * 1.0 + 0.4,
      }
      const R = Math.max(W, H) * 0.7
      for (let i = 0; i < n; i++) {
        q.tx[i] = flat[i * 2]
        q.ty[i] = flat[i * 2 + 1]
        q.ang[i] = Math.random() * Math.PI * 2
        q.rad[i] = (0.35 + Math.random() * 0.75) * R
        q.ph[i] = Math.random()
        if (builtOnce || bus.reduced) {
          q.x[i] = q.tx[i]
          q.y[i] = q.ty[i]
          q.live[i] = 1
        }
      }
      P = q
      builtOnce = true
      hero.classList.add('has-particles')
    }

    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!P || !visible) return
      const t0 = bus.enteredAt
      const { n, x, y, vx, vy, tx, ty, ang, rad, ph, live } = P
      for (let i = 0; i < n; i++) {
        if (!live[i]) {
          const u = t0 === null ? 0 : Math.min(1, Math.max(0, (now - t0 - 250 - ph[i] * 900) / 1500))
          const e = 1 - Math.pow(1 - u, 3)
          const a = ang[i] + (1 - e) * 5.5
          const r = rad[i] * (1 - e)
          x[i] = tx[i] + Math.cos(a) * r
          y[i] = ty[i] + Math.sin(a) * r
          if (u >= 1) {
            live[i] = 1
            x[i] = tx[i]
            y[i] = ty[i]
          }
          continue
        }
        let ax = (tx[i] - x[i]) * 0.055
        let ay = (ty[i] - y[i]) * 0.055
        const dx = x[i] - mouse.x
        const dy = y[i] - mouse.y
        const d2 = dx * dx + dy * dy
        if (d2 < 12100) {
          const d = Math.sqrt(d2) || 1
          const f = (1 - d / 110) * (1 - d / 110) * 7
          ax += (dx / d) * f
          ay += (dy / d) * f
        }
        vx[i] = (vx[i] + ax) * 0.86
        vy[i] = (vy[i] + ay) * 0.86
        x[i] += vx[i]
        y[i] += vy[i]
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const s = P.size
      let from = 0
      for (let c = 0; c < 2; c++) {
        if (c === 1) {
          // dark outline under the cream surname so it reads on the matcha
          ctx.fillStyle = COLS[0]
          ctx.beginPath()
          const o = s + 2.8
          for (let i = from; i < P.bounds[c]; i++) ctx.rect(x[i] - o / 2, y[i] - o / 2, o, o)
          ctx.fill()
        }
        ctx.fillStyle = COLS[c]
        ctx.beginPath()
        for (let i = from; i < P.bounds[c]; i++) ctx.rect(x[i] - s / 2, y[i] - s / 2, s, s)
        ctx.fill()
        from = P.bounds[c]
      }
    }

    const onMove = (e) => {
      if (bus.reduced) return
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const onDown = (e) => {
      if (bus.reduced || !P) return
      const r = canvas.getBoundingClientRect()
      const cx = e.clientX - r.left
      const cy = e.clientY - r.top
      for (let i = 0; i < P.n; i++) {
        const dx = P.x[i] - cx
        const dy = P.y[i] - cy
        const d = Math.hypot(dx, dy)
        if (d < 260) {
          const f = (1 - d / 260) * 26
          P.vx[i] += (dx / (d || 1)) * f
          P.vy[i] += (dy / (d || 1)) * f
        }
      }
    }
    let rt = 0
    const onResize = () => {
      clearTimeout(rt)
      rt = setTimeout(build, 200)
    }
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting))
    io.observe(hero)
    document.fonts.ready.then(() => {
      build()
      raf = requestAnimationFrame(frame)
    })
    addEventListener('pointermove', onMove)
    addEventListener('pointerdown', onDown)
    addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(rt)
      io.disconnect()
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      removeEventListener('resize', onResize)
      hero.classList.remove('has-particles')
    }
  }, [])
  return <canvas className="name-canvas" ref={ref} aria-hidden="true" />
}

/* Cursor effects: squishy blob trail, magnetic buttons, sparkle trail.
   One rAF loop; desktop pointers only; skipped for reduced motion. */
const MAGNETIC = '.btn, .nav a, .badge, .chip, .case-toggle, .pill, .lib-links a'

function useCursorFx() {
  useEffect(() => {
    if (bus.reduced || !matchMedia('(pointer: fine)').matches) return
    const COLORS = ['#ff6a1a', '#fbf4de', '#1e3a14', '#c9de7e']
    const N = 12
    const blobs = Array.from({ length: N }, (_, i) => {
      const el = document.createElement('span')
      const size = 24 - i * 1.5
      el.className = 'trail'
      el.style.width = el.style.height = size + 'px'
      el.style.marginLeft = el.style.marginTop = -size / 2 + 'px'
      el.style.background = COLORS[i % COLORS.length]
      el.style.opacity = String(1 - i / (N + 2))
      document.body.appendChild(el)
      return { el, x: -100, y: -100, px: -100, py: -100 }
    })
    const mouse = { x: -100, y: -100, seen: false }
    const mags = new Map()
    let raf = 0

    const SPARK = ['#ff6a1a', '#1e3a14', '#fbf4de', '#ffd23f', '#c9de7e']
    let lastSpark = { x: -999, y: -999 }
    const spawnSpark = (x, y) => {
      const el = document.createElement('i')
      el.className = 'spark'
      const sz = 9 + Math.random() * 15
      el.style.cssText = `left:${x + (Math.random() - 0.5) * 16}px;top:${y + (Math.random() - 0.5) * 16}px;width:${sz}px;height:${sz}px;background:${SPARK[(Math.random() * SPARK.length) | 0]};--r:${(Math.random() * 180 - 90) | 0}deg;--dy:${(8 + Math.random() * 26) | 0}px`
      document.body.appendChild(el)
      setTimeout(() => el.remove(), 1000)
    }
    const onMove = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (Math.hypot(e.clientX - lastSpark.x, e.clientY - lastSpark.y) > 30 && !e.target.closest?.('.boot-wrap')) {
        lastSpark = { x: e.clientX, y: e.clientY }
        spawnSpark(e.clientX, e.clientY)
      }
      if (!mouse.seen) {
        mouse.seen = true
        blobs.forEach((b) => ((b.x = b.px = e.clientX), (b.y = b.py = e.clientY)))
      }
    }

    const loop = () => {
      // trail: each blob chases the one before it; stretch along velocity
      let tx = mouse.x
      let ty = mouse.y
      blobs.forEach((b, i) => {
        b.px = b.x
        b.py = b.y
        b.x += (tx - b.x) * (i === 0 ? 0.42 : 0.38)
        b.y += (ty - b.y) * (i === 0 ? 0.42 : 0.38)
        const vx = b.x - b.px
        const vy = b.y - b.py
        const sp = Math.hypot(vx, vy)
        const stretch = 1 + Math.min(sp * 0.06, 0.9)
        const ang = Math.atan2(vy, vx)
        b.el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${ang}rad) scale(${stretch},${1 / Math.sqrt(stretch)})`
        tx = b.x
        ty = b.y
      })

      // magnetic pull within 90px of an element's centre
      document.querySelectorAll(MAGNETIC).forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.bottom < 0 || r.top > innerHeight) return
        let m = mags.get(el)
        if (!m) mags.set(el, (m = { x: 0, y: 0 }))
        const cx = r.left + r.width / 2 - m.x
        const cy = r.top + r.height / 2 - m.y
        const dx = mouse.x - cx
        const dy = mouse.y - cy
        const d = Math.hypot(dx, dy)
        const reach = 90 + Math.max(r.width, r.height) / 2
        const tgtX = d < reach ? dx * 0.28 : 0
        const tgtY = d < reach ? dy * 0.28 : 0
        m.x += (tgtX - m.x) * 0.18
        m.y += (tgtY - m.y) * 0.18
        if (Math.abs(m.x) < 0.05 && Math.abs(m.y) < 0.05 && !tgtX && !tgtY) {
          if (el.style.translate) el.style.translate = ''
        } else {
          el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`
        }
      })

      raf = requestAnimationFrame(loop)
    }

    addEventListener('pointermove', onMove)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
      blobs.forEach((b) => b.el.remove())
    }
  }, [])
}

/* -------------------------------------------------------------------- app */

export default function App() {
  const [entered, setEntered] = useState(bus.reduced)
  const [leaving, setLeaving] = useState(false)
  const [open, setOpen] = useState(null)

  useEffect(() => {
    if (bus.reduced && bus.enteredAt === null) bus.enteredAt = performance.now() - 4000
  }, [])

  const enter = useCallback(() => {
    if (bus.enteredAt === null) bus.enteredAt = performance.now()
    setLeaving(true)
    setTimeout(() => setEntered(true), 900)
  }, [])

  useReveal()
  useFx()
  useCursorFx()

  useEffect(() => {
    document.body.style.overflow = entered ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [entered])

  return (
    <>
      <Cursor />
      <div className="progress" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      {!entered && (
        <div className={leaving ? 'boot-wrap leaving' : 'boot-wrap'}>
          <Boot onEnter={enter} />
        </div>
      )}

      <main className={`site ${leaving || entered ? 'live' : ''}`}>
        <nav className="nav mono">
          <a href="#top" className="brand">
            M.B
          </a>
          <a href="#experience">Experience</a>
          <a href="#cases">Cases</a>
          <a href="#libraries">Libraries</a>
          <a href="#work">Work</a>
          <a href="#contact" className="cta-pill">
            Say hi
          </a>
        </nav>

        <header className="hero" id="top">
          <Sky />
          <NameParticles />
          <div className="pills mono">
            <span className="pill">Ex-PwC Advisory</span>
            <span className="pill">MBA · IIM Lucknow</span>
            <span className="pill">AI systems</span>
          </div>
          <h1 aria-label="Manik Bodamwad">
            <span className="word">
              <Letters text="Manik" />
            </span>
            <span className="word">
              <Letters text="Bodamwad" start={5} />
            </span>
          </h1>
          <p className="pitch">
            I build AI systems you can <em>measure</em>, <em>afford</em> and <em>trust</em>. Nearly
            two years shipping enterprise AI on AWS and Azure at PwC, and three open-source
            libraries other engineers install.
          </p>
          <div className="cta">
            <a className="btn solid" href="#work">
              See what I’ve shipped
            </a>
            <a className="btn" href={links.linkedin} target="_blank" rel="noreferrer">
              Let’s talk ↗
            </a>
          </div>
          <Badge />
        </header>

        <Ticker />

        <section className="stats blk blk-cream" data-reveal>
          {stats.map((s) => (
            <Stat key={s.label} item={s} />
          ))}
        </section>

        <section id="experience" className="sec blk blk-sand">
          <h2 data-reveal>
            <span className="idx mono">01</span> Where I’ve <em>worked</em>
          </h2>
          <ol className="timeline">
            {experience.map((x) => (
              <li key={x.org} data-reveal>
                <div className="when mono">{x.when}</div>
                <div className="what">
                  <h3>
                    {x.org} <span>— {x.role}</span>
                  </h3>
                  <p>{x.body}</p>
                  {x.highlight && <div className="hl mono">★ {x.highlight}</div>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="cases" className="sec blk blk-deep">
          <h2 data-reveal>
            <span className="idx mono">02</span> Enterprise <em>case studies</em>
          </h2>
          <p className="sec-sub" data-reveal>
            Three AI systems I designed and built at PwC for large clients. Names are withheld;
            open a card to see how each one works.
          </p>
          <div className="cases">
            {cases.map((c) => (
              <Case key={c.id} item={c} />
            ))}
          </div>
        </section>

        <section id="libraries" className="sec blk blk-matcha">
          <h2 data-reveal>
            <span className="idx mono">03</span> Libraries on <em>PyPI</em>
          </h2>
          <div className="lib-grid">
            {libraries.map((l) => (
              <article className="lib" key={l.name} data-reveal>
                <div className="lib-top">
                  <h3 className="mono">{l.name}</h3>
                  <img
                    src={`https://img.shields.io/pypi/dm/${l.name}?style=flat-square&label=downloads%2Fmo&labelColor=15260e&color=ff6a1a`}
                    alt={`${l.name} monthly downloads`}
                    height="20"
                    loading="lazy"
                  />
                </div>
                <p>{l.blurb}</p>
                <code className="mono install">pip install {l.name}</code>
                <div className="lib-links mono">
                  <a href={l.pypi} target="_blank" rel="noreferrer">
                    PyPI ↗
                  </a>
                  <a href={l.repo} target="_blank" rel="noreferrer">
                    Source ↗
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="work" className="sec blk blk-orange">
          <h2 data-reveal>
            <span className="idx mono">04</span> Live <em>work</em>
          </h2>
          <p className="sec-sub" data-reveal>
            Four apps you can open right now. Click one and watch it run inside this page.
          </p>
          <div className="proj-list">
            {projects.map((p, i) => (
              <button
                className="proj"
                key={p.id}
                data-reveal
                data-hover
                onClick={() => setOpen(p)}
              >
                <span className="proj-n mono">0{i + 1}</span>
                <span className="proj-name">{p.name}</span>
                <span className="proj-meta mono">{p.kicker}</span>
                <span className="proj-go mono">watch live →</span>
              </button>
            ))}
          </div>
        </section>

        <section className="sec blk blk-sand">
          <h2 data-reveal>
            <span className="idx mono">05</span> Tools I <em>reach for</em>
          </h2>
          <div className="stack" data-reveal>
            {stack.map((s) => (
              <span key={s} className="chip mono">
                {s}
              </span>
            ))}
            {certifications.map((c) => (
              <span key={c} className="chip cert mono">
                Azure {c}
              </span>
            ))}
          </div>
        </section>

        <section id="contact" className="sec contact blk blk-deep">
          <h2 data-reveal>
            Building something <em>hard</em>?
          </h2>
          <p className="sec-sub" data-reveal>
            I like early-stage teams with real problems in AI infrastructure, evaluation and cost.
            Say hello.
          </p>
          <div className="cta" data-reveal>
            <a className="btn solid big" href={links.linkedin} target="_blank" rel="noreferrer">
              Message me on LinkedIn ↗
            </a>
            <a className="btn big" href={links.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a className="btn big" href={links.pypi} target="_blank" rel="noreferrer">
              PyPI ↗
            </a>
          </div>
          <footer className="foot mono">
            © {new Date().getFullYear()} Manik Bodamwad · built with React + canvas · move your mouse, click anywhere
          </footer>
        </section>
      </main>

      {open && <Viewer project={open} onClose={() => setOpen(null)} />}
    </>
  )
}
