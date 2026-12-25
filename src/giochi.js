// Giochi delle funzioni cognitive: si fanno da fermi, con il telefono in mano.
// Versioni brevi, per allenamento, di test usati nella ricerca. Non sono test diagnostici.

const pesca = (arr) => arr[Math.floor(Math.random() * arr.length)]
const caso = (a, b) => a + Math.random() * (b - a)

const COLORI_STROOP = [
  { id: 'rosso', nome: 'ROSSO', hex: '#E53935' },
  { id: 'blu', nome: 'BLU', hex: '#2F6BFF' },
  { id: 'verde', nome: 'VERDE', hex: '#22A447' },
  { id: 'giallo', nome: 'GIALLO', hex: '#FFD200' },
]
export { COLORI_STROOP }

const LETTERE = 'BCDFGHKLMNPRSTVZ'.split('')
const ZONE_ALZATA = [4, 3, 2, 1, 6]

export const GIOCHI = [
  {
    id: 'rotazione',
    nome: 'Rotazione avversaria',
    funzione: 'Memoria di lavoro',
    base: 'Aggiornamento della memoria, Morris e Jones 1990',
    campo: 'Sapere a ogni punto se l\u2019alzatrice avversaria è in prima o in seconda linea: cambia quante attaccanti ha a rete.',
    regole: [
      'All\u2019inizio vedi in che zona parte l\u2019alzatrice avversaria (la A gialla).',
      'Poi compare GIRA (le avversarie ruotano di un posto) o FERME (non ruotano). Tieni a mente dove arriva l\u2019alzatrice.',
      'Tocca 2 ATTACCANTI se l\u2019alzatrice è in prima linea (zone 4, 3, 2). Tocca 3 ATTACCANTI se è in seconda linea (zone 1, 6, 5).',
    ],
    esempi: [
      { vista: { tipo: 'rotazione', zona: 3 }, azione: 'Tocca 2 attaccanti', ok: true },
      { vista: { tipo: 'rotazione', zona: 6 }, azione: 'Tocca 3 attaccanti', ok: true },
    ],
    durate: [1, 2, 3],
    durata: 2,
    livelli: [1, 2],
    livello: 1,
    spiegaLivelli: '1: dopo ogni risposta rivedi la posizione. 2: la rivedi solo dopo un errore',
    input: 'rotazione',
    fisso: false,
    prova: (prec, storia) => {
      const partenza = prec ? prec.zona : 1 + Math.floor(Math.random() * 6)
      const gira = !prec || Math.random() < 0.72
      // rotazione in senso orario: da 1 a 6, da 6 a 5 ... da 2 a 1
      const zona = gira ? (partenza === 1 ? 6 : partenza - 1) : partenza
      const prima = zona >= 2 && zona <= 4
      return {
        apertura: prec ? null : { vista: { tipo: 'rotazione', zona: partenza, avvio: true }, ms: 1900 },
        fasi: [{ vista: { tipo: 'segnale', gira, n: storia.length }, ms: 2600 }],
        zona,
        atteso: prima ? 'due' : 'tre',
        tipo: prima ? 'prima' : 'seconda',
        pausa: 220,
      }
    },
    // dopo la risposta si rivede la posizione giusta
    dopo: (prova, esito, livello) => (livello === 1 || esito !== 'ok' ? { vista: { tipo: 'rotazione', zona: prova.zona, esito }, ms: esito === 'ok' ? 420 : 1100 } : null),
    punti: { ok: 5, sbagliato: -10, mancata: -5 },
  },
  {
    id: 'sart',
    nome: 'Non toccare il 3',
    funzione: 'Attenzione sostenuta',
    base: 'SART, Robertson e colleghi 1997',
    campo: 'Restare concentrate per tutta l\u2019azione, anche quando è lunga e ripetitiva.',
    regole: [
      'Compaiono maglie con i numeri da 1 a 9, molto veloci (circa una al secondo).',
      'TOCCA lo schermo per ogni maglia.',
      'Quando esce la numero 3 NON toccare.',
    ],
    esempi: [
      { vista: { tipo: 'cifra', testo: '7', maglia: true }, azione: 'Tocca', ok: true },
      { vista: { tipo: 'cifra', testo: '3', maglia: true }, azione: 'Non toccare', ok: false },
    ],
    durate: [1, 2, 4],
    durata: 2,
    input: 'tocco',
    etichettaTocco: 'Tocca ovunque',
    fisso: true,
    // versione veloce: 200 ms di numero + 700 ms di maschera (nel protocollo originale 250 + 900)
    prova: () => {
      const n = Math.random() < 1 / 9 ? 3 : pesca([1, 2, 4, 5, 6, 7, 8, 9])
      return {
        fasi: [
          { vista: { tipo: 'cifra', testo: String(n), maglia: true, scala: pesca([0.7, 0.85, 1, 1.15, 1.3]) }, ms: 200 },
          { vista: { tipo: 'maschera' }, ms: 700 },
        ],
        atteso: n === 3 ? null : 'tocco',
        tipo: n === 3 ? 'nogo' : 'go',
      }
    },
    punti: { ok: 5, inibito: 15, errore: -30, mancata: -5 },
  },
  {
    id: 'flanker',
    nome: 'La freccia di mezzo',
    funzione: 'Attenzione selettiva',
    base: 'Flanker, Eriksen ed Eriksen 1974',
    campo: 'Guardare solo la rincorsa dell\u2019attaccante che conta e ignorare i movimenti intorno.',
    regole: [
      'Compaiono 5 frecce in fila.',
      'Conta SOLO quella in mezzo.',
      'Tocca il tasto ◀ o ▶ dalla parte dove punta la freccia di mezzo, il più veloce possibile.',
    ],
    esempi: [
      { vista: { tipo: 'flanker', testo: '>><>>' }, azione: 'Tocca ◀', ok: true },
      { vista: { tipo: 'flanker', testo: '<<<<<' }, azione: 'Tocca ◀', ok: true },
    ],
    durate: [1, 2],
    durata: 1,
    input: 'due',
    fisso: false,
    prova: () => {
      const centro = pesca(['<', '>'])
      const congruente = Math.random() < 0.5
      const lato = congruente ? centro : (centro === '<' ? '>' : '<')
      return {
        fasi: [{ vista: { tipo: 'flanker', testo: lato + lato + centro + lato + lato }, ms: 1000 }],
        atteso: centro === '<' ? 'sx' : 'dx',
        tipo: congruente ? 'congruente' : 'incongruente',
        pausa: caso(250, 450),
      }
    },
    punti: { ok: 5, sbagliato: -10, mancata: -5 },
  },
  {
    id: 'stroop',
    nome: 'Il colore della scritta',
    funzione: 'Controllo dell\u2019interferenza',
    base: 'Stroop 1935',
    campo: 'Riconoscere la finta e decidere sull\u2019informazione giusta.',
    regole: [
      'Compare il nome di un colore scritto con un colore.',
      'Tocca il tasto del colore della SCRITTA, non della parola.',
    ],
    esempi: [
      { vista: { tipo: 'parola', testo: 'ROSSO', colore: '#2F6BFF' }, azione: 'Tocca il BLU', ok: true },
      { vista: { tipo: 'parola', testo: 'VERDE', colore: '#22A447' }, azione: 'Tocca il VERDE', ok: true },
    ],
    durate: [1, 2],
    durata: 1,
    input: 'colori',
    fisso: false,
    prova: () => {
      const parola = pesca(COLORI_STROOP)
      const congruente = Math.random() < 0.33
      const inchiostro = congruente ? parola : pesca(COLORI_STROOP.filter((c) => c.id !== parola.id))
      return {
        fasi: [{ vista: { tipo: 'parola', testo: parola.nome, colore: inchiostro.hex }, ms: 1300 }],
        atteso: inchiostro.id,
        tipo: congruente ? 'congruente' : 'incongruente',
        pausa: caso(250, 450),
      }
    },
    punti: { ok: 5, sbagliato: -10, mancata: -5 },
  },
  {
    id: 'cambio',
    nome: 'Verde segui, rossa al contrario',
    funzione: 'Flessibilità',
    base: 'Cambio di compito, Rogers e Monsell 1995',
    campo: 'Cambiare risposta in un attimo quando la palla tocca il muro o il nastro.',
    regole: [
      'Compare una freccia verde o rossa.',
      'VERDE: tocca il tasto dalla parte dove punta.',
      'ROSSA: tocca il tasto dalla parte OPPOSTA.',
    ],
    esempi: [
      { vista: { tipo: 'freccia', dir: 'dx', colore: '#22A447' }, azione: 'Tocca ▶', ok: true },
      { vista: { tipo: 'freccia', dir: 'dx', colore: '#E53935' }, azione: 'Tocca ◀', ok: true },
    ],
    durate: [1, 2],
    durata: 1,
    input: 'due',
    fisso: false,
    prova: (prec) => {
      const dir = pesca(['sx', 'dx'])
      const rossa = Math.random() < 0.5
      const atteso = rossa ? (dir === 'sx' ? 'dx' : 'sx') : dir
      const regola = rossa ? 'rossa' : 'verde'
      return {
        fasi: [{ vista: { tipo: 'freccia', dir, colore: rossa ? '#E53935' : '#22A447' }, ms: 1100 }],
        atteso,
        regola,
        tipo: prec && prec.regola !== regola ? 'cambio' : 'ripeti',
        pausa: caso(250, 450),
      }
    },
    punti: { ok: 5, sbagliato: -10, mancata: -5 },
  },
  {
    id: 'nback',
    nome: 'Stessa alzata di prima',
    funzione: 'Memoria di lavoro',
    base: 'N-back, Kirchner 1958',
    campo: 'Ricordare a chi ha alzato l\u2019avversaria nelle ultime azioni per capire a chi alza adesso.',
    varianti: [{ id: 'zone', nome: 'Alzate' }, { id: 'lettere', nome: 'Lettere' }],
    variante: 'zone',
    testi: {
      zone: {
        regole: [
          'Ogni 1,8 secondi si accende la zona dove ha alzato l\u2019avversaria.',
          'Tocca UGUALE quando la zona è la stessa di DUE alzate prima (livello 2) o dell\u2019alzata appena prima (livello 1).',
          'Se la zona è diversa non toccare.',
        ],
        esempi: [
          { vista: { tipo: 'alzate', zone: [4, 2, 4] }, azione: 'Livello 2: UGUALE', ok: true },
          { vista: { tipo: 'alzate', zone: [4, 2, 3] }, azione: 'Non toccare', ok: false },
        ],
      },
      lettere: {
        regole: [
          'Compare una lettera ogni 1,8 secondi.',
          'Tocca UGUALE quando la lettera è la stessa di DUE lettere prima (livello 2) o di quella appena prima (livello 1).',
          'Se non è uguale, non toccare.',
        ],
        esempi: [
          { vista: { tipo: 'sequenza', testo: 'K  M  K' }, azione: 'Livello 2: UGUALE', ok: true },
          { vista: { tipo: 'sequenza', testo: 'K  M  T' }, azione: 'Non toccare', ok: false },
        ],
      },
    },
    regole: ['Tocca UGUALE quando la zona è la stessa di due alzate prima.'],
    esempi: [],
    spiegaLivelli: '1: uguale a quella appena prima. 2: uguale a due prima',
    durate: [1, 2, 3],
    durata: 2,
    livelli: [1, 2],
    livello: 2,
    input: 'tocco',
    etichettaTocco: 'UGUALE',
    fisso: true,
    // versione veloce: 400 ms di lettera + 1400 ms di schermo vuoto (nei protocolli classici 500 + 2000)
    prova: (prec, storia, livello, variante) => {
      const zone = variante === 'zone'
      const indietro = storia.length >= livello ? storia[storia.length - livello].lettera : null
      const bersaglio = indietro && Math.random() < 0.3
      const lettera = bersaglio ? indietro : pesca((zone ? ZONE_ALZATA : LETTERE).filter((l) => l !== indietro))
      return {
        fasi: [
          { vista: zone ? { tipo: 'zona', zona: lettera } : { tipo: 'lettera', testo: lettera }, ms: 400 },
          { vista: zone ? { tipo: 'zona', zona: null } : { tipo: 'vuoto' }, ms: 1400 },
        ],
        lettera,
        atteso: bersaglio ? 'tocco' : null,
        tipo: bersaglio ? 'bersaglio' : 'altro',
      }
    },
    punti: { ok: 10, inibito: 2, errore: -10, mancata: -10 },
  },
]

