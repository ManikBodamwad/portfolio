import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { bus } from './bus'

const N = 900
const CLUSTERS = 7

function rng(seed) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
}

function buildNetwork() {
  const r = rng(11)
  const gauss = () => (r() + r() + r() + r() - 2) * 0.5
  const centers = Array.from({ length: CLUSTERS }, () => [
    (r() - 0.5) * 11,
    (r() - 0.5) * 6.4,
    (r() - 0.5) * 5,
  ])

  const base = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    const c = i % CLUSTERS
    const spread = 0.85 + (c % 3) * 0.28
    base[i * 3] = centers[c][0] + gauss() * spread * 2.1
    base[i * 3 + 1] = centers[c][1] + gauss() * spread * 1.6
    base[i * 3 + 2] = centers[c][2] + gauss() * spread * 2
  }

  const edges = []
  const seen = new Set()
  const adj = Array.from({ length: N }, () => [])
  const add = (a, b) => {
    const key = a < b ? a * N + b : b * N + a
    if (a === b || seen.has(key)) return
    seen.add(key)
    edges.push(a, b)
    adj[a].push(b)
    adj[b].push(a)
  }
  const dist2 = (a, b) => {
    const dx = base[a * 3] - base[b * 3]
    const dy = base[a * 3 + 1] - base[b * 3 + 1]
    const dz = base[a * 3 + 2] - base[b * 3 + 2]
    return dx * dx + dy * dy + dz * dz
  }
  // local links: two nearest neighbours within the same cluster
  for (let i = 0; i < N; i++) {
    const c = i % CLUSTERS
    const best = [
      [Infinity, -1],
      [Infinity, -1],
    ]
    for (let j = c; j < N; j += CLUSTERS) {
      if (j === i) continue
      const d = dist2(i, j)
      if (d < best[0][0]) {
        best[1] = best[0]
        best[0] = [d, j]
      } else if (d < best[1][0]) best[1] = [d, j]
    }
    best.forEach(([, j]) => j >= 0 && add(i, j))
  }
  const localCount = edges.length / 2
  // long-range "highway" links between clusters, like HNSW's upper layers
  for (let k = 0; k < 70; k++) {
    const a = Math.floor(r() * N)
    let b = Math.floor(r() * N)
    if (a % CLUSTERS === b % CLUSTERS) b = (b + 1) % N
    add(a, b)
  }

  const colors = new Float32Array(N * 3)
  const bone = new THREE.Color('#15260e')
  const leaf = new THREE.Color('#fbf4de')
  const signal = new THREE.Color('#ff6a1a')
  for (let i = 0; i < N; i++) {
    const c = i % 17 === 0 ? signal : i % 4 === 0 ? leaf : bone
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }

  return { base, colors, edges: new Uint16Array(edges), adj, localCount }
}

