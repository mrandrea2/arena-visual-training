// Azione di gioco per ruolo: scambi che cambiano ogni volta, con le azioni che il ruolo fa davvero e i salti contati.
// Durata degli scambi e pause tarate sulle partite femminili (scambio medio circa 7 s, pausa 19-29 s).
const pesca = (arr) => arr[Math.floor(Math.random() * arr.length)]
const forse = (p) => Math.random() < p

export const TIPI_AZIONE = {
  muro: { nome: 'Muro', colore: '#1058A8', testo: '#FFFFFF' },
  attacco: { nome: 'Attacco', colore: '#D7301F', testo: '#FFFFFF' },
  difesa: { nome: 'Difesa e ricezione', colore: '#FCD400', testo: '#0A2647' },
  alzata: { nome: 'Alzata', colore: '#F4F8FF', testo: '#0A2647' },
  copertura: { nome: 'Copertura', colore: '#17803F', testo: '#FFFFFF' },
  battuta: { nome: 'Battuta', colore: '#6B3FA0', testo: '#FFFFFF' },
  passi: { nome: 'Spostamento', colore: '#0A2647', testo: '#FFFFFF' },
}

const muro = (z) => ({ nome: 'Muro', dove: `in ${z}`, zona: z, tipo: 'muro', posa: 'muro', salto: true, s: 1.5 })
const attacca = (z, nome = 'Attacco', dove = `da ${z}`) => ({ nome, dove, zona: z, tipo: 'attacco', posa: 'carico', salto: true, s: 1.6 })
const primo = () => ({ nome: 'Primo tempo', dove: 'in 3', zona: 3, tipo: 'attacco', posa: 'carico', salto: true, s: 1.4 })
const fast = () => ({ nome: 'Fast', dove: 'verso 2', zona: 2, tipo: 'attacco', posa: 'carico', salto: true, s: 1.7 })
const stacca = (z) => ({ nome: 'Stacca', dove: 'dietro i 3 metri', zona: z, tipo: 'passi', posa: 'attesa', s: 1.1 })
const difendi = (z) => ({ nome: 'Difesa', dove: `in ${z}`, zona: z, tipo: 'difesa', posa: 'bassa', s: 1.5 })
const pallonetto = (z) => ({ nome: 'Pallonetto', dove: 'corri avanti', zona: z, tipo: 'difesa', posa: 'bassa', s: 1.6 })
const ricevi = (z) => ({ nome: 'Ricevi', dove: pesca(['a destra', 'a sinistra', 'corta', 'lunga']), zona: z, tipo: 'difesa', posa: 'bagher', s: 1.6 })
const copri = (z) => ({ nome: 'Copri', dove: `chi attacca in ${z}`, zona: z, tipo: 'copertura', posa: 'bassa', s: 1.3 })
const alza = (z) => ({ nome: 'Alza', dove: z === 6 ? 'pipe' : z === 1 ? 'dietro, da 1' : `in ${z}`, zona: z, tipo: 'alzata', posa: 'palleggio', s: 1.4 })
const entra = () => ({ nome: 'Entra', dove: 'a rete, tra 2 e 3', zona: 2, tipo: 'passi', posa: 'attesa', s: 1.3 })
const batti = () => ({ nome: 'Batti', dove: 'e vieni in campo', zona: 1, tipo: 'battuta', posa: 'battutaB', s: 2.4 })
const pronta = (z) => ({ nome: 'Pronta', dove: `a rete in ${z}`, zona: z, tipo: 'passi', posa: 'attesa', s: 1.2 })
const bassa = (z) => ({ nome: 'Pronta', dove: `in ${z}`, zona: z, tipo: 'passi', posa: 'attesa', s: 1.2 })
const alzaBagher = () => ({ nome: 'Alza', dove: 'in bagher', zona: 3, tipo: 'alzata', posa: 'bagher', s: 1.5 })

