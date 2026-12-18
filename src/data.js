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

const TEMPI_PRONTI = { durataSerie: 25, durata: 1, intMin: 0, intMax: 0, serie: 3, recupero: 30, countdown: 3, suono: 'off' }

// Pronti all'uso: si tocca e parte (volendo si modificano)
export const VELOCI = [
  {
    id: 'frecce',
    nome: 'Frecce · tutte le direzioni',
    desc: '8 direzioni. Ogni freccia indica dove spostarsi.',
    imp: { ...TEMPI_PRONTI, modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], frecciaColori: ['giallo'] },
  },
  {
    id: 'frecce-colori',
    nome: 'Frecce e colori',
    desc: 'Frecce in 8 direzioni mescolate a colori a schermo pieno: il colore indica il cono a cui andare.',
    imp: { ...TEMPI_PRONTI, modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], frecciaColori: ['giallo'], misti: true, colori: ['rosso', 'blu', 'giallo', 'verde'], visual: 'pieno', mostraAzione: false },
  },
  {
    id: 'verde-rossa',
    nome: 'Freccia verde / rossa',
    desc: 'Freccia VERDE = vai dove indica. Freccia ROSSA = vai dalla parte opposta.',
    imp: { ...TEMPI_PRONTI, modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], inversoPerc: 50 },
  },
]

// Esercizi per la pallavolo: si aprono con una proposta di impostazioni
export const PALLAVOLO = [
  {
    id: 'ricezione',
    nome: 'Ricezione · direzione',
    desc: 'Frecce laterali e in avanti: spostamento e piano di rimbalzo.',
    imp: { modo: 'frecce', direzioni: ['sx', 'dx', 'su-sx', 'su-dx'], frecciaColori: ['giallo'], suono: 'beep', durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2, serie: 4, recupero: 40 },
  },
  {
    id: 'muro',
    nome: 'Muro · lettura dell\u2019alzata',
    desc: 'Tre colori = tre zone di muro (4, 3, 2).',
    imp: {
      modo: 'colori', colori: ['blu', 'giallo', 'rosso'], azioni: { blu: 'Muro in 4', giallo: 'Muro in 3', rosso: 'Muro in 2' },
      visual: 'pieno', mostraAzione: true, suono: 'off', durataSerie: 25, durata: 0.8, intMin: 1, intMax: 2.5, serie: 4, recupero: 45,
    },
  },
  {
    id: 'difesa',
    nome: 'Difesa · zone 1, 5, 6',
    desc: 'Zona accesa sul campo e comando a voce.',
    imp: { modo: 'zone', zone: [1, 5, 6], zonaColore: 'giallo', suono: 'voce', durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2.5, serie: 3, recupero: 40 },
  },
  {
    id: 'audio',
    nome: 'Spalle alla rete · solo voce',
    desc: 'Comandi di direzione a voce, telefono alle spalle.',
    imp: { modo: 'audio', audioFonte: 'frecce', direzioni: ['sx', 'dx', 'su', 'giu'], suono: 'voce', durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2.5, serie: 3, recupero: 30 },
  },
  {
    id: 'reazione',
    nome: 'Tempo di reazione · test',
    desc: 'Tocca lo schermo appena diventa giallo: misura i millisecondi.',
    imp: { modo: 'colori', colori: ['giallo'], azioni: {}, visual: 'pieno', suono: 'off', durataSerie: 30, durata: 0.8, intMin: 1.5, intMax: 4, serie: 2, recupero: 20, risposta: 'tocco', noRipetizioni: false },
  },
]

// Funzioni frontali: esercizi con spiegazione, si aprono con una proposta di impostazioni
export const FRONTALI = [
  {
    id: 'gonogo',
    funzione: 'Inibizione',
    nome: 'Vai o fermati',
    desc: 'Coni colorati: ogni colore = vai a quel cono. ROSSO = resta ferma.',
    perche: 'In campo: il centrale che non salta sulla finta di primo tempo, la difesa che non si butta sulla palla che va fuori.',
    imp: { modo: 'gonogo', goColori: ['blu', 'giallo', 'verde'], nogoColori: ['rosso'], nogoPerc: 25, azioni: {}, mostraAzione: false, suono: 'off', durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2.5, serie: 3, recupero: 30 },
  },
  {
    id: 'inverso',
    funzione: 'Flessibilità',
    nome: 'Cambio di regola',
    desc: 'Freccia VERDE = vai dove indica. Freccia ROSSA = vai dalla parte opposta. Con il tempo per spostarsi davvero.',
    perche: 'In campo: la palla deviata dal muro o dal nastro che cambia direzione e va inseguita subito dall\u2019altra parte.',
    imp: { modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx'], inversoPerc: 50, suono: 'off', durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2.5, serie: 3, recupero: 30 },
  },
  {
    id: 'stroop',
    funzione: 'Attenzione',
    nome: 'Leggi il colore',
    desc: 'Compare il nome di un colore scritto con un altro colore: conta il colore della scritta.',
    perche: 'In campo: leggere la spalla e la rincorsa dell\u2019attaccante senza farsi ingannare dal braccio o dalla finta.',
    imp: { modo: 'stroop', stroopColori: ['rosso', 'blu', 'giallo', 'verde'], stroopCongruenti: 25, suono: 'off', durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2, serie: 3, recupero: 30 },
  },
  {
    id: 'memoria',
    funzione: 'Memoria di lavoro',
    nome: 'Ricorda la sequenza',
    desc: 'Compaiono 3 frecce una dopo l\u2019altra, poi «VAI»: si eseguono nello stesso ordine.',
    perche: 'In campo: ricordare la chiamata dell\u2019alzatrice e la rotazione avversaria mentre ci si sposta per il muro.',
    imp: { modo: 'memoria', memoriaFonte: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx'], memoriaLung: 3, esecuzione: 6, durata: 0.8, suono: 'beep', durataSerie: 30, serie: 3, recupero: 30 },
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
