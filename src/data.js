// Dati di base: colori, direzioni, zone, forme, modalità e allenamenti pronti.
// Niente viene salvato: tutto vive solo in memoria finché l'app è aperta.

export const COLORI = [
  { id: 'rosso', nome: 'Rosso', hex: '#E53935', testo: '#FFFFFF' },
  { id: 'blu', nome: 'Blu', hex: '#1E5BC6', testo: '#FFFFFF' },
  { id: 'giallo', nome: 'Giallo', hex: '#FFD200', testo: '#0B1E3F' },
  { id: 'verde', nome: 'Verde', hex: '#22A447', testo: '#FFFFFF' },
  { id: 'arancio', nome: 'Arancione', hex: '#FF8A00', testo: '#0B1E3F' },
  { id: 'viola', nome: 'Viola', hex: '#8E44AD', testo: '#FFFFFF' },
  { id: 'rosa', nome: 'Rosa', hex: '#FF4FA3', testo: '#FFFFFF' },
  { id: 'azzurro', nome: 'Azzurro', hex: '#29B6F6', testo: '#0B1E3F' },
  { id: 'bianco', nome: 'Bianco', hex: '#FFFFFF', testo: '#0B1E3F' },
]
export const COL = Object.fromEntries(COLORI.map((c) => [c.id, c]))

export const DIREZIONI = [
  { id: 'su', nome: 'Avanti', ang: 0 },
  { id: 'giu', nome: 'Indietro', ang: 180 },
  { id: 'sx', nome: 'Sinistra', ang: -90 },
  { id: 'dx', nome: 'Destra', ang: 90 },
  { id: 'su-sx', nome: 'Avanti sinistra', ang: -45 },
  { id: 'su-dx', nome: 'Avanti destra', ang: 45 },
  { id: 'giu-sx', nome: 'Indietro sinistra', ang: -135 },
  { id: 'giu-dx', nome: 'Indietro destra', ang: 135 },
]
export const DIR = Object.fromEntries(DIREZIONI.map((d) => [d.id, d]))

// Mezzo campo visto da dietro: rete in alto, prima linea 4-3-2, seconda linea 5-6-1
export const ZONE_GRIGLIA = [4, 3, 2, 5, 6, 1]

export const FORME = [
  { id: 'cerchio', nome: 'Cerchio' },
  { id: 'quadrato', nome: 'Quadrato' },
  { id: 'triangolo', nome: 'Triangolo' },
  { id: 'stella', nome: 'Stella' },
  { id: 'rombo', nome: 'Rombo' },
  { id: 'croce', nome: 'Croce' },
]
export const FOR = Object.fromEntries(FORME.map((f) => [f.id, f]))

export const LETTERE = 'ABCDEFGHILMNOPRSTUVZ'.split('')

export const MODI = [
  { id: 'colori', gruppo: 'reattivita', nome: 'Colori', desc: "Ogni colore è un'azione" },
  { id: 'frecce', gruppo: 'reattivita', nome: 'Frecce', desc: 'Direzione dello spostamento' },
  { id: 'zone', gruppo: 'reattivita', nome: 'Zone del campo', desc: 'Zone 1-6 sul mezzo campo' },
  { id: 'simboli', gruppo: 'reattivita', nome: 'Numeri e simboli', desc: 'Numeri, lettere o forme' },
  { id: 'gonogo', gruppo: 'frontali', nome: 'Go / No-Go', desc: 'Reagisci solo al segnale giusto' },
  { id: 'stroop', gruppo: 'frontali', nome: 'Stroop', desc: 'Conta il colore, non la parola' },
  { id: 'memoria', gruppo: 'frontali', nome: 'Memoria di sequenza', desc: 'Guarda, ricorda, esegui' },
  { id: 'periferica', gruppo: 'percezione', nome: 'Visione periferica', desc: 'Stimoli ai bordi, sguardo al centro' },
  { id: 'audio', gruppo: 'percezione', nome: 'Solo audio', desc: 'Comandi sonori, senza guardare' },
]
export const GRUPPI = [
  { id: 'reattivita', nome: 'Reattività' },
  { id: 'frontali', nome: 'Funzioni frontali' },
  { id: 'percezione', nome: 'Percezione e ascolto' },
]
export const MOD = Object.fromEntries(MODI.map((m) => [m.id, m]))

export const SUONI = [
  { id: 'off', nome: 'Muto' },
  { id: 'beep', nome: 'Beep' },
  { id: 'toni', nome: 'Toni' },
  { id: 'voce', nome: 'Voce' },
  { id: 'voce_beep', nome: 'Voce + beep' },
]

