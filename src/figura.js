// Giocatrici snodate. Ogni posa è un insieme di punti 3D in metri, visti dalla giocatrice:
// x = destra, y = avanti, z = alto. La stessa figura serve per le scene 3D e per le icone.

const S = 0.185 // mezza larghezza delle spalle
const A = 0.115 // mezza larghezza delle anche

// bac, col, tes = bacino, base del collo, testa (y, z). go, ma, gi, pi = gomiti, mani, ginocchia, piedi: [sinistra, destra]
function posa({ bac, col, tes, go, ma, gi, pi, giro = 0 }) {
  const spalla = (lato) => {
    const x = lato * S
    return [x * Math.cos(giro), col[0] + x * Math.sin(giro), col[1] - 0.02]
  }
  return {
    bac: [0, bac[0], bac[1]], col: [0, col[0], col[1]], tes: [tes[2] || 0, tes[0], tes[1]],
    spS: spalla(-1), spD: spalla(1),
    goS: go[0], goD: go[1], maS: ma[0], maD: ma[1],
    anS: [-A, bac[0], bac[1] - 0.02], anD: [A, bac[0], bac[1] - 0.02],
    giS: gi[0], giD: gi[1], piS: pi[0], piD: pi[1],
  }
}
const due = (x, y, z) => [[-x, y, z], [x, y, z]]

export const POSE = {
  attesa: posa({ bac: [-0.06, 0.9], col: [0.1, 1.37], tes: [0.19, 1.6], go: due(0.31, 0.15, 1.12), ma: due(0.21, 0.42, 1.12), gi: due(0.2, 0.14, 0.49), pi: due(0.25, -0.04, 0.07) }),
  bassa: posa({ bac: [-0.24, 0.64], col: [0.14, 1.03], tes: [0.29, 1.24], go: due(0.33, 0.32, 0.82), ma: due(0.24, 0.6, 0.7), gi: due(0.31, 0.18, 0.44), pi: due(0.38, -0.06, 0.07) }),
  bagher: posa({ bac: [-0.22, 0.72], col: [0.1, 1.17], tes: [0.22, 1.4], go: due(0.12, 0.4, 0.98), ma: due(0.035, 0.68, 0.84), gi: due(0.24, 0.18, 0.44), pi: due(0.28, -0.06, 0.07) }),
  palleggio: posa({ bac: [-0.02, 0.9], col: [0.0, 1.41], tes: [0.0, 1.64], go: due(0.31, 0.2, 1.52), ma: due(0.12, 0.2, 1.88), gi: due(0.17, 0.12, 0.48), pi: due(0.18, -0.05, 0.07) }),
  spinta: posa({ bac: [0.02, 0.99], col: [0.03, 1.51], tes: [-0.02, 1.73], go: due(0.21, 0.2, 1.8), ma: due(0.13, 0.28, 2.12), gi: due(0.14, 0.05, 0.53), pi: due(0.15, -0.05, 0.07) }),
  muro: posa({ bac: [0, 1.0], col: [0.04, 1.52], tes: [0.05, 1.74], go: due(0.24, 0.1, 1.84), ma: due(0.19, 0.24, 2.19), gi: due(0.12, 0.05, 0.56), pi: due(0.12, -0.12, 0.14) }),
  murobasso: posa({ bac: [-0.05, 0.86], col: [0.05, 1.37], tes: [0.1, 1.6], go: due(0.33, 0.14, 1.36), ma: due(0.22, 0.24, 1.66), gi: due(0.17, 0.16, 0.47), pi: due(0.18, -0.05, 0.07) }),
  carico: posa({
    bac: [0.04, 1.02], col: [-0.06, 1.53], tes: [-0.03, 1.75], giro: -0.5,
    go: [[-0.32, 0.24, 1.7], [0.44, -0.2, 1.64]], ma: [[-0.2, 0.44, 1.96], [0.34, -0.36, 1.88]],
    gi: [[-0.12, -0.04, 0.62], [0.13, 0.02, 0.62]], pi: [[-0.12, -0.42, 0.46], [0.13, -0.38, 0.38]],
  }),
  colpo: posa({
    bac: [-0.02, 1.02], col: [0.04, 1.53], tes: [0.09, 1.74, -0.05], giro: 0.25,
    go: [[-0.3, 0.14, 1.26], [0.27, 0.12, 1.86]], ma: [[-0.14, 0.32, 1.2], [0.2, 0.28, 2.17]],
    gi: [[-0.12, 0.14, 0.6], [0.13, 0.16, 0.6]], pi: [[-0.12, -0.14, 0.26], [0.13, -0.1, 0.22]],
  }),
  dopo: posa({
    bac: [-0.05, 1.0], col: [0.12, 1.48], tes: [0.2, 1.68], giro: 0.45,
    go: [[-0.32, 0.02, 1.18], [0.2, 0.38, 1.4]], ma: [[-0.3, 0.14, 0.94], [0.0, 0.52, 1.18]],
    gi: [[-0.12, 0.14, 0.58], [0.13, 0.16, 0.58]], pi: [[-0.12, 0.02, 0.18], [0.13, 0.04, 0.16]],
  }),
  // braccio già disteso e mano ferma: pallonetto
  tocco: posa({
    bac: [0, 1.02], col: [0.0, 1.53], tes: [0.05, 1.75, -0.04], giro: -0.05,
    go: [[-0.3, 0.12, 1.36], [0.25, 0.1, 1.86]], ma: [[-0.2, 0.32, 1.38], [0.2, 0.26, 2.19]],
    gi: [[-0.12, 0.08, 0.6], [0.13, 0.1, 0.6]], pi: [[-0.12, -0.16, 0.26], [0.13, -0.12, 0.22]],
  }),
  battutaA: posa({
    bac: [0, 0.98], col: [0, 1.49], tes: [0.04, 1.72], giro: -0.35,
    go: [[-0.28, 0.28, 1.3], [0.34, -0.02, 1.42]], ma: [[-0.16, 0.52, 1.36], [0.3, 0.08, 1.72]],
    gi: [[-0.14, 0.22, 0.54], [0.14, -0.08, 0.52]], pi: [[-0.14, 0.26, 0.07], [0.15, -0.26, 0.07]],
  }),
  battutaB: posa({
    bac: [0.02, 0.98], col: [-0.04, 1.49], tes: [0.0, 1.72], giro: -0.55,
    go: [[-0.28, 0.24, 1.66], [0.42, -0.2, 1.6]], ma: [[-0.16, 0.42, 1.92], [0.32, -0.34, 1.84]],
    gi: [[-0.14, 0.24, 0.54], [0.14, -0.06, 0.52]], pi: [[-0.14, 0.28, 0.07], [0.15, -0.26, 0.07]],
  }),
  battutaC: posa({
    bac: [0.08, 0.99], col: [0.12, 1.5], tes: [0.17, 1.72, -0.04], giro: 0.2,
    go: [[-0.3, 0.2, 1.24], [0.26, 0.2, 1.84]], ma: [[-0.18, 0.4, 1.2], [0.2, 0.36, 2.14]],
    gi: [[-0.14, 0.28, 0.54], [0.14, 0.02, 0.52]], pi: [[-0.14, 0.28, 0.07], [0.15, -0.24, 0.1]],
  }),
}

