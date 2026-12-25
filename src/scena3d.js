// Campo da pallavolo in prospettiva, disegnato su canvas. Misure vere, in metri:
// campo 9 x 18, linea d'attacco a 3 m, rete femminile 2,24 m, antenne 80 cm sopra la rete, palla 21 cm.
// x = destra, y = profondità (rete a y = 0, avversarie a y positivo), z = altezza.
import { pezzi, metti, DIVISE } from './figura.js'

export const RETE = 2.24
export const G = 9.81
export const RP = 0.105

const TINTE = {
  muro1: '#0B2A52', muro2: '#0D3261', tribuna: '#123C72', libera: '#1058A8', campo: '#E07235', campo2: '#D3662B', linea: '#FFFFFF',
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const norma = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }

// Telecamera: occhi in "pos", sguardo verso "verso", campo visivo orizzontale in gradi.
export function camera({ pos, verso, fov = 60, w, h, centro = 0.5, vmin = 34 }) {
  const f = norma(sub(verso, pos))
  const r = norma([f[1], -f[0], 0])
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
  const rad = Math.PI / 180
  // su schermi larghi e bassi si allarga l'inquadratura per non tagliare in altezza
  const F = Math.min(w / 2 / Math.tan(fov * rad / 2), h / 2 / Math.tan(vmin * rad / 2))
  const occhio = (p) => { const d = sub(p, pos); return [dot(d, r), dot(d, u), dot(d, f)] }
  const schermo = (c) => ({ x: w / 2 + F * c[0] / c[2], y: h * centro - F * c[1] / c[2], s: F / c[2], d: c[2] })
  const proietta = (p) => { const c = occhio(p); if (c[2] < 0.05) c[2] = 0.05; return schermo(c) }
  // poligono tagliato sul piano vicino alla telecamera
  const poligono = (punti, vicino = 0.25) => {
    const c = punti.map(occhio)
    const out = []
    for (let i = 0; i < c.length; i++) {
      const a = c[i], b = c[(i + 1) % c.length]
      const da = a[2] - vicino, db = b[2] - vicino
      if (da >= 0) out.push(a)
      if ((da >= 0) !== (db >= 0)) { const k = da / (da - db); out.push([0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * k)) }
    }
    return out.map(schermo)
  }
  // dal punto dello schermo al pavimento (z = 0)
  const pavimento = (sx, sy) => {
    const cx = (sx - w / 2) / F, cy = -(sy - h * centro) / F
    const dir = [0, 1, 2].map((i) => f[i] + r[i] * cx + u[i] * cy)
    if (dir[2] >= -1e-4) return null
    const k = -pos[2] / dir[2]
    return [pos[0] + dir[0] * k, pos[1] + dir[1] * k]
  }
  return { proietta, poligono, pavimento, w, h, F, pos, visibile: (p) => occhio(p)[2] > 0.25, prof: (p) => occhio(p)[2] }
}

function riempi(ctx, punti, colore) {
  if (punti.length < 3) return
  ctx.beginPath()
  punti.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
  ctx.closePath()
  ctx.fillStyle = colore
  ctx.fill()
}
const rett = (x0, y0, x1, y1, z = 0) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]

export function disegnaPalestra(ctx, cam) {
  const { w, h } = cam
  ctx.fillStyle = TINTE.muro1
  ctx.fillRect(0, 0, w, h)
  // parete e tribuna sul fondo
  const P = 17.5
  riempi(ctx, cam.poligono([[-24, P, 0], [24, P, 0], [24, P, 3.1], [-24, P, 3.1]]), TINTE.muro2)
  for (let i = 0; i < 5; i++) riempi(ctx, cam.poligono([[-24, P, 3.2 + i * 0.62], [24, P, 3.2 + i * 0.62], [24, P, 3.55 + i * 0.62], [-24, P, 3.55 + i * 0.62]]), TINTE.tribuna)
  // pavimento
  riempi(ctx, cam.poligono(rett(-24, -16, 24, P)), TINTE.libera)
  riempi(ctx, cam.poligono(rett(-4.5, 0, 4.5, 9)), TINTE.campo)
  riempi(ctx, cam.poligono(rett(-4.5, -9, 4.5, 0)), TINTE.campo)
  riempi(ctx, cam.poligono(rett(-4.5, 0, 4.5, 3)), TINTE.campo2)
  riempi(ctx, cam.poligono(rett(-4.5, -3, 4.5, 0)), TINTE.campo2)
  // linee larghe 5 cm, come da regolamento (appena ingrossate per lo schermo)
  const L = 0.07
  const linea = (x0, y0, x1, y1) => riempi(ctx, cam.poligono(rett(x0, y0, x1, y1, 0.002)), TINTE.linea)
  for (const s of [1, -1]) {
    linea(-4.5, s * 9 - L, 4.5, s * 9 + L)
    linea(-4.5, s * 3 - L, 4.5, s * 3 + L)
    linea(-4.5 - L, 0, -4.5 + L, s * 9)
    linea(4.5 - L, 0, 4.5 + L, s * 9)
  }
  linea(-4.5, -L, 4.5, L)
}

