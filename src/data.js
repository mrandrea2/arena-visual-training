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

// Gesti di pallavolo da eseguire a vuoto (le figure sono in figura.js)
export const GESTI = [
  { id: 'muro', nome: 'Muro', posa: 'muro' },
  { id: 'attacco', nome: 'Attacco', posa: 'carico' },
  { id: 'bagher', nome: 'Bagher', posa: 'bagher' },
  { id: 'palleggio', nome: 'Palleggio', posa: 'palleggio' },
  { id: 'difesa', nome: 'Difesa', posa: 'bassa' },
  { id: 'battuta', nome: 'Battuta', posa: 'battutaB' },
]
export const GES = Object.fromEntries(GESTI.map((g) => [g.id, g]))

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
  { id: 'mix', gruppo: 'mix', nome: 'Mix', desc: 'Più tipi di stimolo nello stesso esercizio' },
  { id: 'gesti', gruppo: 'reattivita', nome: 'Gesti di pallavolo', desc: 'Muro, attacco, bagher: fai il gesto che vedi' },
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
  { id: 'frontali', nome: 'Cognitivi in movimento' },
  { id: 'percezione', nome: 'Percezione e ascolto' },
]
// Tipi che si possono mescolare nella modalità Mix
export const TIPI_MIX = ['frecce', 'colori', 'zone', 'gesti', 'simboli', 'gonogo', 'stroop', 'periferica']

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
  mixTipi: ['frecce', 'colori', 'simboli'], // tipi di stimolo mescolati nella modalità Mix
  // stimoli
  colori: ['rosso', 'blu', 'giallo', 'verde'],
  azioni: {},
  direzioni: ['sx', 'dx', 'su-sx', 'su-dx'],
  frecciaColori: ['giallo'],
  zone: [1, 5, 6],
  zonaColore: 'giallo',
  gesti: ['muro', 'attacco', 'bagher', 'palleggio'],
  mostraGesto: true,
  simboliTipo: 'numeri',
  numMax: 6,
  lettereNum: 6,
  forme: ['cerchio', 'quadrato', 'triangolo', 'stella'],
  simboloColori: ['bianco'],
  goColori: ['verde'],
  nogoColori: ['rosso'],
  nogoPerc: 30,
  durataNogo: 0, // 0 = come gli altri stimoli
  fintaPerc: 0, // frecce, zone, numeri: % di finte (schermo rosso = resta ferma)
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
  durataSerie: 30, // secondi di ogni serie
  intMin: 1, // intervallo tra la fine di uno stimolo e il successivo
  intMax: 2,
  durata: 0.8, // comparsa: quanto resta visibile lo stimolo
  stimoli: 10,
  serie: 3,
  recupero: 30,
  countdown: 3,
  noRipetizioni: true,
  // risposta e schermo
  risposta: 'nessuna',
  hud: true,
  schermoIntero: true,
}

const TEMPI_PRONTI = { durataSerie: 25, durata: 0.7, intMin: 0.2, intMax: 0.4, serie: 3, recupero: 30, countdown: 3, suono: 'off' }

// Pronti all'uso: si tocca e parte (volendo si modificano). regole = testo colorato della scheda
export const VELOCI = [
  {
    id: 'frecce',
    nome: 'Frecce',
    desc: 'Otto direzioni. La freccia indica dove spostarsi: vai al cono, toccalo e torna al centro.',
    regole: [{ t: 'Freccia', d: 'vai al cono in quella direzione e torna al centro' }],
    imp: { ...TEMPI_PRONTI, modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], frecciaColori: ['giallo'] },
  },
  {
    id: 'frecce-colori',
    nome: 'Frecce e colori',
    desc: 'Otto frecce e quattro colori mescolati. FRECCIA: tocca con le MANI il cono in quella direzione. COLORE a schermo pieno: tocca con i PIEDI il cono di quel colore.',
    regole: [{ t: 'Freccia', d: 'tocca il cono con le mani' }, { t: 'Colore', d: 'tocca quel cono con i piedi' }],
    imp: { ...TEMPI_PRONTI, modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], frecciaColori: ['giallo'], misti: true, colori: ['rosso', 'blu', 'giallo', 'verde'], visual: 'pieno', mostraAzione: false },
  },
  {
    id: 'verde-rossa',
    nome: 'Freccia verde o rossa',
    desc: 'Freccia VERDE: vai dove indica. Freccia ROSSA: vai dalla parte opposta.',
    regole: [{ t: 'Verde', d: 'vai dove indica', c: '#22A447' }, { t: 'Rossa', d: 'vai dalla parte opposta', c: '#E53935' }],
    imp: { ...TEMPI_PRONTI, modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], inversoPerc: 50 },
  },
]