// Corsa: fase in radianti
export function corsa(fase) {
  const s = Math.sin(fase), c = Math.cos(fase)
  return posa({
    bac: [0, 0.95], col: [0.12, 1.44], tes: [0.2, 1.66], giro: s * 0.25,
    go: [[-0.27, 0.06 - s * 0.24, 1.2], [0.27, 0.06 + s * 0.24, 1.2]],
    ma: [[-0.22, 0.24 - s * 0.34, 1.12 - s * 0.12], [0.22, 0.24 + s * 0.34, 1.12 + s * 0.12]],
    gi: [[-0.12, 0.14 + s * 0.26, 0.54 + Math.max(0, s) * 0.12], [0.12, 0.14 - s * 0.26, 0.54 + Math.max(0, -s) * 0.12]],
    pi: [[-0.12, -0.02 + s * 0.44, 0.07 + Math.max(0, c) * 0.24], [0.12, -0.02 - s * 0.44, 0.07 + Math.max(0, -c) * 0.24]],
  })
}

export const liscia = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k) }

// Passaggio da una posa all'altra (k da 0 a 1)
export function mescola(a, b, k) {
  const out = {}
  for (const n in a) out[n] = [0, 1, 2].map((i) => a[n][i] + (b[n][i] - a[n][i]) * k)
  return out
}

// Sequenza di pose nel tempo: [[ms, posa], ...]
export function sequenza(tappe, t) {
  if (t <= tappe[0][0]) return tappe[0][1]
  for (let i = 1; i < tappe.length; i++) {
    if (t <= tappe[i][0]) {
      const [t0, a] = tappe[i - 1]
      return mescola(a, tappe[i][1], liscia((t - t0) / (tappe[i][0] - t0)))
    }
  }
  return tappe[tappe.length - 1][1]
}

const SOPRA = ['col', 'tes', 'spS', 'spD', 'goS', 'goD', 'maS', 'maD']

