// Letture di gioco: scene viste con gli occhi della giocatrice, in 3D.
// La scena si interrompe (occlusione) e bisogna decidere. Tempi in millisecondi rispetto all'evento chiave (t = 0).
import { POSE, corsa, sequenza, metti, PELLI, liscia } from './figura.js'
import { volo, tempoSopraRete, RETE, RP } from './scena3d.js'

const caso = (a, b) => a + Math.random() * (b - a)
const pesca = (arr) => arr[Math.floor(Math.random() * arr.length)]
const mix = (a, b, k) => a + (b - a) * k
const mix3 = (a, b, k) => [0, 1, 2].map((i) => mix(a[i], b[i], k))
const fra = (t, a, b) => liscia((t - a) / (b - a))

const NOI = Math.PI // sguardo verso di noi (le avversarie)
const tinta = () => { const [pelle, capelli] = pesca(PELLI); return { pelle, capelli } }

// Altezza da terra durante un salto che stacca a "da" e arriva a h metri
function salto(t, da, h) {
  const m = Math.sqrt(2 * h / 9.81) * 1000
  if (t <= da || t >= da + 2 * m) return 0
  const u = (t - da - m) / 1000
  return h - 4.905 * u * u
}
const apice = (h) => Math.sqrt(2 * h / 9.81) * 1000

// Ferma in attesa con un leggero movimento
const ferma = (x, y, ang = NOI, extra = {}) => { const f = caso(0, 6); return { fn: (t) => ({ x, y, ang, posa: POSE.attesa, altezza: 1 - 0.012 * (1 + Math.sin(t / 260 + f)), ...extra }) } }

// Punto medio delle mani con la palla sopra
function traLeMani(g) {
  const p = metti(g.posa, g)
  return [(p.maS[0] + p.maD[0]) / 2, (p.maS[1] + p.maD[1]) / 2, (p.maS[2] + p.maD[2]) / 2 + 0.12]
}
function manoDestra(g) {
  const p = metti(g.posa, g)
  const f = [-Math.sin(g.ang), Math.cos(g.ang)]
  return [p.maD[0] + f[0] * 0.08, p.maD[1] + f[1] * 0.08, p.maD[2] + 0.07]
}

// Sceglie l'opzione evitando tre uguali di fila
function scelta(opz, storia) {
  const u = storia.slice(-2)
  const pool = u.length === 2 && u[0] === u[1] ? opz.filter((o) => o !== u[0]) : opz
  return pesca(pool)
}

// ---------------------------------------------------------------- RICEZIONE
export const CELLE = [
  { id: 4, x: -3, y: -3.1, nome: 'Corta in 4' }, { id: 3, x: 0, y: -3.1, nome: 'Corta in 3' }, { id: 2, x: 3, y: -3.1, nome: 'Corta in 2' },
  { id: 5, x: -3, y: -7.2, nome: 'Lunga in 5' }, { id: 6, x: 0, y: -7.2, nome: 'Lunga in 6' }, { id: 1, x: 3, y: -7.2, nome: 'Lunga in 1' },
]

function battitrice(xs, ys) {
  const t1 = tinta()
  const tappe = [[-900, POSE.battutaA], [-650, POSE.battutaA], [-260, POSE.battutaB], [-90, POSE.battutaB], [0, POSE.battutaC], [120, POSE.battutaC], [420, POSE.attesa]]
  const dir = NOI
  const g = (t) => ({ x: xs, y: ys - 0.35 * fra(t, -500, 60), ang: dir, posa: sequenza(tappe, t), tinta: t1 })
  const contatto = manoDestra(g(0))
  const presa = metti(g(-650).posa, g(-650)).maS
  const lancio = volo([presa[0], presa[1], presa[2] + 0.1], contatto, 0.65, { k: 0.01 })
  return { g, contatto, prima: (t) => (t < -650 ? (() => { const p = metti(g(t).posa, g(t)).maS; return [p[0], p[1], p[2] + 0.1, 0] })() : lancio((t + 650) / 1000)) }
}