export const DEFAULT = {
  modo: 'colori',
  // stimoli
  colori: ['rosso', 'blu', 'giallo', 'verde'],
  azioni: {},
  direzioni: ['sx', 'dx', 'su-sx', 'su-dx'],
  frecciaColori: ['giallo'],
  zone: [1, 5, 6],
  zonaColore: 'giallo',
  simboliTipo: 'numeri',
  numMax: 6,
  lettereNum: 6,
  forme: ['cerchio', 'quadrato', 'triangolo', 'stella'],
  simboloColori: ['bianco'],
  goColori: ['verde'],
  nogoColori: ['rosso'],
  nogoPerc: 30,
  stroopColori: ['rosso', 'blu', 'giallo', 'verde'],
  stroopCongruenti: 25,
  perifColori: ['giallo', 'rosso'],
  perifDim: 'M',
  memoriaFonte: 'zone',
  memoriaLung: 3,
  esecuzione: 6,
  audioFonte: 'frecce',
  audioMostra: false,
  conflitto: 0,
  // visualizzazione
  visual: 'pieno',
  posizione: 'centro',
  dimensione: 'M',
  sfondo: 'scuro',
  mostraAzione: true,
  mostraTesto: false,
  // suono
  suono: 'beep',
  volume: 0.8,
  preavviso: false,
  fischio: true,
  conteggio: true,
  vibrazione: false,
  // frecce: al contrario e mescolate ai colori
  inversoPerc: 0,
  misti: false,
  // tempi
  ritmo: 'intervallo', // intervallo | durata
  durataSerie: 25,
  intMin: 1.5,
  intMax: 3,
  durata: 1,
  stimoli: 10,
  serie: 3,
  recupero: 30,
  countdown: 5,
  noRipetizioni: true,
  // risposta e schermo
  risposta: 'nessuna',
  hud: true,
  schermoIntero: true,
}

// Modalità veloce: si tocca e parte
export const VELOCI = [
  {
    id: 'quadrato',
    nome: 'Quadrato · 6 spostamenti',
    desc: '4 coni colorati agli angoli. Freccia = vai verso quell\u2019angolo, colore = vai al cono di quel colore.',
    imp: {
      modo: 'frecce', direzioni: ['su-sx', 'su-dx', 'giu-sx', 'giu-dx'], frecciaColori: ['giallo'],
      misti: true, colori: ['rosso', 'blu', 'giallo', 'verde'], visual: 'pieno', mostraAzione: false,
      suono: 'off', ritmo: 'durata', durataSerie: 25, stimoli: 6, durata: 0.8, serie: 3, recupero: 30, countdown: 3,
    },
  },
  {
    id: 'ricezione',
    nome: 'Ricezione · direzione',
    desc: 'Frecce laterali e in avanti: spostamento e piano di rimbalzo.',
    imp: { modo: 'frecce', direzioni: ['sx', 'dx', 'su-sx', 'su-dx'], frecciaColori: ['giallo'], suono: 'beep', intMin: 1.8, intMax: 3.2, durata: 0.8, stimoli: 10, serie: 4, recupero: 40 },
  },
  {
    id: 'muro',
    nome: 'Muro · lettura dell\u2019alzata',
    desc: 'Tre colori = tre zone di muro (4, 3, 2).',
    imp: {
      modo: 'colori', colori: ['blu', 'giallo', 'rosso'], azioni: { blu: 'Muro in 4', giallo: 'Muro in 3', rosso: 'Muro in 2' },
      visual: 'pieno', mostraAzione: true, suono: 'off', intMin: 2, intMax: 3.5, durata: 0.6, stimoli: 8, serie: 4, recupero: 45,
    },
  },
  {
    id: 'difesa',
    nome: 'Difesa · zone 1, 5, 6',
    desc: 'Zona accesa sul campo e comando a voce.',
    imp: { modo: 'zone', zone: [1, 5, 6], zonaColore: 'giallo', suono: 'voce', intMin: 2, intMax: 3.5, durata: 1, stimoli: 10, serie: 3, recupero: 40 },
  },
  {
    id: 'audio',
    nome: 'Spalle alla rete · solo voce',
    desc: 'Comandi di direzione a voce, telefono alle spalle.',
    imp: { modo: 'audio', audioFonte: 'frecce', direzioni: ['sx', 'dx', 'su', 'giu'], suono: 'voce', intMin: 2, intMax: 3.5, stimoli: 10, serie: 3, recupero: 30 },
  },
  {
    id: 'reazione',
    nome: 'Tempo di reazione · test',
    desc: 'Tocca lo schermo appena diventa giallo: misura i millisecondi.',
    imp: { modo: 'colori', colori: ['giallo'], azioni: {}, visual: 'pieno', suono: 'off', intMin: 1.5, intMax: 4, durata: 0, stimoli: 10, serie: 2, recupero: 20, risposta: 'tocco', noRipetizioni: false },
  },
]

