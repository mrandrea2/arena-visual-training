// Dati dell'app. Niente viene salvato: tutto vive solo in memoria finché l'app è aperta.

export const COLORI = [
  { id: 'rosso', nome: 'Rosso', hex: '#E53935', testo: '#FFFFFF' },
  { id: 'blu', nome: 'Blu', hex: '#1E5BC6', testo: '#FFFFFF' },
  { id: 'giallo', nome: 'Giallo', hex: '#FFD200', testo: '#0B1E3F' },
  { id: 'verde', nome: 'Verde', hex: '#22A447', testo: '#FFFFFF' },
  { id: 'arancio', nome: 'Arancione', hex: '#FF8A00', testo: '#0B1E3F' },
  { id: 'viola', nome: 'Viola', hex: '#8E44AD', testo: '#FFFFFF' },
]
export const COL = Object.fromEntries(COLORI.map((c) => [c.id, c]))

export const DIR = {
  su: { nome: 'Avanti', ang: 0 },
  giu: { nome: 'Indietro', ang: 180 },
  sx: { nome: 'Sinistra', ang: -90 },
  dx: { nome: 'Destra', ang: 90 },
  'su-sx': { nome: 'Avanti sinistra', ang: -45 },
  'su-dx': { nome: 'Avanti destra', ang: 45 },
  'giu-sx': { nome: 'Indietro sinistra', ang: -135 },
  'giu-dx': { nome: 'Indietro destra', ang: 135 },
}

export const GRUPPI_FRECCE = [
  { id: 'croce', nome: '4 dritte', dirs: ['su', 'giu', 'sx', 'dx'] },
  { id: 'diagonali', nome: '4 diagonali', dirs: ['su-sx', 'su-dx', 'giu-sx', 'giu-dx'] },
  { id: 'tutte', nome: 'Tutte e 8', dirs: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'] },
]

export const SEGNALI = [
  { id: 'visivo', nome: 'Visivo' },
  { id: 'sonoro', nome: 'Sonoro' },
  { id: 'entrambi', nome: 'Entrambi' },
]

// Impostazioni di base (usate da "Crea il tuo")
export const BASE = {
  tipo: 'base', // base | gonogo | inverso | memoria
  stimoli: ['frecce', 'colori'],
  frecce: 'diagonali',
  numMax: 4,
  colori: ['rosso', 'blu', 'giallo', 'verde'],
  segnale: 'visivo',
  comparsa: 0.8, // secondi in cui lo stimolo resta visibile
  perSerie: 6, // stimoli in ogni serie
  durata: 25, // durata della serie in secondi
  pausa: 30,
  serie: 3,
  memLung: 3,
  nogoPerc: 25,
  inversoPerc: 50,
}

export const PRONTI = [
  {
    id: 'quadrato',
    nome: 'Quadrato · 6 spostamenti',
    desc: '4 coni colorati agli angoli. Freccia = vai verso quell\u2019angolo, colore = vai al cono di quel colore.',
    imp: { stimoli: ['frecce', 'colori'], frecce: 'diagonali', colori: ['rosso', 'blu', 'giallo', 'verde'], comparsa: 0.8, perSerie: 6, durata: 25, pausa: 30, serie: 3 },
  },
  {
    id: 'colori',
    nome: 'Reazione ai colori',
    desc: 'Un colore per ogni gesto o zona, deciso da te prima di partire.',
    imp: { stimoli: ['colori'], colori: ['rosso', 'blu', 'giallo'], comparsa: 0.8, perSerie: 8, durata: 30, pausa: 30, serie: 3 },
  },
  {
    id: 'numeri',
    nome: 'Numeri a voce',
    desc: 'Il telefono chiama il numero del cono: si ascolta senza guardare.',
    imp: { stimoli: ['numeri'], numMax: 4, segnale: 'sonoro', comparsa: 0.8, perSerie: 6, durata: 25, pausa: 30, serie: 3 },
  },
]

export const FRONTALI = [
  {
    id: 'gonogo',
    funzione: 'Inibizione',
    nome: 'Vai o fermati',
    desc: 'Coni colorati come nel quadrato. Ogni colore = vai a quel cono, ROSSO = resta ferma.',
    perche: 'Allena a bloccare un movimento già pronto (es. non saltare a muro sulla finta).',
    imp: { tipo: 'gonogo', stimoli: ['colori'], colori: ['blu', 'giallo', 'verde'], nogoPerc: 25, comparsa: 0.8, perSerie: 8, durata: 30, pausa: 30, serie: 3 },
  },
  {
    id: 'inverso',
    funzione: 'Flessibilità',
    nome: 'Freccia al contrario',
    desc: 'Freccia BIANCA = vai dove indica. Freccia ROSSA = vai dalla parte opposta.',
    perche: 'Allena a cambiare regola al volo senza perdere velocità.',
    imp: { tipo: 'inverso', stimoli: ['frecce'], frecce: 'croce', inversoPerc: 50, comparsa: 0.8, perSerie: 6, durata: 25, pausa: 30, serie: 3 },
  },
  {
    id: 'memoria',
    funzione: 'Memoria di lavoro',
    nome: 'Ricorda la sequenza',
    desc: 'Compaiono 3 frecce una dopo l\u2019altra, poi «VAI»: si eseguono nello stesso ordine.',
    perche: 'Allena a tenere a mente più informazioni mentre ci si muove.',
    imp: { tipo: 'memoria', stimoli: ['frecce'], frecce: 'croce', memLung: 3, comparsa: 0.8, perSerie: 3, durata: 30, pausa: 30, serie: 3 },
  },
]

// Quanto dura un "evento" (uno stimolo o una sequenza da ricordare)
export function durataEvento(imp) {
  if (imp.tipo === 'memoria') return imp.memLung * (imp.comparsa + 0.3)
  return imp.comparsa
}

// Controlla che gli stimoli ci stiano nella durata della serie
export function problema(imp) {
  if (!imp.stimoli.length) return 'Scegli almeno un tipo di stimolo.'
  if (imp.stimoli.includes('colori') && imp.colori.length < 1) return 'Scegli almeno un colore.'
  const minimo = imp.tipo === 'memoria' ? durataEvento(imp) + 3 : imp.comparsa + 0.6
  if (imp.durata / imp.perSerie < minimo) {
    const max = Math.max(1, Math.floor(imp.durata / minimo))
    return `Troppi stimoli per ${imp.durata} secondi: al massimo ${max}.`
  }
  return null
}

export function durataTotale(imp) {
  return 3 + imp.serie * imp.durata + (imp.serie - 1) * imp.pausa
}