function scenaBattuta(arrivo, { onda = 0.16, margine } = {}) {
  const xs = caso(-3.2, 3.2), ys = 9.75
  const b = battitrice(xs, ys)
  const T = tempoSopraRete(b.contatto, arrivo, margine ?? caso(0.18, 0.55), 0.95)
  const f = volo(b.contatto, arrivo, T, { onda: onda * pesca([-1, 1]), fase: caso(0, 6), giro: caso(-0.4, 0.4) })
  // le compagne della battitrice stanno fuori dalla linea di vista
  const libera = (x, y) => Math.abs(x - xs * ((y + 7.4) / (ys + 7.4))) > (y > 4 ? 1.1 : 0.85)
  const altre = [[-2.7, 1.6], [0.1, 1.3], [2.8, 1.7], [-2.6, 6.2], [2.4, 6.6]]
    .map(([x, y]) => { let q = x; for (let i = 0; i < 12 && !libera(q, y); i++) q += (x >= xs * 0.6 ? 0.25 : -0.25); return ferma(q, y) })
    .map((o) => ({ ...o, tinta: tinta() }))
  return {
    T, xs,
    palla: (t) => (t < 0 ? b.prima(t) : f(Math.min(t / 1000, T))),
    scena: (t) => ({ giocatrici: [b.g(t), ...altre.map((o) => ({ ...o.fn(t), tinta: o.tinta }))] }),
    telecamera: (t) => {
      const u = fra(t, 120, T * 850)
      const p = f(Math.min(Math.max(t, 0) / 1000, T * 0.8))
      const verso = mix3([xs, ys, 1.75], [p[0], Math.max(p[1], -1), p[2]], 0.55 * u)
      return { pos: [0, -7.4, 1.62], verso, fov: mix(33, 60, u), centro: 0.56 }
    },
  }
}

const ricezione = {
  id: 'ricezione', zona: 6, posa: 'bagher', fondamentale: 'Ricezione',
  nome: 'Dove cade la battuta',
  domanda: 'Dove cade?',
  comeSi: 'Sei in zona 6. L\u2019avversaria batte e la palla sparisce durante il volo: tocca la zona dove cade.',
  guarda: 'Guarda il colpo e i primi metri di volo: direzione e altezza sopra il nastro.',
  inCampo: 'Posizione di ricezione, telefono a 2-3 m. Quando la palla sparisce vai con i passi nella zona dove cade e fai il gesto del bagher. Poi torna in zona 6.',
  livelli: [900, 780, 670, 580, 500, 430, 370, 315, 265, 220],
  risposta: 'celle',
  opzioni: () => CELLE.map((c) => ({ id: c.id, nome: c.nome })),
  crea(liv, storia) {
    const id = scelta(CELLE.map((c) => c.id), storia)
    const c = CELLE.find((x) => x.id === id)
    const arrivo = [c.x + caso(-0.75, 0.75), c.y + (id > 1 && id < 5 ? caso(-0.7, 0.4) : caso(-1, 0.7)), RP]
    const s = scenaBattuta(arrivo)
    return { ...s, giusta: id, da: -900, a: s.T * 1000, arrivo, suoni: [[0, 'battuta']] }
  },
}

const dentrofuori = {
  id: 'fuori', zona: 6, posa: 'bagher', fondamentale: 'Ricezione',
  nome: 'Dentro o fuori',
  domanda: 'Dentro o fuori?',
  comeSi: 'La battuta va verso la linea di fondo o una linea laterale. La palla sparisce in volo: decidi se è dentro o fuori.',
  guarda: 'Guarda quanto passa alta sopra il nastro e se a metà volo sta ancora salendo.',
  inCampo: 'Posizione di ricezione, telefono a 2-3 m. Palla dentro = passo e bagher. Palla fuori = braccia via e chiama «fuori!».',
  livelli: [1100, 1010, 930, 850, 780, 710, 650, 590, 530, 480],
  scarti: [0.95, 0.85, 0.75, 0.66, 0.58, 0.5, 0.43, 0.37, 0.32, 0.28],
  risposta: 'bottoni',
  opzioni: () => [{ id: 'dentro', nome: 'Dentro' }, { id: 'fuori', nome: 'Fuori' }],
  crea(liv, storia) {
    const id = scelta(['dentro', 'fuori'], storia)
    const s0 = this.scarti[liv - 1] + caso(0, 0.35)
    const scarto = id === 'fuori' ? s0 : -s0
    let arrivo
    if (Math.random() < 0.7) arrivo = [caso(-3, 3), -(9 + scarto), RP]
    else { const l = pesca([-1, 1]); arrivo = [l * (4.5 + scarto), -caso(5.8, 8), RP] }
    const s = scenaBattuta(arrivo, { onda: 0.1 })
    return { ...s, giusta: id, da: -900, a: s.T * 1000, arrivo, dettaglio: `${id} di ${Math.round(s0 * 10) * 10} cm`, suoni: [[0, 'battuta']] }
  },
}