// Funzioni frontali: esercizi pronti con spiegazione
export const FRONTALI = [
  {
    id: 'gonogo',
    funzione: 'Inibizione',
    nome: 'Vai o fermati',
    desc: 'Coni colorati: ogni colore = vai a quel cono. ROSSO = resta ferma.',
    perche: 'In campo: il centrale che non salta sulla finta di primo tempo, la difesa che non si butta sulla palla che va fuori.',
    imp: { modo: 'gonogo', goColori: ['blu', 'giallo', 'verde'], nogoColori: ['rosso'], nogoPerc: 25, azioni: {}, mostraAzione: false, suono: 'off', ritmo: 'durata', durataSerie: 30, stimoli: 8, durata: 0.8, serie: 3, recupero: 30, countdown: 3 },
  },
  {
    id: 'inverso',
    funzione: 'Flessibilità',
    nome: 'Freccia al contrario',
    desc: 'Freccia BIANCA = vai dove indica. Freccia ROSSA = vai dalla parte opposta.',
    perche: 'In campo: la palla deviata dal muro o dal nastro che cambia direzione e va inseguita subito dall’altra parte.',
    imp: { modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx'], inversoPerc: 50, suono: 'off', ritmo: 'durata', durataSerie: 25, stimoli: 6, durata: 0.8, serie: 3, recupero: 30, countdown: 3 },
  },
  {
    id: 'stroop',
    funzione: 'Attenzione',
    nome: 'Leggi il colore',
    desc: 'Compare il nome di un colore scritto con un altro colore: conta il colore della scritta.',
    perche: 'In campo: leggere la spalla e la rincorsa dell’attaccante senza farsi ingannare dal braccio o dalla finta.',
    imp: { modo: 'stroop', stroopColori: ['rosso', 'blu', 'giallo', 'verde'], stroopCongruenti: 25, suono: 'off', intMin: 1.8, intMax: 3, durata: 1.2, stimoli: 10, serie: 3, recupero: 30, countdown: 3 },
  },
  {
    id: 'memoria',
    funzione: 'Memoria di lavoro',
    nome: 'Ricorda la sequenza',
    desc: 'Compaiono 3 frecce una dopo l\u2019altra, poi «VAI»: si eseguono nello stesso ordine.',
    perche: 'In campo: ricordare la chiamata dell’alzatrice e la rotazione avversaria mentre ci si sposta per il muro.',
    imp: { modo: 'memoria', memoriaFonte: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx'], memoriaLung: 3, esecuzione: 6, durata: 0.8, suono: 'beep', intMin: 1.5, intMax: 2, stimoli: 4, serie: 3, recupero: 30, countdown: 3 },
  },
]

// Quanto dura un evento (stimolo o sequenza da ricordare con il tempo per eseguirla)
export function durataEvento(imp) {
  if (imp.modo === 'memoria') return imp.memoriaLung * ((imp.durata || 1) + 0.3) + imp.esecuzione
  return Math.max(imp.durata, 0.3)
}

// Con la durata fissa: gli stimoli devono starci
export function problema(imp) {
  if (imp.ritmo !== 'durata') return null
  const minimo = durataEvento(imp) + 0.6
  if (imp.durataSerie / imp.stimoli < minimo) {
    const max = Math.max(1, Math.floor(imp.durataSerie / minimo))
    return `Troppi stimoli per ${imp.durataSerie} secondi: al massimo ${max}.`
  }
  return null
}

export function stimaDurata(imp) {
  if (imp.ritmo === 'durata') return Math.round(imp.countdown + imp.serie * imp.durataSerie + (imp.serie - 1) * imp.recupero)
  const media = (imp.intMin + imp.intMax) / 2
  let perStimolo = media + Math.max(0, imp.durata)
  if (imp.modo === 'memoria') perStimolo = media + imp.memoriaLung * ((imp.durata || 1) + 0.3) + imp.esecuzione
  const tot = imp.countdown + imp.serie * imp.stimoli * perStimolo + (imp.serie - 1) * imp.recupero
  return Math.round(tot)
}
