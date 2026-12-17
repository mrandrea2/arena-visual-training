import { COL, DIR, GRUPPI_FRECCE, durataEvento } from './data.js'
import * as audio from './audio.js'

const caso = (a, b) => a + Math.random() * (b - a)
const pesca = (arr) => arr[Math.floor(Math.random() * arr.length)]

function scegli(arr, evita) {
  const pool = arr.length > 1 && evita != null ? arr.filter((x) => x !== evita) : arr
  return pesca(pool)
}

function elementi(imp, tipo) {
  if (tipo === 'frecce') return (GRUPPI_FRECCE.find((g) => g.id === imp.frecce) || GRUPPI_FRECCE[0]).dirs
  if (tipo === 'numeri') return Array.from({ length: imp.numMax }, (_, i) => String(i + 1))
  return imp.colori
}

function stimoloDi(tipo, v) {
  if (tipo === 'frecce') return { tipo, key: 'f' + v, ang: DIR[v].ang, nome: DIR[v].nome, parlato: DIR[v].nome, colore: '#FFD200' }
  if (tipo === 'numeri') return { tipo, key: 'n' + v, testo: v, nome: v, parlato: v }
  const c = COL[v]
  return { tipo, key: 'c' + v, colore: c.hex, testoColore: c.testo, nome: c.nome, parlato: c.nome }
}

export function generaStimolo(imp, prec) {
  if (imp.tipo === 'gonogo' && Math.random() * 100 < imp.nogoPerc) {
    return { tipo: 'colori', key: 'nogo' + Math.random(), colore: COL.rosso.hex, testoColore: '#fff', nome: 'Rosso · ferma', parlato: 'ferma', nogo: true }
  }
  const tipo = pesca(imp.stimoli)
  const v = scegli(elementi(imp, tipo), prec?.tipo === tipo ? prec.valore : null)
  const st = { ...stimoloDi(tipo, v), valore: v }
  if (imp.tipo === 'inverso' && tipo === 'frecce') {
    if (Math.random() * 100 < imp.inversoPerc) {
      st.colore = '#E53935'
      st.inverso = true
      st.nome = `${st.nome} (al contrario)`
      st.parlato = `contrario, ${st.parlato}`
    } else {
      st.colore = '#FFFFFF'
    }
  }
  return st
}

// Istanti (in ms dall'inizio della serie) in cui parte ogni stimolo:
// la serie è divisa in parti uguali e lo stimolo cade a caso dentro ognuna.
function programma(imp) {
  const D = imp.durata * 1000
  const n = imp.perSerie
  const ev = durataEvento(imp) * 1000
  const fetta = D / n
  const tempi = []
  for (let i = 0; i < n; i++) {
    const inizio = i * fetta
    if (imp.tipo === 'memoria') { tempi.push(inizio + 300); continue }
    const margine = Math.max(0, fetta - ev - 400)
    tempi.push(inizio + 300 + caso(0, margine))
  }
  return tempi
}

export function creaMotore(imp, aggiorna) {
  let stop = false
  let pausa = false
  let vista = { fase: 'pronto', serie: 1 }
  let orologio = 0 // ms di serie passati (fermo in pausa)
  let fineSerie = 0
  let ultimoSecondo = null
  const fatti = []
  const voce = imp.segnale !== 'visivo'

  const mostra = (patch) => { vista = { ...vista, ...patch }; aggiorna(vista) }

  function attendi(ms) {
    return new Promise((res, rej) => {
      let rimasto = ms
      let ultimo = performance.now()
      const giro = () => {
        if (stop) return rej(new Error('stop'))
        const ora = performance.now()
        const d = ora - ultimo
        ultimo = ora
        if (!pausa) {
          rimasto -= d
          orologio += d
          if (fineSerie) {
            const sec = Math.max(0, Math.ceil((fineSerie - orologio) / 1000))
            if (sec !== ultimoSecondo) { ultimoSecondo = sec; mostra({ restante: sec }) }
          }
        }
        if (rimasto <= 0) return res()
        setTimeout(giro, Math.min(rimasto, 20))
      }
      setTimeout(giro, Math.min(Math.max(ms, 0), 20))
    })
  }
  const attendiFino = (t) => attendi(Math.max(0, t - orologio))

  function segnala(st) {
    if (voce) audio.parla(st.parlato)
  }

  async function avvia() {
    try {
      for (let n = 3; n >= 1; n--) {
        mostra({ fase: 'conto', valore: n })
        audio.bipConto(n === 1)
        await attendi(1000)
      }
      let prec = null
      for (let s = 1; s <= imp.serie; s++) {
        orologio = 0
        fineSerie = imp.durata * 1000
        ultimoSecondo = null
        mostra({ fase: 'attesa', serie: s, indice: 0, stimolo: null, restante: imp.durata })
        const tempi = programma(imp)
        for (let i = 0; i < tempi.length; i++) {
          await attendiFino(tempi[i])
          if (imp.tipo === 'memoria') {
            const seq = []
            for (let q = 0; q < imp.memLung; q++) { const st = generaStimolo(imp, prec); seq.push(st); prec = st }
            for (let q = 0; q < seq.length; q++) {
              mostra({ fase: 'stimolo', stimolo: seq[q], indice: i + 1, sequenza: `${q + 1} / ${seq.length}` })
              segnala(seq[q])
              await attendi(imp.comparsa * 1000)
              mostra({ fase: 'attesa', stimolo: null, sequenza: null })
              await attendi(300)
            }
            mostra({ fase: 'vai' })
            audio.via()
            fatti.push({ serie: s, nome: seq.map((x) => x.nome).join(' → ') })
          } else {
            const st = generaStimolo(imp, prec)
            prec = st
            mostra({ fase: 'stimolo', stimolo: st, indice: i + 1 })
            segnala(st)
            fatti.push({ serie: s, nome: st.nome })
            await attendi(imp.comparsa * 1000)
            mostra({ fase: 'attesa', stimolo: null })
          }
        }
        await attendiFino(fineSerie)
        fineSerie = 0
        audio.fischio()
        if (s < imp.serie) {
          mostra({ fase: 'pausa', stimolo: null })
          for (let t = imp.pausa; t >= 1; t--) {
            mostra({ valore: t, prossima: s + 1 })
            if (t <= 3) audio.bipConto(t === 1)
            await attendi(1000)
          }
        }
      }
      return fine(true)
    } catch (e) {
      return fine(false)
    }
  }

  function fine(completato) {
    audio.zittisci()
    return { completato, fatti, imp }
  }

  return {
    avvia,
    ferma: () => { stop = true },
    pausa: () => { pausa = true; audio.zittisci(); mostra({ inPausa: true }) },
    riprendi: () => { pausa = false; mostra({ inPausa: false }) },
  }
}