// ---------------------------------------------------------------- MURO
function alzatriceAvversaria(xs, verso) {
  const t1 = tinta()
  const tappe = [[-1000, POSE.attesa], [-420, POSE.palleggio], [-30, POSE.palleggio], [90, POSE.spinta], [260, POSE.spinta], [620, POSE.attesa]]
  // chi alza dietro inarca il busto; chi alza lontano in avanti spinge in avanti
  const piega = { sx: -0.2, centro: 0.02, dx: 0.1 }[verso]
  return (t) => ({ x: xs, y: 0.8, ang: -Math.PI / 2, posa: sequenza(tappe, t), inclina: piega * fra(t, -220, 40), tinta: t1 })
}
function attaccante({ x0, y0, x1, y1 = 1.0, stacco, h = 0.42, ang = NOI, colpisce = true }) {
  const t1 = tinta()
  const m = apice(h)
  const tappe = [[stacco - 60, null], [stacco + m * 0.55, POSE.carico], [stacco + m * 0.95, POSE.carico], [stacco + m * 1.12, colpisce ? POSE.colpo : POSE.carico], [stacco + m * 1.55, POSE.dopo], [stacco + m * 2.1, POSE.attesa]]
  const durata = 750
  return {
    colpo: stacco + m * 1.05,
    fn: (t) => {
      const k = Math.max(0, Math.min(1, (t - (stacco - durata)) / durata))
      const passo = corsa((t / 1000) * 13)
      tappe[0][1] = passo
      const inCorsa = t > stacco - durata && t < stacco - 60
      return {
        x: mix(x0, x1, k), y: mix(y0, y1, k), z: salto(t, stacco, h), ang, tinta: t1,
        posa: inCorsa ? passo : t <= stacco - durata ? POSE.attesa : sequenza(tappe, t),
      }
    },
  }
}

const muro = {
  id: 'muro', zona: 3, posa: 'muro', fondamentale: 'Muro',
  nome: 'Dove va l\u2019alzata',
  domanda: 'Dove vai a muro?',
  comeSi: 'Sei al centro della rete. L\u2019alzatrice avversaria tocca la palla e la scena si ferma: scegli il posto dove vai a muro.',
  guarda: 'Guarda le mani e il busto dell\u2019alzatrice, poi i primi centimetri di volo. Se il busto va indietro alza dietro.',
  inCampo: 'Centrale a rete, telefono a 2 m all\u2019altezza degli occhi. Quando la scena si ferma: spostamento e muro in quel posto, poi torna al centro.',
  livelli: [520, 420, 340, 275, 220, 170, 125, 80, 40, 0],
  risposta: 'bottoni',
  opzioni: () => [{ id: 'sx', nome: 'Posto 4', sotto: 'a sinistra' }, { id: 'centro', nome: 'Posto 3', sotto: 'al centro' }, { id: 'dx', nome: 'Posto 2', sotto: 'a destra' }],
  crea(liv, storia) {
    const id = scelta(['sx', 'centro', 'dx'], storia)
    const xs = caso(-1.5, -0.6)
    const palleggiatrice = alzatriceAvversaria(xs, id)
    const mani = traLeMani(palleggiatrice(0))
    const passaggio = volo([caso(-0.5, 2.5), caso(6, 7.2), 0.9], mani, 1.15, { k: 0.05 })
    const veloce = mix(1.15, 0.92, (liv - 1) / 9)
    const mira = { sx: [-3.5, 0.6, 2.72], centro: [caso(0.2, 0.6), 0.6, 2.66], dx: [3.5, 0.6, 2.75] }[id]
    const T = { sx: 0.88, centro: 0.44, dx: 1.0 }[id] * veloce
    const f = volo(mani, mira, T, { k: 0.05, giro: 1 })
    const banda = attaccante({ x0: 4.2, y0: 3.9, x1: 3.3, stacco: T * 0 + 620 })
    const centrale = attaccante({ x0: 1.6, y0: 3.2, x1: mix(0.2, 0.6, 0.5) + 0.05, stacco: 40 })
    const opposta = attaccante({ x0: -4.2, y0: 3.8, x1: -3.3, stacco: 540 })
    const dietro = [ferma(2.2, 6.6), ferma(-1.8, 6.8)].map((o) => ({ ...o, tinta: tinta() }))
    return {
      giusta: id, da: -1000, a: T * 1000 + 60, suoni: [[0, 'tocco']],
      palla: (t) => (t < 0 ? passaggio((t + 1150) / 1000) : f(Math.min(t / 1000, T))),
      scena: (t) => ({ giocatrici: [palleggiatrice(t), banda.fn(t), centrale.fn(t), opposta.fn(t), ...dietro.map((o) => ({ ...o.fn(t), tinta: o.tinta }))] }),
      telecamera: (t) => {
        const k = fra(t, -160, 380)
        return { pos: [0, -4.4, 1.95], verso: [mix(xs * 0.75, 0, k), 1.2, mix(2.0, 2.1, k)], fov: mix(52, 78, k), centro: 0.6, vmin: 40 }
      },
    }
  },
}

