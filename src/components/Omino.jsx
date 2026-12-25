import { useMemo } from 'react'
import { POSE, metti, pezzi, DIVISE } from '../figura.js'
import { camera } from '../scena3d.js'

// Dove sta la palla in ogni gesto (stessi assi della figura)
const PALLE = {
  battutaB: [-0.05, 0.42, 2.3], bagher: [0, 0.74, 1.12], palleggio: [0, 0.22, 2.06], carico: [0.05, 0.62, 2.42],
  muro: [0.02, 0.5, 2.36], bassa: [0, 0.96, 0.62], attesa: null, tocco: [0.2, 0.42, 2.36],
}
const f = (n) => Math.round(n * 10) / 10

export function Palla({ x, y, r, giro = 25 }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${giro})`}>
      <circle r={f(r)} fill="#FCD400" stroke="#0A2647" strokeOpacity=".7" strokeWidth={f(r * 0.12)} />
      <path d={`M${f(-r * 0.42)} ${f(-r * 0.9)}Q${f(r * 0.02)} 0 ${f(-r * 0.42)} ${f(r * 0.9)}M${f(r * 0.42)} ${f(-r * 0.9)}Q${f(-r * 0.02)} 0 ${f(r * 0.42)} ${f(r * 0.9)}`} fill="none" stroke="#1058A8" strokeWidth={f(r * 0.26)} />
    </g>
  )
}

// Figura ferma in un gesto di pallavolo, disegnata con gli stessi pezzi delle scene 3D
export default function Omino({ posa = 'attesa', ang = -2.2, divisa = 'arena', conPalla = true, alto = 64, margine = 4, className }) {
  const d = useMemo(() => {
    const cam = camera({ pos: [0, -9, 1.3], verso: [0, 0, 1.2], fov: 30, w: 200, h: 200, vmin: 24 })
    const g = metti(POSE[posa], { ang })
    const lista = pezzi(g, cam.proietta, DIVISE[divisa])
    let palla = null
    if (conPalla && PALLE[posa]) {
      const [px, py, pz] = PALLE[posa], c = Math.cos(ang), s = Math.sin(ang)
      const q = cam.proietta([px * c - py * s, px * s + py * c, pz])
      palla = { x: q.x, y: q.y, r: 0.12 * q.s }
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
    const tocca = (x, y, r) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r) }
    lista.forEach((p) => {
      if (p.t === 'l') { tocca(p.a.x, p.a.y, p.w / 2); tocca(p.b.x, p.b.y, p.w / 2) } else if (p.t === 'c') tocca(p.a.x, p.a.y, p.r)
      else p.punti.forEach((q) => tocca(q.x, q.y, p.w / 2))
    })
    if (palla) tocca(palla.x, palla.y, palla.r)
    return { lista, palla, box: [x0 - margine, y0 - margine, x1 - x0 + 2 * margine, y1 - y0 + 2 * margine] }
  }, [posa, ang, divisa, conPalla, margine])
  const [bx, by, bw, bh] = d.box
  return (
    <svg viewBox={`${f(bx)} ${f(by)} ${f(bw)} ${f(bh)}`} height={alto} width={f((alto * bw) / bh)} className={className} aria-hidden="true" focusable="false">
      {d.lista.map((p, i) => (p.t === 'l'
        ? <line key={i} x1={f(p.a.x)} y1={f(p.a.y)} x2={f(p.b.x)} y2={f(p.b.y)} stroke={p.c} strokeWidth={f(p.w)} strokeLinecap="round" />
        : p.t === 'c'
          ? <circle key={i} cx={f(p.a.x)} cy={f(p.a.y)} r={f(p.r)} fill={p.c} />
          : <polygon key={i} points={p.punti.map((q) => `${f(q.x)},${f(q.y)}`).join(' ')} fill={p.c} stroke={p.c} strokeWidth={f(p.w)} strokeLinejoin="round" />))}
      {d.palla && <Palla {...d.palla} />}
    </svg>
  )
}