// Esercizi per la pallavolo: si aprono con una proposta di impostazioni.
// breve = una riga per l'elenco, desc = come si fa, perche = situazione di gioco, stop = quando fermarsi.
export const PALLAVOLO = [
  {
    id: 'muro', posa: 'muro',
    nome: 'Muro, posto e finta',
    breve: 'Si accende 4, 3 o 2: spostati e mura. Rosso: resta a terra.',
    desc: 'Centrale a rete, telefono dall\u2019altra parte della rete o su un appoggio davanti. Si accende la zona 4, 3 o 2: spostamento e muro in quel posto, poi torna al centro. Schermo ROSSO: è una finta, resta a terra.',
    perche: 'In partita: partire sull\u2019alzata vera e restare ferma sulla finta.',
    stop: 'Fermati se perdi l\u2019equilibrio in atterraggio o se arrivi a muro in ritardo più volte.',
    imp: {
      modo: 'zone', zone: [2, 3, 4], zonaColore: 'giallo', fintaPerc: 25, durataNogo: 0.5,
      suono: 'off', durataSerie: 30, durata: 0.6, intMin: 2, intMax: 3, serie: 4, recupero: 45,
    },
  },
  {
    id: 'ricezione', posa: 'bagher',
    nome: 'Ricezione, lettura veloce',
    breve: 'La freccia si vede per mezzo secondo: passo e bagher orientato.',
    desc: 'Posizione di ricezione, telefono 3-4 m davanti a terra o su un treppiede. La freccia compare per mezzo secondo: passo e bagher orientato verso quella parte, poi rientro.',
    perche: 'In partita: leggere presto la traiettoria della float e arrivare ferma sotto la palla.',
    stop: 'Fermati se non riesci più a restare bassa o a tornare in posizione.',
    imp: { modo: 'frecce', direzioni: ['sx', 'dx', 'su-sx', 'su-dx'], frecciaColori: ['giallo'], suono: 'off', durataSerie: 30, durata: 0.5, intMin: 2, intMax: 3, serie: 4, recupero: 40 },
  },
  {
    id: 'difesa', posa: 'bassa',
    nome: 'Difesa, dove arriva l\u2019attacco',
    breve: 'La zona accesa è dove arriva la palla. Rosso: palla fuori.',
    desc: 'In difesa in zona 6 o 5. La zona accesa è il punto dove arriva la palla: 1, 5 e 6 difesa bassa con spostamento; 2, 3 e 4 pallonetto, scatto in avanti. Schermo ROSSO: palla fuori, non toccare.',
    perche: 'In partita: reagire alla direzione dell\u2019attacco e decidere subito se la palla è da prendere o da lasciare.',
    stop: 'Fermati se ti alzi con le anche o se arrivi in ritardo più volte.',
    imp: {
      modo: 'zone', zone: [1, 2, 3, 4, 5, 6], zonaColore: 'giallo', fintaPerc: 15, durataNogo: 0.5,
      suono: 'off', durataSerie: 30, durata: 0.6, intMin: 2, intMax: 3, serie: 4, recupero: 40,
    },
  },
  {
    id: 'alzatrice', posa: 'palleggio',
    nome: 'Alzatrice, chiamata di lato',
    breve: 'Palleggi e intanto leggi il numero che compare di lato.',
    desc: 'Palleggio contro il muro o con una compagna, telefono di lato. Mentre guardi la palla compare un numero in un punto a caso: 4 = palla in 4, 3 = primo tempo, 2 = posto 2, 1 = palla da 1. Alza verso quel posto o chiamalo ad alta voce.',
    perche: 'In partita: tenere gli occhi sulla palla e vedere anche muro e attaccanti.',
    stop: 'Fermati se il palleggio perde precisione.',
    imp: {
      modo: 'simboli', simboliTipo: 'numeri', numMax: 4, simboloColori: ['giallo'], posizione: 'casuale', dimensione: 'S',
      suono: 'off', durataSerie: 40, durata: 0.6, intMin: 2.5, intMax: 4, serie: 3, recupero: 40,
    },
  },
  {
    id: 'copertura', posa: 'bassa',
    nome: 'Difesa e copertura',
    breve: 'Ricorda due zone: difendi nella prima, copri nella seconda.',
    desc: 'Compaiono 2 zone una dopo l\u2019altra, poi VAI: prima la difesa nella prima zona, poi la copertura nella seconda.',
    perche: 'In partita: ricordare il compito successivo mentre la palla è in gioco.',
    stop: 'Fermati se sbagli l\u2019ordine più volte di fila.',
    imp: { modo: 'memoria', memoriaFonte: 'zone', zone: [1, 2, 3, 4, 5, 6], memoriaLung: 2, esecuzione: 5, durata: 0.6, suono: 'beep', durataSerie: 30, intMin: 1, intMax: 1.5, serie: 3, recupero: 40 },
  },
  {
    id: 'attacco', posa: 'carico',
    nome: 'Attacco, dove si apre il muro',
    breve: 'La freccia rossa è il lato chiuso: attacca dall\u2019altra parte.',
    desc: 'Rincorsa di attacco, telefono dall\u2019altra parte della rete. La freccia ROSSA indica il lato chiuso dal muro: attacca dalla parte opposta, diagonale o parallela. Schermo tutto ROSSO: muro chiuso, pallonetto.',
    perche: 'In partita: guardare il muro all\u2019ultimo istante e scegliere il colpo libero.',
    stop: 'Fermati se la rincorsa rallenta o se compare fastidio alla spalla o al ginocchio.',
    imp: { modo: 'frecce', direzioni: ['sx', 'dx'], inversoPerc: 100, fintaPerc: 20, durataNogo: 0.5, suono: 'off', durataSerie: 30, durata: 0.5, intMin: 3, intMax: 4, serie: 4, recupero: 45 },
  },
  {
    id: 'reazione',
    nome: 'Tempo di reazione',
    breve: 'Tocca lo schermo solo quando diventa giallo.',
    desc: 'Telefono in mano. Tocca lo schermo SOLO quando diventa GIALLO. Gli altri colori passano veloci: non toccarli.',
    imp: {
      modo: 'gonogo', goColori: ['giallo'], nogoColori: ['rosso', 'blu', 'verde', 'viola'], nogoPerc: 50, durataNogo: 0.35,
      azioni: {}, mostraAzione: false, visual: 'pieno', suono: 'off', durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2.5,
      serie: 2, recupero: 20, risposta: 'tocco',
    },
  },
]

// Secondi di una sequenza da ricordare (comparsa degli elementi + tempo per eseguire)
export function cicloMemoria(imp) {
  return imp.memoriaLung * (imp.durata + 0.3) + imp.esecuzione
}

// Quanti stimoli in una serie (circa, se l'intervallo varia)
export function numeroStimoli(imp) {
  const passo = (imp.modo === 'memoria' ? cicloMemoria(imp) : imp.durata) + (imp.intMin + imp.intMax) / 2
  const primo = imp.modo === 'memoria' ? cicloMemoria(imp) : 0.2
  if (imp.durataSerie - 0.3 < primo) return 0
  return Math.max(1, Math.floor((imp.durataSerie - 0.3 - primo) / passo) + 1)
}

export function problema(imp) {
  if (numeroStimoli(imp) < 1) {
    return imp.modo === 'memoria'
      ? `Una sequenza dura circa ${Math.ceil(cicloMemoria(imp))} s: allunga la serie o accorcia la sequenza.`
      : 'La serie è troppo corta per questi tempi.'
  }
  return null
}

export function stimaDurata(imp) {
  return Math.round(imp.countdown + imp.serie * imp.durataSerie + (imp.serie - 1) * imp.recupero)
}