// ---------------------------------------------------------------- DIFESA
const difesa = {
  id: 'difesa', zona: 5, posa: 'bassa', fondamentale: 'Difesa',
  nome: 'Che attacco arriva',
  domanda: 'Che attacco è?',
  comeSi: 'Difendi in zona 6 e davanti non c\u2019è il muro. La scena si ferma vicino al colpo: scegli diagonale, parallela o pallonetto.',
  guarda: 'Guarda busto e braccio dell\u2019attaccante. Busto girato verso il centro del campo: diagonale. Busto dritto verso la linea: parallela. Braccio già disteso e lento: pallonetto.',
  inCampo: 'Posizione di difesa, telefono a 2-3 m. Quando la scena si ferma: diagonale o parallela = spostamento laterale e difesa bassa; pallonetto = scatto in avanti.',
  livelli: [330, 250, 180, 125, 80, 40, 0, -40, -80, -120],
  risposta: 'bottoni',
  // i tasti stanno dalla parte dove va la palla
  opzioni: (p) => {
    const d = { id: 'diagonale', nome: 'Diagonale' }, l = { id: 'parallela', nome: 'Parallela' }, c = { id: 'pallonetto', nome: 'Pallonetto' }
    return !p || p.lato === 'dx' ? [d, c, l] : [l, c, d]
  },
  crea(liv, storia) {
    const id = scelta(['diagonale', 'parallela', 'pallonetto'], storia)
    const lato = pesca(['dx', 'sx'])
    const s = lato === 'dx' ? 1 : -1
    const xa = s * caso(3.0, 3.4)
    const h = 0.44, m = apice(h), stacco = -m * 1.05
    const t1 = tinta()
    // direzione del corpo: all'inizio è neutra, poi si gira verso il colpo
    const verso = { diagonale: [s * -3.2 - xa, -6.6], parallela: [s * 3.4 - xa, -8.2], pallonetto: [s * -1 - xa, -6] }[id]
    const angolo = (v) => Math.atan2(-v[0], v[1])
    const neutro = angolo([s * -0.9 - xa, -6.6]), finale = angolo(verso)
    const giraA = (t) => { let d = finale - neutro; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return neutro + d * fra(t, -420, -40) }
    const pal = id === 'pallonetto'
    const tappe = pal
      ? [[stacco, corsa(1.2)], [stacco + m * 0.5, POSE.carico], [-170, POSE.carico], [-95, POSE.tocco], [70, POSE.tocco], [260, POSE.dopo], [420, POSE.attesa]]
      : [[stacco, corsa(1.2)], [stacco + m * 0.5, POSE.carico], [-75, POSE.carico], [0, POSE.colpo], [110, POSE.dopo], [260, POSE.dopo], [420, POSE.attesa]]
    const colpitrice = (t) => {
      const k = Math.max(0, Math.min(1, (t - (stacco - 720)) / 720))
      return {
        x: mix(xa + s * 0.7, xa, k), y: mix(4.1, 1.05, k), z: salto(t, stacco, h), ang: giraA(t), tinta: t1,
        posa: t < stacco - 720 ? POSE.attesa : t < stacco ? corsa((t / 1000) * 13) : sequenza(tappe, t),
      }
    }
    const contatto = manoDestra(colpitrice(0))
    const xs = -0.9
    const alz = alzatriceAvversaria(xs, lato === 'dx' ? 'dx' : 'sx')
    const TA = 1.02
    const alzata = volo(traLeMani(alz(0)), contatto, TA, { k: 0.05, giro: 1 })
    const arrivo = {
      diagonale: [s * caso(-3.8, -2.4), caso(-7.2, -5.2), RP], parallela: [s * caso(3.2, 4.1), caso(-8.2, -6.4), RP], pallonetto: [s * caso(0.4, 2.4), caso(-3.2, -2.2), RP],
    }[id]
    const dist = Math.hypot(arrivo[0] - contatto[0], arrivo[1] - contatto[1])
    const T = pal ? tempoSopraRete(contatto, arrivo, 0.45, 0.8, { k: 0.1 }) : dist / 17.5
    const f = volo(contatto, arrivo, T, { k: 0.12, giro: 9 })
    const altre = [ferma(s * -1.9, 2.4), ferma(-s * 3.6, 3.0), ferma(-s * 1.6, 6.4), ferma(s * 1.2, 5.6)].map((o) => ({ ...o, tinta: tinta() }))
    return {
      giusta: id, lato, da: -1250, a: T * 1000, arrivo, suoni: [[-TA * 1000, 'tocco'], [0, pal ? 'tocco' : 'schiacciata']],
      palla: (t) => (t < -TA * 1000 ? null : t < 0 ? alzata(t / 1000 + TA) : f(Math.min(t / 1000, T))),
      scena: (t) => ({ giocatrici: [colpitrice(t), alz(t + TA * 1000), ...altre.map((o) => ({ ...o.fn(t), tinta: o.tinta }))] }),
      telecamera: (t) => {
        const k = fra(t, -1150, -520), v = fra(t, 30, 380)
        return { pos: [0, -6.6, 1.4], verso: [mix(xs * 0.4, xa * 0.94, k) * (1 - 0.25 * v), 1, mix(1.95, 2.1, k) - 0.35 * v], fov: mix(56, 37, k) + 20 * v, centro: 0.58 }
      },
    }
  },
}