export function disegnaRete(ctx, cam) {
  const vicina = cam.prof([0, 0, 2]) < 5.2
  const passo = vicina ? 0.25 : 0.5
  ctx.lineWidth = vicina ? 1.1 : 0.8
  ctx.strokeStyle = vicina ? 'rgba(240,246,255,.42)' : 'rgba(240,246,255,.3)'
  ctx.beginPath()
  for (let x = -4.5; x <= 4.51; x += passo) {
    const a = cam.proietta([x, 0, RETE - 1]), b = cam.proietta([x, 0, RETE])
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
  }
  for (let z = RETE - 1; z < RETE - 0.05; z += passo) {
    const a = cam.proietta([-4.5, 0, z]), b = cam.proietta([4.5, 0, z])
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
  }
  ctx.stroke()
  // nastro in alto e corda in basso
  riempi(ctx, cam.poligono([[-4.75, 0, RETE - 0.075], [4.75, 0, RETE - 0.075], [4.75, 0, RETE], [-4.75, 0, RETE]]), '#FFFFFF')
  riempi(ctx, cam.poligono([[-4.75, 0, RETE - 1.03], [4.75, 0, RETE - 1.03], [4.75, 0, RETE - 0.99], [-4.75, 0, RETE - 0.99]]), 'rgba(255,255,255,.75)')
  for (const lato of [-1, 1]) {
    // palo
    const p0 = cam.proietta([lato * 5.35, 0, 0]), p1 = cam.proietta([lato * 5.35, 0, RETE + 0.12])
    ctx.strokeStyle = '#C9D5E6'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, 0.1 * p0.s)
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke()
    // antenna a bande di 10 cm
    ctx.lineCap = 'butt'
    for (let i = 0; i < 18; i++) {
      const a = cam.proietta([lato * 4.5, 0, RETE - 1 + i * 0.1]), b = cam.proietta([lato * 4.5, 0, RETE - 1 + (i + 1) * 0.1])
      ctx.strokeStyle = i % 2 ? '#FFFFFF' : '#E0322D'
      ctx.lineWidth = Math.max(2.4, 0.035 * a.s)
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    }
  }
}

export function ombra(ctx, cam, x, y, r, alfa = 0.28) {
  if (!cam.visibile([x, y, 0])) return
  const c = cam.proietta([x, y, 0]), a = cam.proietta([x, y - r, 0]), b = cam.proietta([x, y + r, 0])
  ctx.fillStyle = `rgba(6,18,38,${alfa})`
  ctx.beginPath()
  ctx.ellipse(c.x, c.y, r * c.s, Math.max(1, Math.abs(a.y - b.y) / 2), 0, 0, Math.PI * 2)
  ctx.fill()
}

export function disegnaPezzi(ctx, lista) {
  ctx.lineJoin = 'round'
  for (const p of lista) {
    if (p.t === 'l') {
      ctx.strokeStyle = p.c; ctx.lineWidth = p.w; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(p.a.x, p.a.y); ctx.lineTo(p.b.x, p.b.y); ctx.stroke()
    } else if (p.t === 'c') {
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.a.x, p.a.y, p.r, 0, Math.PI * 2); ctx.fill()
    } else {
      ctx.fillStyle = p.c; ctx.strokeStyle = p.c; ctx.lineWidth = p.w
      ctx.beginPath(); p.punti.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); ctx.fill(); ctx.stroke()
    }
  }
}