function Network() {
  const group = useRef()
  const pointsRef = useRef()
  const linesRef = useRef()
  const probeRef = useRef()
  const haloRef = useRef()
  const { viewport } = useThree()
  const net = useMemo(buildNetwork, [])
  const positions = useMemo(() => new Float32Array(N * 3), [])
  const linePos = useMemo(() => new Float32Array(net.edges.length * 3), [net])
  const ripples = useRef([])
  const mouse = useRef({ x: 0, y: 0, sx: 0, sy: 0 })
  const probe = useRef({ from: 0, to: 0, t: 1, hops: 0 })
  const vpRef = useRef(viewport)
  vpRef.current = viewport

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const onDown = (e) => {
      const vp = vpRef.current
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -((e.clientY / window.innerHeight) * 2 - 1)
      ripples.current.push({
        x: (nx * vp.width) / 2,
        y: (ny * vp.height) / 2,
        z: 0,
        t0: performance.now() / 1000,
      })
      if (ripples.current.length > 5) ripples.current.shift()
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [])

  useFrame((state, delta) => {
    const now = performance.now() / 1000
    const m = mouse.current
    m.sx += (m.x - m.sx) * Math.min(1, delta * 2.2)
    m.sy += (m.y - m.sy) * Math.min(1, delta * 2.2)

    // entrance: the point cloud bursts out of a tight orb, overshoots and settles
    let scale = 0.07
    if (bus.enteredAt !== null) {
      const x = Math.min(1, (performance.now() - bus.enteredAt) / 2600)
      const c1 = 1.9
      const c3 = c1 + 1
      const e = 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
      scale = 0.07 + e * 0.93
    }

    const rs = ripples.current
    while (rs.length && now - rs[0].t0 > 3.2) rs.shift()

    const base = net.base
    for (let i = 0; i < N; i++) {
      const i3 = i * 3
      let x = base[i3] * scale
      let y = base[i3 + 1] * scale
      let z = base[i3 + 2] * scale
      const breathe = 0.035 * Math.sin(now * 0.7 + i * 0.9) * scale
      x += breathe
      y += breathe * 0.8
      for (let k = 0; k < rs.length; k++) {
        const r = rs[k]
        const dx = x - r.x
        const dy = y - r.y
        const dz = z - r.z
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4
        const age = now - r.t0
        const front = age * 5.2
        const w = 0.9
        const wave = Math.exp(-((d - front) * (d - front)) / (w * w))
        const amp = 0.9 * Math.exp(-age * 1.1)
        const push = (wave * amp) / d
        x += dx * push
        y += dy * push
        z += dz * push
      }
      positions[i3] = x
      positions[i3 + 1] = y
      positions[i3 + 2] = z
    }
    const pa = pointsRef.current.geometry.attributes.position
    pa.needsUpdate = true

    const e = net.edges
    for (let k = 0; k < e.length; k++) {
      const p = e[k] * 3
      linePos[k * 3] = positions[p]
      linePos[k * 3 + 1] = positions[p + 1]
      linePos[k * 3 + 2] = positions[p + 2]
    }
    linesRef.current.geometry.attributes.position.needsUpdate = true

    // the "search probe" hops node to node along the graph
    const pr = probe.current
    pr.t += delta * 2.4
    if (pr.t >= 1) {
      pr.from = pr.to
      const options = net.adj[pr.from]
      pr.to = options.length ? options[Math.floor(Math.random() * options.length)] : pr.from
      pr.t = 0
      pr.hops++
    }
    const a = pr.from * 3
    const b = pr.to * 3
    const ease = pr.t * pr.t * (3 - 2 * pr.t)
    const px = positions[a] + (positions[b] - positions[a]) * ease
    const py = positions[a + 1] + (positions[b + 1] - positions[a + 1]) * ease
    const pz = positions[a + 2] + (positions[b + 2] - positions[a + 2]) * ease
    probeRef.current.position.set(px, py, pz)
    haloRef.current.position.set(px, py, pz)
    const pulse = 1 + 0.35 * Math.sin(now * 6)
    haloRef.current.scale.setScalar(pulse)

    // camera-ish motion: mouse parallax + scroll-driven rotation
    const doc = document.documentElement
    const sp = doc.scrollHeight > window.innerHeight
      ? window.scrollY / (doc.scrollHeight - window.innerHeight)
      : 0
    const g = group.current
    g.rotation.y = now * 0.04 + m.sx * 0.28 + sp * Math.PI * 1.1
    g.rotation.x = m.sy * 0.14 + sp * 0.35
    g.position.x = -sp * 1.2
    state.camera.position.z = 9.5 - sp * 1.8
  })

  return (
    <group ref={group}>
      <points ref={pointsRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} usage={THREE.DynamicDrawUsage} />
          <bufferAttribute attach="attributes-color" args={[net.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.062} sizeAttenuation vertexColors transparent opacity={0.95} depthWrite={false} />
      </points>
      <lineSegments ref={linesRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePos, 3]} usage={THREE.DynamicDrawUsage} />
        </bufferGeometry>
        <lineBasicMaterial color="#15260e" transparent opacity={0.3} depthWrite={false} />
      </lineSegments>
      <mesh ref={probeRef}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshBasicMaterial color="#ff6a1a" />
      </mesh>
      <mesh ref={haloRef}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color="#ff6a1a" transparent opacity={0.4} depthWrite={false} />
      </mesh>
    </group>
  )
}

export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 9.5], fov: 50 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
    >
      <Network />
    </Canvas>
  )
}