// ---------------------------------------------------------------- ATTACCO
const attacco = {
  id: 'attacco', zona: 4, posa: 'carico', fondamentale: 'Attacco',
  nome: 'Dove si apre il muro',
  domanda: 'Dove attacchi?',
  comeSi: 'Fai la rincorsa da zona 4 o da zona 2. Il muro avversario salta e la scena si ferma: attacca dove c\u2019è spazio. Se il muro è a tre, pallonetto.',
  guarda: 'Guarda le mani del muro sopra il nastro: lo spazio può essere verso l\u2019antenna, in mezzo alle due giocatrici o verso il centro del campo.',
  inCampo: 'Rincorsa corta verso il telefono (a 3 m). Quando la scena si ferma fai il colpo a vuoto nella direzione libera. Senza salto se è una giornata di scarico.',
  livelli: [560, 480, 410, 350, 300, 250, 205, 165, 130, 100],
  risposta: 'bottoni',
  opzioni: (p) => {
    const l = { id: 'parallela', nome: 'Parallela' }, m = { id: 'mezzo', nome: 'In mezzo' }, d = { id: 'diagonale', nome: 'Diagonale' }, t = { id: 'pallonetto', nome: 'Pallonetto', largo: true }
    return !p || p.lato === 'sx' ? [l, m, d, t] : [d, m, l, t]
  },
  crea(liv, storia) {
    const id = scelta(['parallela', 'mezzo', 'diagonale', 'pallonetto'], storia)
    const lato = pesca(['sx', 'dx'])
    const s = lato === 'sx' ? -1 : 1
    const stretto = (liv - 1) / 9 // più si sale, più lo spazio è piccolo
    const xa = 3.3
    // posizioni del muro (distanza dal centro del campo, poi specchiate)
    const fine = {
      parallela: [xa - 0.12 + 0.12 * stretto, xa - 0.78 + 0.1 * stretto],
      mezzo: [xa + 0.62 - 0.1 * stretto, xa - 0.62 + 0.14 * stretto],
      diagonale: [xa + 0.72 - 0.06 * stretto, xa + 0.1 - 0.06 * stretto],
      pallonetto: [xa + 0.62, xa - 0.02, xa - 0.64],
    }[id]
    const inizio = id === 'pallonetto' ? [2.6, 1.1, 0.1] : [2.6, 1.0]
    const mura = fine.map((x, i) => {
      const t1 = tinta(); const da = -30 + i * 25; const hh = 0.42
      const tappe = [[-900, POSE.murobasso], [da, POSE.murobasso], [da + 130, POSE.muro], [da + 520, POSE.muro], [da + 640, POSE.murobasso]]
      return (t) => {
        const k = fra(t, -620, -60)
        const muove = t > -640 && t < -70
        return { x: s * mix(inizio[i], x, k), y: 0.36, z: salto(t, da, hh), ang: NOI, tinta: t1, posa: sequenza(tappe, t), torsione: muove ? 0.12 * s : 0 }
      }
    })
    const contatto = [s * xa, -0.5, 2.72]
    const alzata = volo([0.8, -0.8, 2.05], contatto, 1.05, { k: 0.05, giro: 1 })
    const dietro = [ferma(-s * 1.6, 6.8), ferma(s * 1.4, 7.4), ferma(s * 3.4, 5.2)].map((o) => ({ ...o, tinta: tinta() }))
    const mira = { parallela: [s * 4.05, 7.6, RP], mezzo: [s * 2.0, 8.2, RP], diagonale: [-s * 2.6, 6.4, RP], pallonetto: [s * 1.6, 2.6, RP] }[id]
    const T = id === 'pallonetto' ? 0.95 : 0.55
    const colpo = volo(contatto, mira, T, { k: 0.1, giro: 8 })
    return {
      giusta: id, lato, da: -1000, a: 900, sciaDa: 250, suoni: [[-800, 'tocco'], [250, 'schiacciata']],
      palla: (t) => (t < -800 ? null : t < 250 ? alzata((t + 800) / 1000) : colpo((t - 250) / 1000)),
      scena: (t) => ({ giocatrici: [...mura.map((f) => f(t)), ...dietro.map((o) => ({ ...o.fn(t), tinta: o.tinta }))] }),
      telecamera: (t) => {
        const k = fra(t, -950, -60)
        const passi = t > -950 && t < -60 ? Math.abs(Math.sin(t / 95)) * 0.05 : 0
        return {
          pos: [s * mix(4.4, 3.2, k), mix(-4.2, -1.75, k), 1.62 + passi + salto(t, -60, 0.42)],
          verso: [s * mix(2.4, 3.1, k), 0.9, mix(2.0, 2.34, k)], fov: 68, centro: 0.62,
        }
      },
    }
  },
}