// Mette la figura nel campo: posizione, direzione dello sguardo (0 = verso y positivo), torsione del busto, inclinazione
export function metti(g, { x = 0, y = 0, z = 0, ang = 0, torsione = 0, inclina = 0, specchio = false, altezza = 1 }) {
  const out = {}
  for (const n in g) {
    let [px, py, pz] = g[n]
    if (specchio) px = -px
    if (SOPRA.includes(n)) {
      if (torsione) {
        const c = Math.cos(torsione), s = Math.sin(torsione)
        ;[px, py] = [px * c - py * s, px * s + py * c]
      }
      if (inclina) py += inclina * Math.max(0, pz - 0.95)
    }
    const c = Math.cos(ang), s = Math.sin(ang)
    out[n] = [x + (px * c - py * s) * altezza, y + (px * s + py * c) * altezza, z + pz * altezza]
  }
  if (specchio) {
    for (const k of ['sp', 'go', 'ma', 'an', 'gi', 'pi']) [out[k + 'S'], out[k + 'D']] = [out[k + 'D'], out[k + 'S']]
  }
  // punta dei piedi e coda di capelli
  const f = [-Math.sin(ang), Math.cos(ang)]
  for (const l of ['S', 'D']) {
    const p = out['pi' + l], alto = p[2] - z > 0.2 ? -0.08 : -0.02
    out['pu' + l] = [p[0] + f[0] * 0.15, p[1] + f[1] * 0.15, p[2] + alto]
  }
  out.coda = [out.tes[0] - f[0] * 0.17, out.tes[1] - f[1] * 0.17, out.tes[2] - 0.1]
  out.nuca = [out.tes[0] - f[0] * 0.05, out.tes[1] - f[1] * 0.05, out.tes[2] + 0.03]
  return out
}

const tra = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k)

export const DIVISE = {
  avversaria: { maglia: '#F7F9FC', bordo: '#C4CFDE', corti: '#16233C', ginocchiera: '#16233C', scarpe: '#FFFFFF', pelle: '#D9A47F', capelli: '#2B1B14' },
  arena: { maglia: '#1058A8', bordo: '#FCD400', corti: '#0A2647', ginocchiera: '#FFFFFF', scarpe: '#FCD400', pelle: '#D9A47F', capelli: '#3A2418' },
  libero: { maglia: '#E0322D', bordo: '#FFFFFF', corti: '#16233C', ginocchiera: '#16233C', scarpe: '#FFFFFF', pelle: '#D9A47F', capelli: '#2B1B14' },
}
export const PELLI = [['#E3B08C', '#6A4326'], ['#D39B74', '#2B1B14'], ['#A86F4A', '#1C120D'], ['#EBC1A0', '#A8743C'], ['#7A4B30', '#120C09']]

// Pezzi da disegnare, dal più lontano al più vicino. proietta: punto 3D -> { x, y, s (pixel per metro), d (distanza) }
export function pezzi(g, proietta, c) {
  const q = {}
  for (const n in g) q[n] = proietta(g[n])
  const out = []
  const linea = (a, b, w, colore, dd = 0) => {
    out.push({ t: 'l', a, b, w: w * (a.s + b.s) / 2, c: colore, d: (a.d + b.d) / 2 + dd })
  }
  const tratto = (n1, n2, k) => proietta(tra(g[n1], g[n2], k))
  for (const l of ['S', 'D']) {
    const an = q['an' + l], gi = q['gi' + l], pi = q['pi' + l], pu = q['pu' + l], sp = q['sp' + l], go = q['go' + l], ma = q['ma' + l]
    linea(tratto('an' + l, 'gi' + l, 0.4), gi, 0.14, c.pelle)
    linea(gi, pi, 0.1, c.pelle)
    linea(tratto('gi' + l, 'pi' + l, 0.58), pi, 0.1, '#FFFFFF', -0.005)
    linea(tratto('an' + l, 'gi' + l, 0.88), tratto('gi' + l, 'pi' + l, 0.14), 0.135, c.ginocchiera, -0.01)
    linea(an, tratto('an' + l, 'gi' + l, 0.4), 0.18, c.corti, -0.012)
    linea(pi, pu, 0.095, c.scarpe, -0.01)
    linea(sp, go, 0.085, c.pelle)
    linea(sp, tratto('sp' + l, 'go' + l, 0.5), 0.105, c.maglia, -0.006)
    linea(go, ma, 0.07, c.pelle)
    out.push({ t: 'c', a: ma, r: 0.056 * ma.s, c: c.pelle, d: ma.d - 0.004 })
  }
  linea(q.anS, q.anD, 0.19, c.corti, 0.004)
  const medio = (q.spS.d + q.spD.d + q.anS.d + q.anD.d) / 4
  const vita = [tra(g.anS, g.spS, 0.12), tra(g.anD, g.spD, 0.12)].map(proietta)
  out.push({ t: 'p', punti: [q.spS, q.spD, vita[1], vita[0]], w: 0.13 * q.col.s, c: c.maglia, d: medio })
  linea(tratto('col', 'tes', 0.12), q.tes, 0.085, c.pelle, 0.02)
  out.push({ t: 'c', a: q.nuca, r: 0.12 * q.nuca.s, c: c.capelli, d: q.nuca.d })
  linea(q.nuca, q.coda, 0.07, c.capelli)
  out.push({ t: 'c', a: q.tes, r: 0.102 * q.tes.s, c: c.pelle, d: q.tes.d - 0.03 })
  return out.sort((a, b) => b.d - a.d)
}