export const RUOLI = [
  {
    id: 'palleggiatrice', nome: 'Palleggiatrice', posa: 'palleggio', linee: true, desc: 'Entrata a rete, alzate, muro in 2, difesa in 1',
    inizio: (l) => (l === 'prima' ? pronta(2) : forse(0.35) ? batti() : bassa(1)),
    noi: (l, primo_) => { const z = pesca(l === 'prima' ? [4, 3, 6, 4] : [4, 3, 2, 6]); return [...(primo_ && l === 'seconda' ? [entra()] : []), alza(z), copri(z)] },
    loro: (l) => (l === 'prima' ? [muro(2)] : [forse(0.2) ? pallonetto(2) : difendi(1)]),
  },
  {
    id: 'centrale', nome: 'Centrale', posa: 'muro', linee: false, desc: 'Muro in 4, 3 e 2, stacco, primo tempo e fast',
    inizio: () => pronta(3),
    noi: () => [stacca(3), forse(0.7) ? primo() : fast()],
    loro: () => (forse(0.2) ? [muro(3), muro(pesca([4, 2]))] : [muro(pesca([4, 3, 2]))]),
  },
  {
    id: 'schiacciatrice', nome: 'Schiacciatrice', posa: 'carico', linee: true, desc: 'Ricezione, attacco da 4, muro in 4, pipe',
    inizio: (l) => (l === 'prima' ? pronta(4) : forse(0.35) ? batti() : bassa(6)),
    noi: (l, primo_) => {
      const ultima = forse(0.35) ? copri(pesca([2, 3])) : l === 'prima' ? attacca(4) : attacca(6, 'Pipe', 'da zona 6')
      return primo_ ? [ricevi(l === 'prima' ? 5 : 6), ultima] : [...(l === 'prima' ? [stacca(4)] : []), ultima]
    },
    loro: (l) => (l === 'prima' ? [muro(4)] : [forse(0.25) ? pallonetto(3) : difendi(pesca([6, 5]))]),
  },
  {
    id: 'opposto', nome: 'Opposto', posa: 'tocco', linee: true, desc: 'Attacco da 2 e da 1, muro in 2, difesa in 1',
    inizio: (l) => (l === 'prima' ? pronta(2) : forse(0.35) ? batti() : bassa(1)),
    noi: (l) => { const u = forse(0.3) ? copri(pesca([4, 3])) : l === 'prima' ? attacca(2) : attacca(1, 'Attacco', 'da seconda linea'); return l === 'prima' ? [stacca(2), u] : [u] },
    loro: (l) => (l === 'prima' ? [muro(2)] : [forse(0.25) ? pallonetto(2) : difendi(1)]),
  },
  {
    id: 'libero', nome: 'Libero', posa: 'bagher', linee: false, soloSeconda: true, desc: 'Ricezione, difesa e copertura, senza salti',
    inizio: () => bassa(pesca([5, 6])),
    noi: (l, primo_) => { const z = pesca([4, 3, 2]); return primo_ ? [ricevi(pesca([5, 6])), copri(z)] : forse(0.2) ? [alzaBagher()] : [copri(z)] },
    loro: () => [forse(0.28) ? pallonetto(pesca([4, 3])) : difendi(pesca([5, 5, 6]))],
  },
]
export const RUO = Object.fromEntries(RUOLI.map((r) => [r.id, r]))

export const AZIONE_BASE = { linea: 'mista', scambi: 6, serie: 2, pausa: 20, recupero: 90, ritmo: 'gara', salti: 24, suono: 'beep' }

// Numero di fasi (noi / loro) di uno scambio: quasi sempre pochi, ogni tanto uno scambio lungo
function fasi() {
  const x = Math.random()
  return x < 0.26 ? 2 : x < 0.6 ? 3 : x < 0.82 ? 4 : x < 0.94 ? 5 : 7
}

function scambio(ruolo, linea, passo) {
  const riceviamo = Math.random() < 0.55
  const az = riceviamo ? [] : [ruolo.inizio(linea)]
  let nostra = riceviamo
  const n = fasi()
  for (let i = 0; i < n; i++) {
    az.push(...(nostra ? ruolo.noi(linea, i === 0) : ruolo.loro(linea)))
    nostra = !nostra
  }
  const lista = az.map((a) => ({ ...a, s: Math.round(a.s * passo * (0.9 + Math.random() * 0.25) * 10) / 10 }))
  return { linea, riceviamo, azioni: lista, durata: lista.reduce((t, a) => t + a.s, 0) }
}

// Prepara tutta la seduta. I salti oltre il massimo diventano azioni a terra, sparse in modo regolare.
export function creaSeduta(ruolo, imp) {
  const passo = imp.ritmo === 'lento' ? 1.4 : 1
  const linee = ruolo.soloSeconda ? ['seconda'] : !ruolo.linee ? ['prima'] : imp.linea === 'mista' ? ['prima', 'seconda'] : [imp.linea]
  const serie = Array.from({ length: imp.serie }, (_, s) => Array.from({ length: imp.scambi }, (_, i) => scambio(ruolo, linee[(s + i) % linee.length], passo)))
  const conSalto = serie.flat().flatMap((x) => x.azioni).filter((a) => a.salto)
  const max = Math.min(imp.salti, conSalto.length)
  conSalto.forEach((a, i) => { a.salta = max > 0 && Math.floor(((i + 1) * max) / conSalto.length) > Math.floor((i * max) / conSalto.length) })
  return { serie, salti: conSalto.filter((a) => a.salta).length, gesti: conSalto.length }
}

// Stima media della durata totale (secondi)
export function stimaSeduta(ruolo, imp) {
  let t = 0
  const giri = 12
  for (let i = 0; i < giri; i++) t += creaSeduta(ruolo, imp).serie.flat().reduce((a, x) => a + x.durata, 0)
  return 5 + t / giri + imp.serie * (imp.scambi - 1) * imp.pausa + (imp.serie - 1) * imp.recupero
}