// ---------------------------------------------------------------- ALZATA
const POSTI = { 4: -3.2, 3: 0, 2: 3.2 }
const alzata = {
  id: 'alzata', zona: 2, posa: 'palleggio', fondamentale: 'Alzata',
  nome: 'Dove il muro è scoperto',
  domanda: 'A chi alzi?',
  comeSi: 'Sei l\u2019alzatrice. Mentre arriva la palla le tre avversarie a muro si spostano: alza nel posto dove non c\u2019è nessuna.',
  guarda: 'Tieni la palla nella parte alta della vista e controlla la centrale avversaria: da che parte fa il primo passo.',
  inCampo: 'Palla in mano o palleggio contro il muro, telefono di lato a 2 m. Quando la scena si ferma alza verso quel posto (o chiama ad alta voce il numero).',
  livelli: [950, 790, 650, 540, 440, 360, 300, 250, 205, 165],
  risposta: 'bottoni',
  opzioni: () => [{ id: 4, nome: 'Posto 4', sotto: 'palla davanti' }, { id: 3, nome: 'Posto 3', sotto: 'primo tempo' }, { id: 2, nome: 'Posto 2', sotto: 'palla dietro' }],
  crea(liv, storia) {
    const id = scelta([4, 3, 2], storia)
    const altri = [4, 3, 2].filter((z) => z !== id)
    const doppio = pesca(altri), singolo = altri.find((z) => z !== doppio)
    const x = [POSTI[doppio] - 0.36, POSTI[doppio] + 0.36, POSTI[singolo]].sort((a, b) => a - b)
    const base = [-1.7, 0, 1.7]
    const mura = x.map((xf, i) => {
      const t1 = tinta(); const da = caso(0, 50)
      return (t) => {
        const k = fra(t, da, da + 560)
        return { x: mix(base[i], xf, k), y: 0.38, ang: NOI, tinta: t1, posa: sequenza([[0, POSE.murobasso], [560, POSE.murobasso], [760, POSE.muro]], t), z: salto(t, 640, 0.34), inclina: 0.03 * Math.sin(t / 60) * (k > 0 && k < 1 ? 1 : 0) }
      }
    })
    const mia = (t) => ({ x: 1.05, y: -1.0, ang: Math.PI / 2, divisa: 'arena', posa: sequenza([[-500, POSE.attesa], [300, POSE.palleggio], [900, POSE.palleggio], [1010, POSE.spinta], [1300, POSE.spinta]], t) })
    const mani = traLeMani(mia(900))
    const passaggio = volo([caso(-2.5, 1.5), -7.6, 0.9], mani, 1.5, { k: 0.05 })
    const dest = volo(mani, [POSTI[id] * 1.06, -0.6, 2.75], id === 3 ? 0.42 : 0.9, { k: 0.05, giro: 1 })
    const dietro = [ferma(-2.2, 6.2), ferma(0.6, 7), ferma(2.8, 6.2)].map((o) => ({ ...o, tinta: tinta() }))
    return {
      giusta: id, da: -700, a: id === 3 ? 1330 : 1800, sciaDa: 900, suoni: [[900, 'tocco']],
      palla: (t) => (t < -600 ? null : t < 900 ? passaggio((t + 600) / 1000) : dest(Math.min((t - 900) / 1000, id === 3 ? 0.42 : 0.9))),
      scena: (t) => ({ giocatrici: [...mura.map((f) => f(t)), mia(t), ...dietro.map((o) => ({ ...o.fn(t), tinta: o.tinta }))] }),
      telecamera: () => ({ pos: [0, -5.6, 2.45], verso: [0, 0.6, 1.95], fov: 74, centro: 0.52, vmin: 40 }),
    }
  },
}