export const GIO = Object.fromEntries(GIOCHI.map((g) => [g.id, g]))

// Valuta una prova e restituisce esito e punti
export const BONUS_MAX = 20

// Valuta una prova: le risposte giuste valgono soprattutto per la velocità (fino a +20)
export function valuta(gioco, prova, risposta, combo) {
  const p = gioco.punti
  if (prova.atteso === null) {
    if (risposta) return { esito: 'errore', punti: p.errore, bonus: 0 }
    return { esito: 'inibito', punti: p.inibito, bonus: 0 }
  }
  if (!risposta) return { esito: 'mancata', punti: p.mancata, bonus: 0 }
  if (risposta.val !== prova.atteso) return { esito: 'sbagliato', punti: p.sbagliato ?? p.errore, bonus: 0 }
  const finestra = prova.fasi.reduce((a, f) => a + f.ms, 0)
  const quota = Math.max(0, Math.min(1, (finestra - risposta.rt) / (finestra - 150)))
  const bonus = Math.round(BONUS_MAX * quota * quota)
  const bonusCombo = Math.min(combo, 5) * 2
  return { esito: 'ok', punti: p.ok + bonus + bonusCombo, bonus }
}

const media = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null)

// Riepilogo finale per ogni gioco
export function riepilogo(gioco, prove) {
  const ok = prove.filter((x) => x.esito === 'ok' || x.esito === 'inibito').length
  const precisione = prove.length ? Math.round((ok / prove.length) * 100) : 0
  const rt = prove.filter((x) => x.esito === 'ok').map((x) => x.rt)
  const voci = [
    { nome: 'Precisione', valore: `${precisione}%` },
    { nome: 'Tempo medio', valore: rt.length ? `${media(rt)} ms` : '–' },
  ]
  const rtTipo = (t) => media(prove.filter((x) => x.esito === 'ok' && x.tipo === t).map((x) => x.rt))
  if (gioco.id === 'sart') {
    const tre = prove.filter((x) => x.tipo === 'nogo')
    voci.push({ nome: 'Toccato sul 3', valore: `${tre.filter((x) => x.esito === 'errore').length} su ${tre.length}` })
    voci.push({ nome: 'Numeri saltati', valore: String(prove.filter((x) => x.esito === 'mancata').length) })
  }
  if (gioco.id === 'flanker' || gioco.id === 'stroop') {
    const c = rtTipo('congruente'); const i = rtTipo('incongruente')
    voci.push({ nome: 'Errori', valore: String(prove.filter((x) => x.esito === 'sbagliato').length) })
    voci.push({ nome: 'Rallentamento quando c\u2019è il trucco', valore: c != null && i != null ? `${i - c} ms` : '–' })
  }
  if (gioco.id === 'cambio') {
    const r = rtTipo('ripeti'); const c = rtTipo('cambio')
    voci.push({ nome: 'Errori', valore: String(prove.filter((x) => x.esito === 'sbagliato').length) })
    voci.push({ nome: 'Rallentamento al cambio di colore', valore: r != null && c != null ? `${c - r} ms` : '–' })
  }
  if (gioco.id === 'rotazione') {
    voci.push({ nome: 'Rotazioni sbagliate', valore: `${prove.filter((x) => x.esito === 'sbagliato' || x.esito === 'mancata').length} su ${prove.length}` })
    let serie = 0, max = 0
    prove.forEach((x) => { serie = x.esito === 'ok' ? serie + 1 : 0; max = Math.max(max, serie) })
    voci.push({ nome: 'Rotazioni giuste di fila', valore: String(max) })
  }
  if (gioco.id === 'nback') {
    const b = prove.filter((x) => x.tipo === 'bersaglio')
    voci.push({ nome: 'Uguali presi', valore: `${b.filter((x) => x.esito === 'ok').length} su ${b.length}` })
    voci.push({ nome: 'Toccato per sbaglio', valore: String(prove.filter((x) => x.esito === 'errore').length) })
  }
  const okTutte = prove.filter((x) => x.esito === 'ok')
  if (okTutte.length) {
    const presi = okTutte.reduce((a, x) => a + (x.bonus || 0), 0)
    voci.push({ nome: 'Punti dalla velocità', valore: `${presi} su ${okTutte.length * BONUS_MAX} (${Math.round((presi / (okTutte.length * BONUS_MAX)) * 100)}%)` })
  }
  const stelle = precisione >= 95 ? 3 : precisione >= 85 ? 2 : precisione >= 70 ? 1 : 0
  return { precisione, stelle, voci }
}