// La palla: un po' più grande del vero quando è lontana, perché lo schermo è piccolo.
export function disegnaPalla(ctx, cam, p, giro = 0) {
  if (!cam.visibile(p)) return
  const q = cam.proietta(p)
  const vero = RP * q.s
  const r = Math.hypot(vero, 4.4)
  ctx.save()
  ctx.translate(q.x, q.y)
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = '#FCD400'; ctx.fill()
  if (r > 6) {
    ctx.clip()
    ctx.rotate(giro)
    ctx.strokeStyle = '#1058A8'; ctx.lineWidth = r * 0.3
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * r * 1.25, 0, r * 0.95, 0, Math.PI * 2); ctx.stroke() }
  }
  ctx.restore()
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(6,18,38,.55)'
  ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.stroke()
}

export function disegnaGiocatrice(ctx, cam, g) {
  const lista = pezzi(metti(g.posa, g), cam.proietta, { ...DIVISE[g.divisa || 'avversaria'], ...(g.tinta || {}) })
  disegnaPezzi(ctx, lista)
}

// Disegna tutta la scena nell'ordine giusto (dal fondo verso chi guarda)
export function disegnaScena(ctx, cam, { giocatrici = [], palla = null, scia = null, segni = null }) {
  disegnaPalestra(ctx, cam)
  if (segni) segni(ctx, cam)
  for (const g of giocatrici) ombra(ctx, cam, g.x, g.y, 0.34)
  if (palla) ombra(ctx, cam, palla[0], palla[1], 0.14, 0.4)
  const cose = giocatrici.map((g) => ({ d: cam.prof([g.x, g.y, 1]), y: g.y, fai: () => disegnaGiocatrice(ctx, cam, g) }))
  if (scia && scia.length > 1) {
    const dd = palla ? cam.prof(palla) : cam.prof(scia[scia.length - 1])
    cose.push({ d: dd + 0.01, y: palla ? palla[1] : 1, fai: () => disegnaScia(ctx, cam, scia) })
  }
  if (palla) cose.push({ d: cam.prof(palla), y: palla[1], fai: () => disegnaPalla(ctx, cam, palla, palla[3] || 0) })
  // la rete divide le due metà: prima chi sta di là, poi la rete, poi chi sta di qua (se la telecamera è di qua)
  const dila = cose.filter((c) => c.y >= 0).sort((a, b) => b.d - a.d)
  const diqua = cose.filter((c) => c.y < 0).sort((a, b) => b.d - a.d)
  dila.forEach((c) => c.fai())
  disegnaRete(ctx, cam)
  diqua.forEach((c) => c.fai())
}

function disegnaScia(ctx, cam, punti) {
  ctx.lineCap = 'round'
  for (let i = 1; i < punti.length; i++) {
    if (!cam.visibile(punti[i]) || !cam.visibile(punti[i - 1])) continue
    const a = cam.proietta(punti[i - 1]), b = cam.proietta(punti[i])
    ctx.strokeStyle = `rgba(252,212,0,${0.15 + 0.6 * (i / punti.length)})`
    ctx.lineWidth = Math.max(2, 0.06 * b.s)
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
  }
}

// ---------- Traiettorie ----------
// Volo da a a b in T secondi: gravità in verticale, rallentamento dell'aria in orizzontale (k), oscillazione della float.
export function volo(a, b, T, { k = 0.3, onda = 0, fase = 0, giro = 0 } = {}) {
  const vz = (b[2] - a[2] + G * T * T / 2) / T
  const N = 1 - Math.exp(-k * T)
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1
  return (t) => {
    const q = Math.max(0, t)
    const s = (1 - Math.exp(-k * q)) / N
    const u = Math.min(1, q / T)
    const w = onda ? onda * Math.sin(fase + u * 7.5) * 4 * u * (1 - u) : 0
    return [a[0] + dx * s - (dy / L) * w, a[1] + dy * s + (dx / L) * w, a[2] + vz * q - G * q * q / 2, giro * q]
  }
}

// Tempo di volo più breve che passa sopra la rete con il margine chiesto
export function tempoSopraRete(a, b, margine = 0.25, T0 = 0.8, opz) {
  for (let T = T0; T < 2.2; T += 0.02) {
    const f = volo(a, b, T, opz)
    let ok = true
    for (let i = 1; i <= 60; i++) {
      const p = f(T * i / 60), prec = f(T * (i - 1) / 60)
      if ((prec[1] >= 0) !== (p[1] >= 0)) { ok = Math.min(p[2], prec[2]) > RETE + RP + margine; break }
    }
    if (ok) return T
  }
  return 1.6
}
