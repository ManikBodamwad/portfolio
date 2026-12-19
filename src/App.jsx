import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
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

const Scene = lazy(() => import('./Scene.jsx'))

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
        <p className="boot-hint mono">{ready ? 'press and hold · or hold space' : 'indexing 900 vectors'}</p>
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
    <article className={`case ${open ? 'open' : ''}`} data-reveal>
      <div className="mono kicker">{item.kicker}</div>
      <h3>{item.title}</h3>
      <p className="case-ctx">{item.context}</p>
      <div className="case-more" aria-hidden={!open}>
        <div>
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

  useEffect(() => {
    document.body.style.overflow = entered ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [entered])

  return (
    <>
      <Cursor />
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      {!entered && (
        <div className={leaving ? 'boot-wrap leaving' : 'boot-wrap'}>
          <Boot onEnter={enter} />
        </div>
      )}

      <main className={`site ${leaving || entered ? 'live' : ''}`}>
        <nav className="nav mono">
          <a href="#top" className="brand">
            M.B<span>●</span>
          </a>
          <div>
            <a href="#experience">Experience</a>
            <a href="#cases">Case studies</a>
            <a href="#libraries">Libraries</a>
            <a href="#work">Work</a>
            <a href="#contact">Contact</a>
          </div>
        </nav>

        <header className="hero" id="top">
          <div className="mono eyebrow">Ex-PwC Advisory · MBA, IIM Lucknow · AI systems</div>
          <h1>
            <span className="line">
              <span>Manik</span>
            </span>
            <span className="line">
              <span>
                <em>Bodamwad</em>
              </span>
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
          <div className="scroll-cue mono">scroll · the network follows</div>
        </header>

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track mono">
            {[...ticker, ...ticker, ...ticker].map((t, i) => (
              <span key={i}>{t} <b>/</b> </span>
            ))}
          </div>
        </div>

        <section className="stats" data-reveal>
          {stats.map((s) => (
            <Stat key={s.label} item={s} />
          ))}
        </section>

        <section id="experience" className="sec">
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

        <section id="cases" className="sec">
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

        <section id="libraries" className="sec">
          <h2 data-reveal>
            <span className="idx mono">03</span> Libraries on <em>PyPI</em>
          </h2>
          <div className="lib-grid">
            {libraries.map((l) => (
              <article className="lib" key={l.name} data-reveal>
                <div className="lib-top">
                  <h3 className="mono">{l.name}</h3>
                  <img
                    src={`https://img.shields.io/pypi/dm/${l.name}?style=flat-square&label=downloads%2Fmo&labelColor=0c0b09&color=ff4d1c`}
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

        <section id="work" className="sec">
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

        <section className="sec">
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

        <section id="contact" className="sec contact">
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
            © {new Date().getFullYear()} Manik Bodamwad · built with React + Three.js · click anywhere
            in the network
          </footer>
        </section>
      </main>

      {open && <Viewer project={open} onClose={() => setOpen(null)} />}
    </>
  )
}
