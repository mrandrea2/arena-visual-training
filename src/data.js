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
  { id: 'colori', nome: 'Colori', desc: "Ogni colore è un'azione" },
  { id: 'frecce', nome: 'Frecce', desc: 'Direzione dello spostamento' },
  { id: 'zone', nome: 'Zone del campo', desc: 'Zone 1-6 sul mezzo campo' },
  { id: 'simboli', nome: 'Numeri e simboli', desc: 'Numeri, lettere o forme' },
  { id: 'gonogo', nome: 'Go / No-Go', desc: 'Reagisci solo al segnale giusto' },
  { id: 'stroop', nome: 'Stroop', desc: 'Conta il colore, non la parola' },
  { id: 'periferica', nome: 'Visione periferica', desc: 'Stimoli ai bordi, sguardo al centro' },
  { id: 'memoria', nome: 'Memoria di sequenza', desc: 'Guarda, ricorda, esegui' },
  { id: 'audio', nome: 'Solo audio', desc: 'Comandi sonori, senza guardare' },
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
  // tempi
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

export const PRESET = [
  {
    id: 'ricezione',
    nome: 'Ricezione · lettura della direzione',
    desc: 'Frecce laterali e in avanti: spostamento e piano di rimbalzo',
    imp: { modo: 'frecce', direzioni: ['sx', 'dx', 'su-sx', 'su-dx'], frecciaColori: ['giallo'], suono: 'beep', intMin: 1.8, intMax: 3.2, durata: 0.8, stimoli: 10, serie: 4, recupero: 40 },
  },
  {
    id: 'muro',
    nome: 'Muro · lettura dell’alzata',
    desc: 'Tre colori = tre zone di muro (4, 3, 2)',
    imp: {
      modo: 'colori', colori: ['blu', 'giallo', 'rosso'],
      azioni: { blu: 'Muro in 4', giallo: 'Muro in 3', rosso: 'Muro in 2' },
      visual: 'pieno', mostraAzione: true, suono: 'off', intMin: 2, intMax: 3.5, durata: 0.6, stimoli: 8, serie: 4, recupero: 45,
    },
  },
  {
    id: 'difesa',
    nome: 'Difesa · zone di seconda linea',
    desc: 'Zona accesa sul campo + comando a voce',
    imp: { modo: 'zone', zone: [1, 5, 6], zonaColore: 'giallo', suono: 'voce', intMin: 2, intMax: 3.5, durata: 1, stimoli: 10, serie: 3, recupero: 40 },
  },
  {
    id: 'gonogo',
    nome: 'Attacco · Go / No-Go',
    desc: 'Verde attacca, rosso resta ferma',
    imp: {
      modo: 'gonogo', goColori: ['verde'], nogoColori: ['rosso'], nogoPerc: 30,
      azioni: { verde: 'VAI', rosso: 'FERMA' }, mostraAzione: true, suono: 'off', intMin: 1.5, intMax: 3, durata: 0.7, stimoli: 12, serie: 3, recupero: 30,
    },
  },
  {
    id: 'periferica',
    nome: 'Palleggio · visione periferica',
    desc: 'Sguardo fisso al centro, stimoli sui bordi',
    imp: { modo: 'periferica', perifColori: ['giallo', 'rosso'], perifDim: 'M', suono: 'off', intMin: 1.2, intMax: 2.5, durata: 0.5, stimoli: 15, serie: 3, recupero: 30 },
  },
  {
    id: 'memoria',
    nome: 'Memoria · sequenza di zone',
    desc: 'Guarda 3 zone, poi toccale in ordine',
    imp: { modo: 'memoria', memoriaFonte: 'zone', zone: [1, 2, 3, 4, 5, 6], memoriaLung: 3, esecuzione: 8, durata: 0.8, suono: 'beep', intMin: 1.5, intMax: 2, stimoli: 5, serie: 3, recupero: 40 },
  },
  {
    id: 'audio',
    nome: 'Spalle alla rete · solo audio',
    desc: 'Comandi vocali di direzione, telefono alle spalle',
    imp: { modo: 'audio', audioFonte: 'frecce', direzioni: ['sx', 'dx', 'su', 'giu'], suono: 'voce', intMin: 2, intMax: 3.5, stimoli: 10, serie: 3, recupero: 30 },
  },
  {
    id: 'stroop',
    nome: 'Lettura veloce · Stroop',
    desc: 'Reagisci al colore della scritta, non alla parola',
    imp: { modo: 'stroop', stroopColori: ['rosso', 'blu', 'giallo', 'verde'], stroopCongruenti: 25, suono: 'beep', intMin: 1.5, intMax: 2.5, durata: 1.2, stimoli: 12, serie: 3, recupero: 30, risposta: 'nessuna' },
  },
  {
    id: 'reazione',
    nome: 'Tempo di reazione · test al tocco',
    desc: 'Tocca lo schermo appena compare il colore',
    imp: { modo: 'colori', colori: ['giallo'], azioni: {}, visual: 'pieno', suono: 'off', intMin: 1.5, intMax: 4, durata: 0, stimoli: 10, serie: 2, recupero: 20, risposta: 'tocco', noRipetizioni: false },
  },
]

export function stimaDurata(imp) {
  const media = (imp.intMin + imp.intMax) / 2
  let perStimolo = media + Math.max(0, imp.durata)
  if (imp.modo === 'memoria') perStimolo = media + imp.memoriaLung * ((imp.durata || 1) + 0.3) + imp.esecuzione
  const tot = imp.countdown + imp.serie * imp.stimoli * perStimolo + (imp.serie - 1) * imp.recupero
  return Math.round(tot)
}