// ---------------------------------------------------------------- BATTUTA
// Distanza dalla ricevitrice più vicina e punto più scoperto del campo
export function piuScoperto(gio) {
  let best = { d: -1 }
  const griglia = []
  for (let x = -3.75; x <= 3.76; x += 0.25) for (let y = 2.25; y <= 8.26; y += 0.25) {
    const d = Math.min(...gio.map((g) => Math.hypot(g[0] - x, g[1] - y)))
    griglia.push([x, y, d])
    if (d > best.d) best = { x, y, d }
  }
  return { ...best, griglia }
}
const battuta = {
  id: 'battuta', zona: 1, posa: 'battutaB', fondamentale: 'Battuta',
  nome: 'Il buco in ricezione',
  domanda: 'Dove batti?',
  comeSi: 'Vedi per un attimo la ricezione avversaria, poi le giocatrici spariscono. Tocca sul campo il punto più lontano da tutte.',
  guarda: 'Guarda lo spazio vuoto tra le giocatrici, senza contarle una per una.',
  inCampo: 'Dietro la linea di fondo con la palla in mano, telefono di lato. Quando le giocatrici spariscono batti in quella zona del campo.',
  livelli: [1300, 1050, 850, 690, 560, 450, 360, 290, 230, 180],
  risposta: 'tocca',
  opzioni: () => [],
  crea(liv, storia) {
    let gio, m
    for (let i = 0; i < 400; i++) {
      gio = [[-3, 6.1], [-1, 7], [1.1, 7], [3, 6.1]].map(([x, y]) => [Math.max(-4, Math.min(4, x + caso(-1.7, 1.7))), Math.max(3.6, Math.min(8.4, y + caso(-2.2, 1.4)))])
      if (gio.some((a, j) => gio.some((b, k) => k > j && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.35))) continue
      m = piuScoperto([...gio, [1.2, 1.0], [-1.6, 1.2]])
      const vicini = m.griglia.filter((g) => g[2] >= m.d * 0.88)
      if (m.d >= 3.0 && vicini.every((g) => Math.hypot(g[0] - m.x, g[1] - m.y) < 1.7)) break
    }
    const pers = gio.map(([x, y], i) => ({ ...ferma(x, y, NOI, { posa: POSE.bagher }), divisa: i === 1 ? 'libero' : 'avversaria', tinta: tinta() }))
    const altre = [ferma(1.2, 1.0), ferma(-1.6, 1.2)].map((o) => ({ ...o, tinta: tinta() }))
    const zona = m.y < 4.6 ? 'corta' : m.x < -1.5 ? 'fondo a sinistra' : m.x > 1.5 ? 'fondo a destra' : 'fondo al centro'
    return {
      giusta: zona, gio: [...gio, [1.2, 1.0], [-1.6, 1.2]], meglio: m, da: -500, a: 1300, suoni: [],
      palla: () => null,
      scena: (t) => ({ giocatrici: [...pers, ...altre].map((o) => ({ ...o.fn(t), divisa: o.divisa, tinta: o.tinta })) }),
      telecamera: () => ({ pos: [0, -10.5, 9.5], verso: [0, 4.4, 0], fov: 35, centro: 0.56, vmin: 25 }),
    }
  },
}

export const LETTURE = [battuta, ricezione, dentrofuori, alzata, attacco, muro, difesa]
export const LET = Object.fromEntries(LETTURE.map((l) => [l.id, l]))

// ---------- Livelli e punti ----------
export const LIVELLI_INIZIO = [{ id: 2, nome: 'Facile' }, { id: 4, nome: 'Medio' }, { id: 7, nome: 'Difficile' }]

export function punteggio(esito, livello, rt, qualita = 1) {
  if (esito !== 'ok') return esito === 'mancata' ? -5 : -8
  const veloce = Math.max(0, Math.min(1, (1500 - Math.max(0, rt)) / 1300))
  return Math.round((10 + livello * 2) * qualita + 15 * veloce * veloce)
}
// Due giuste di fila: si sale. Un errore: si scende.
export function nuovoLivello(liv, prove) {
  const u = prove[prove.length - 1]
  if (u.esito !== 'ok') return Math.max(1, liv - 1)
  const p = prove[prove.length - 2]
  if (p && p.esito === 'ok' && p.livello === liv) return Math.min(10, liv + 1)
  return liv
}

// I sei fondamentali, ognuno nella sua zona del campo
export const FONDAMENTALI = [
  { id: 'attacco', zona: 4, nome: 'Attacco', posa: 'carico', letture: ['attacco'], sotto: 'Dove si apre il muro' },
  { id: 'muro', zona: 3, nome: 'Muro', posa: 'muro', letture: ['muro'], sotto: 'Dove va l\u2019alzata' },
  { id: 'alzata', zona: 2, nome: 'Alzata', posa: 'palleggio', letture: ['alzata'], sotto: 'Dove il muro è scoperto' },
  { id: 'difesa', zona: 5, nome: 'Difesa', posa: 'bassa', letture: ['difesa'], sotto: 'Che attacco arriva' },
  { id: 'ricezione', zona: 6, nome: 'Ricezione', posa: 'bagher', letture: ['ricezione', 'fuori'], sotto: 'Dove cade la battuta' },
  { id: 'battuta', zona: 1, nome: 'Battuta', posa: 'battutaB', letture: ['battuta'], sotto: 'Il buco in ricezione' },
]
export const FON = Object.fromEntries(FONDAMENTALI.map((f) => [f.id, f]))