// ---------- Analisi dei tempi di risposta ----------

const mediana = (a) => {
  if (!a.length) return null
  const s = [...a].sort((x, y) => x - y)
  const m = Math.floor(s.length / 2)
  return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2)
}
const giusta = (x) => x.esito === 'ok' || x.esito === 'inibito'
const sbagliata = (x) => x.esito === 'errore' || x.esito === 'sbagliato' || x.esito === 'mancata'
const conRt = (x) => x.esito === 'ok' && x.rt != null

// Nomi delle due condizioni confrontate in ogni gioco
export const CONDIZIONI = {
  flanker: [{ id: 'congruente', nome: 'Frecce tutte uguali' }, { id: 'incongruente', nome: 'Freccia di mezzo diversa' }],
  stroop: [{ id: 'congruente', nome: 'Parola e colore uguali' }, { id: 'incongruente', nome: 'Parola e colore diversi' }],
  cambio: [{ id: 'ripeti', nome: 'Stesso colore di prima' }, { id: 'cambio', nome: 'Colore cambiato' }],
  rotazione: [{ id: 'seconda', nome: 'Alzatrice in seconda linea' }, { id: 'prima', nome: 'Alzatrice in prima linea' }],
}

export function analisi(gioco, prove) {
  const n = prove.length
  const out = {}

  // 1. Andamento: primo terzo contro ultimo terzo della partita
  if (n >= 9) {
    const terzo = Math.floor(n / 3)
    const a = prove.slice(0, terzo)
    const b = prove.slice(n - terzo)
    const rtA = media(a.filter(conRt).map((x) => x.rt))
    const rtB = media(b.filter(conRt).map((x) => x.rt))
    const pA = Math.round((a.filter(giusta).length / a.length) * 100)
    const pB = Math.round((b.filter(giusta).length / b.length) * 100)
    const dRt = rtA != null && rtB != null ? rtB - rtA : null
    const dPerc = dRt != null ? Math.round((dRt / rtA) * 100) : null
    const dPrec = pB - pA
    let giudizio = 'stabile'
    if ((dPerc != null && dPerc >= 8) || dPrec <= -10) giudizio = 'calo'
    else if ((dPerc != null && dPerc <= -8 && dPrec > -5) || (dPrec >= 10 && (dPerc == null || dPerc < 8))) giudizio = 'miglioramento'
    const parti = []
    if (dPerc != null && Math.abs(dPerc) >= 8) parti.push(dPerc > 0 ? `i tempi sono saliti da ${rtA} a ${rtB} ms` : `i tempi sono scesi da ${rtA} a ${rtB} ms`)
    if (Math.abs(dPrec) >= 10) parti.push(dPrec < 0 ? `la precisione è scesa dal ${pA}% al ${pB}%` : `la precisione è salita dal ${pA}% al ${pB}%`)
    const testo = {
      calo: `Nell\u2019ultima parte ${parti.join(' e ')}: l\u2019attenzione è calata.`,
      miglioramento: `Nell\u2019ultima parte ${parti.join(' e ')}: è migliorata durante il gioco.`,
      stabile: `Ha tenuto lo stesso livello dall\u2019inizio alla fine (tempi ${rtA ?? '–'} → ${rtB ?? '–'} ms, precisione ${pA}% → ${pB}%).`,
    }[giudizio]
    // con poche risposte per parte il confronto non dice nulla
    const pochi = Math.min(a.filter(conRt).length, b.filter(conRt).length) < 4
    out.andamento = pochi
      ? { pochi, giudizio: 'stabile', testo: 'Troppo poche risposte per dire se c\u2019è un calo: fai una partita più lunga.', rtA: null, rtB: null, pA, pB }
      : { giudizio, testo, rtA, rtB, dRt, dPerc, pA, pB }
  }

  // 2. Dopo un errore: tempo della risposta giusta successiva
  const dopoErr = []
  const dopoOk = []
  let dopoErrGiuste = 0
  let dopoErrTot = 0
  for (let i = 1; i < n; i++) {
    const prima = prove[i - 1]
    const ora = prove[i]
    if (sbagliata(prima) && prima.esito !== 'mancata') {
      dopoErrTot++
      if (giusta(ora)) dopoErrGiuste++
      if (conRt(ora)) dopoErr.push(ora.rt)
    } else if (giusta(prima) && conRt(ora)) dopoOk.push(ora.rt)
  }
  if (dopoErr.length >= 2) {
    const e = media(dopoErr)
    const o = media(dopoOk)
    const diff = e - o
    const precDopo = Math.round((dopoErrGiuste / dopoErrTot) * 100)
    let testo
    if (diff >= 30) testo = `Dopo un errore rallenta di ${diff} ms: si riprende con prudenza, è la reazione normale.`
    else if (diff <= -30) testo = `Dopo un errore risponde ${-diff} ms più in fretta del solito: risponde di fretta${precDopo < 70 ? ', e infatti sbaglia ancora' : ''}.`
    else if (precDopo < 70) testo = 'Dopo un errore non rallenta e sbaglia ancora: rischia errori uno dopo l\u2019altro.'
    else testo = 'Dopo un errore riparte subito allo stesso ritmo senza perdere precisione.'
    out.dopoErrore = { dopoErrore: e, dopoGiusta: o, diff, precDopo, nErrori: dopoErrTot, testo }
  } else {
    out.dopoErrore = { testo: dopoErrTot ? 'Troppo pochi errori seguiti da una risposta per valutare.' : 'Nessun errore: niente da analizzare dopo gli errori.' }
  }

  // 3. SART: velocità nei numeri subito prima di toccare il 3
  if (gioco.id === 'sart') {
    const prima = []
    prove.forEach((x, i) => {
      if (x.tipo === 'nogo' && x.esito === 'errore') {
        prove.slice(Math.max(0, i - 4), i).filter(conRt).forEach((y) => prima.push(y.rt))
      }
    })
    const tutte = media(prove.filter(conRt).map((x) => x.rt))
    if (prima.length >= 2) {
      const m = media(prima)
      out.primaErrore = {
        media: m, generale: tutte, diff: m - tutte,
        testo: m < tutte - 15
          ? `Prima di toccare il 3 andava più veloce del solito (${m} ms contro ${tutte}): rispondeva senza guardare il numero.`
          : `Prima di toccare il 3 andava al ritmo solito (${m} ms contro ${tutte}).`,
      }
    }
  }

  // 4. Confronto tra condizioni (Stroop, Flanker, cambio di regola)
  const cond = CONDIZIONI[gioco.id]
  if (cond) {
    out.condizioni = cond.map((c) => {
      const tutte = prove.filter((x) => x.tipo === c.id)
      const rt = tutte.filter(conRt).map((x) => x.rt)
      return {
        ...c, n: tutte.length, media: media(rt), mediana: mediana(rt),
        errori: tutte.length ? Math.round((tutte.filter(sbagliata).length / tutte.length) * 100) : 0,
      }
    })
    const [c0, c1] = out.condizioni
    if (c0.media != null && c1.media != null) {
      const diff = c1.media - c0.media
      const perc = Math.round((diff / c0.media) * 100)
      out.effetto = {
        diff, perc,
        testo: gioco.id === 'rotazione'
          ? (Math.abs(diff) < 40 && Math.abs(c1.errori - c0.errori) < 10
            ? 'Riconosce la prima e la seconda linea con la stessa sicurezza.'
            : diff > 0 || c1.errori > c0.errori + 5
              ? `Fa più fatica quando l\u2019alzatrice è in prima linea (${c1.media} ms contro ${c0.media}, errori ${c1.errori}% contro ${c0.errori}%).`
              : `Fa più fatica quando l\u2019alzatrice è in seconda linea (${c0.media} ms contro ${c1.media}, errori ${c0.errori}% contro ${c1.errori}%).`)
          : gioco.id === 'cambio'
          ? (diff > 0
            ? `Quando il colore cambia ci mette ${diff} ms in più (+${perc}%)${c1.errori > c0.errori ? ` e sbaglia di più (${c1.errori}% contro ${c0.errori}%)` : ''}: più la differenza è piccola, più cambia regola in fretta.`
            : 'Il cambio di colore non la rallenta: passa da una regola all\u2019altra senza perdere tempo.')
          : (diff > 0
            ? `Con il trucco ci mette ${diff} ms in più (+${perc}%)${c1.errori > c0.errori ? ` e sbaglia di più (${c1.errori}% contro ${c0.errori}%)` : ''}. Più la differenza è piccola, più è brava a ignorare l\u2019informazione che inganna.`
            : `Nessun rallentamento con il trucco${c1.errori > c0.errori + 5 ? `, ma sbaglia di più (${c1.errori}% contro ${c0.errori}%): risponde veloce a costo della precisione` : ': ignora bene l\u2019informazione che inganna'}.`),
      }
    }
    // Stroop e Flanker: il trucco pesa meno se anche la prova prima aveva il trucco?
    if (gioco.id === 'stroop' || gioco.id === 'flanker') {
      const dopoC = []; const dopoI = []
      for (let i = 1; i < n; i++) {
        const x = prove[i]
        if (x.tipo !== 'incongruente' || !conRt(x)) continue
        if (prove[i - 1].tipo === 'congruente') dopoC.push(x.rt)
        else dopoI.push(x.rt)
      }
      if (dopoC.length >= 3 && dopoI.length >= 3) {
        const a = media(dopoC); const b = media(dopoI)
        out.sequenza = {
          dopoFacile: a, dopoTrucco: b,
          testo: b < a - 15
            ? `Quando il trucco arriva due volte di fila, la seconda è più veloce (${b} ms contro ${a}): si adatta e alza il controllo.`
            : `Il trucco pesa allo stesso modo anche quando arriva due volte di fila (${b} ms contro ${a}).`,
        }
      }
    }
  }
  return out
}

// Giochi con una schermata propria (stanno in componenti separati)
export const SPECIALI = [
  {
    id: 'segui', nome: 'Segui le attaccanti', funzione: 'Attenzione divisa', base: 'Multiple Object Tracking, Pylyshyn e Storm 1988', minuti: '1-2 min',
    breve: 'Tieni d\u2019occhio 2, 3 o 4 giocatrici mentre tutte si muovono.',
  },
  {
    id: 'sfida', nome: 'Sfida a muro in due', funzione: 'Reazione e controllo', minuti: 'set a 11',
    breve: 'Due giocatrici, un telefono in mezzo. Tocca per prima il posto dove arriva la palla.',
  },
]
export const SPE = Object.fromEntries(SPECIALI.map((g) => [g.id, g]))