export const visibile = (l, liv) => l.livelli[Math.max(1, Math.min(10, liv)) - 1]

// Quando si ferma la scena, detto in modo semplice (frase completa, senza maiuscola)
export function descriviTempo(l, ms) {
  if (l.id === 'ricezione' || l.id === 'fuori') return `si vedono i primi ${ms} ms di volo`
  if (l.id === 'battuta') return `la ricezione si vede per ${ms} ms`
  const [prima, dopo] = {
    muro: ['al tocco dell\u2019alzatrice', 'il tocco dell\u2019alzatrice'], difesa: ['al colpo', 'il colpo'],
    attacco: ['al salto del muro', 'il salto del muro'], alzata: ['al primo passo del muro', 'il primo passo del muro'],
  }[l.id]
  return ms === 0 ? `la scena si ferma ${prima}` : `la scena si ferma ${Math.abs(ms)} ms ${ms > 0 ? 'dopo' : 'prima del'.replace('del', '')}${ms > 0 ? ' ' + dopo : 'del' + dopo.replace(/^il/, '')}`
}
const maiuscola = (t) => t.charAt(0).toUpperCase() + t.slice(1)
export const descriviTempoM = (l, ms) => maiuscola(descriviTempo(l, ms))

const media = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null)

export function riepilogoLettura(l, prove) {
  const n = prove.length
  const ok = prove.filter((p) => p.esito === 'ok')
  const terzo = Math.max(1, Math.floor(n / 3))
  const livA = media(prove.slice(0, terzo).map((p) => p.livello * 10)) / 10
  const livB = media(prove.slice(-terzo).map((p) => p.livello * 10)) / 10
  const livelloFinale = Math.max(1, Math.round(livB))
  const out = {
    n, precisione: n ? Math.round((ok.length / n) * 100) : 0, rt: media(ok.map((p) => p.rt)),
    livello: livelloFinale, migliore: ok.length ? Math.max(...ok.map((p) => p.livello)) : 0,
    tempo: visibile(l, livelloFinale), livA, livB,
  }
  // situazioni: quante giuste e quanto tempo per ognuna
  const chiavi = [...new Set(prove.map((p) => p.giusta))]
  const ordine = l.opzioni().map((o) => o.id)
  chiavi.sort((a, b) => ordine.indexOf(a) - ordine.indexOf(b))
  out.situazioni = chiavi.map((k) => {
    const t = prove.filter((p) => p.giusta === k), g = t.filter((p) => p.esito === 'ok')
    return { id: k, nome: nomeOpzione(l, k), n: t.length, ok: g.length, rt: media(g.map((p) => p.rt)) }
  })
  // errore più ripetuto: cosa è stato scelto al posto di cosa
  const scambi = {}
  prove.filter((p) => p.esito === 'sbagliato' && p.scelta != null).forEach((p) => { const k = `${p.giusta}|${p.scelta}`; scambi[k] = (scambi[k] || 0) + 1 })
  const top = Object.entries(scambi).sort((a, b) => b[1] - a[1])[0]
  if (top && top[1] >= 2 && l.risposta !== 'tocca') {
    const [g, s] = top[0].split('|')
    out.scambio = { giusta: nomeOpzione(l, g), scelta: nomeOpzione(l, s), volte: top[1] }
  }
  if (l.risposta === 'tocca') {
    const d = prove.filter((p) => p.distanza != null)
    out.distanza = d.length ? Math.round((d.reduce((a, p) => a + p.distanza, 0) / d.length) * 10) / 10 : null
    out.massimo = d.length ? Math.round((d.reduce((a, p) => a + p.massimo, 0) / d.length) * 10) / 10 : null
  }
  // dopo un errore
  let e = 0, r = 0
  for (let i = 1; i < n; i++) if (prove[i - 1].esito !== 'ok') { e++; if (prove[i].esito === 'ok') r++ }
  if (e >= 2) out.dopoErrore = { tot: e, giuste: r }
  return out
}

export function nomeOpzione(l, id) {
  const o = l.opzioni().find((x) => String(x.id) === String(id))
  return o ? o.nome : String(id).charAt(0).toUpperCase() + String(id).slice(1)
}
