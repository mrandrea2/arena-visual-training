import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DEFAULT, MOD, problema } from './data.js'
import { GIO, SPE } from './giochi.js'
import { FON, FONDAMENTALI, LET } from './letture.js'
import { RUO } from './azione.js'
import Gioco from './components/Gioco.jsx'
import Segui from './components/Segui.jsx'
import Sfida from './components/Sfida.jsx'
import Lettura from './components/Lettura.jsx'
import Azione from './components/Azione.jsx'
import { creaMotore } from './motore.js'
import { schermoAcceso, aTuttoSchermo } from './orologio.js'
import { sbloccaAudio, impostaVolume, zittisci } from './audio.js'
import Impostazioni from './components/Impostazioni.jsx'
import Esecuzione from './components/Esecuzione.jsx'
import Risultati from './components/Risultati.jsx'
import { Rete, Firma } from './components/Base.jsx'
import { SCHEDE, Pronti, Mix, Cognitivi, Pallavolo } from './components/Schede.jsx'

// Tutto resta solo in memoria: niente localStorage, niente server.

// Dentro l'app delle schede (iframe) le quattro schede stanno in alto, per non avere due barre in basso.
const incorporata = (() => { try { return window.self !== window.top } catch (e) { return true } })()

function Home({ scheda, setScheda, children }) {
  return (
    <div className={`home ${incorporata ? 'incorporata' : ''}`}>
      <header className="testata">
        <div className="testata-dentro">
          <div className="logo-box"><img src="/logo-arena.png" alt="Arena Volley Team Verona" width="58" height="58" /></div>
          <div>
            <h1>Visual Training</h1>
            <p>Per la pallavolo</p>
          </div>
        </div>
        <Rete />
      </header>
      <nav className="schede" aria-label="Sezioni">
        {SCHEDE.map((s) => (
          <button key={s.id} type="button" className={scheda === s.id ? 'attiva' : ''} aria-current={scheda === s.id ? 'page' : undefined} onClick={() => setScheda(s.id)}>
            {s.icona}<span>{s.nome}</span>
          </button>
        ))}
      </nav>
      <main className="pagina scheda" key={scheda}>
        {children}
        <p className="nota centro">Non viene salvato nulla: impostazioni e risultati si cancellano chiudendo l’app.</p>
        <Firma />
      </main>
    </div>
  )
}

function pulisci(imp) {
  const p = { ...imp }
  if (p.sfondo === 'chiaro') {
    const s = p.stroopColori.filter((c) => c !== 'bianco')
    if (s.length >= 3) p.stroopColori = s
  }
  if (p.modo === 'audio' && !['toni', 'voce', 'voce_beep'].includes(p.suono)) p.suono = 'voce'
  if (p.modo === 'memoria') p.risposta = 'nessuna'
  return p
}

export default function App() {
  const [schermata, setSchermata] = useState('home')
  const [scheda, setSchedaStato] = useState('pronti')
  const [imp, setImp] = useState(DEFAULT)
  const [voce, setVoce] = useState({ nome: '' })
  const [stato, setStato] = useState(null)
  const [ris, setRis] = useState(null)
  const [aperto, setAperto] = useState(null) // gioco, lettura o ruolo aperto
  const [record, setRecord] = useState({}) // solo in memoria
  const motore = useRef(null)
  const riavvio = useRef(false)
  const altezza = useRef({}) // dove eri arrivata in ogni scheda

  const set = (patch) => setImp((p) => ({ ...p, ...patch }))

  // tornando alla home si ritrova lo stesso punto della scheda
  useLayoutEffect(() => { window.scrollTo(0, schermata === 'home' ? altezza.current[scheda] || 0 : 0) }, [schermata]) // eslint-disable-line react-hooks/exhaustive-deps
  const setScheda = (s) => { altezza.current = {}; setSchedaStato(s); window.scrollTo(0, 0) }

  const vai = (dove) => {
    if (schermata === 'home') altezza.current[scheda] = window.scrollY
    window.history.pushState({ s: dove }, '')
    setSchermata(dove)
  }
  const indietro = () => { if (window.history.state?.s) window.history.back(); else setSchermata('home') }

  // tasto indietro del telefono
  useEffect(() => {
    const onPop = () => {
      if (schermata === 'run') { motore.current?.ferma(); return }
      if (schermata !== 'home') { aTuttoSchermo(false); setSchermata('home') }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [schermata])

  const daVoce = (p) => ({ ...DEFAULT, ...p.imp, azioni: { ...(p.imp.azioni || {}) } })

  const apri = (p) => {
    setImp(daVoce(p))
    setVoce({ ...p, proposta: true })
    vai('setup')
  }
  const apriModo = (id, tipi) => {
    const extra = id === 'audio' ? { suono: 'voce', direzioni: ['sx', 'dx', 'su', 'giu'] } : {}
    if (id === 'gonogo') extra.azioni = { verde: 'VAI', rosso: 'FERMA' }
    if (id === 'memoria') extra.zone = [1, 2, 3, 4, 5, 6]
    // proposta di partenza per ogni modalità
    const tempi = { durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2, serie: 3, recupero: 30 }
    if (id === 'audio') tempi.intMax = 2.5
    if (id === 'gesti') Object.assign(tempi, { intMin: 1.2, intMax: 2 })
    if (id === 'memoria') Object.assign(tempi, { esecuzione: 6, memoriaLung: 3 })
    if (id === 'mix') Object.assign(extra, { mixTipi: tipi?.length > 1 ? tipi : ['frecce', 'colori', 'simboli'], mostraAzione: false })
    setImp({ ...DEFAULT, modo: id, ...tempi, ...extra })
    setVoce({ nome: id === 'mix' ? 'Il tuo mix' : MOD[id].nome, desc: id === 'mix' ? null : MOD[id].desc, proposta: true })
    vai('setup')
  }
  const apriGioco = (id) => { setAperto(id); vai('gioco') }
  const apriLettura = (fond, quale) => { setAperto({ fond, quale }); vai('lettura') }
  const apriRuolo = (id) => { setAperto(id); vai('azione') }

  // link dall'app delle schede: ?modo=colori, ?gioco=stroop, ?lettura=muro, ?ruolo=centrale, ?scheda=pallavolo
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search)
      const [m, g, l, r, s] = ['modo', 'gioco', 'lettura', 'ruolo', 'scheda'].map((k) => q.get(k))
      if (m || g || l || r || s) window.history.replaceState(null, '', window.location.pathname)
      if (m && MOD[m]) { setSchedaStato('mix'); apriModo(m) }
      else if (g && (GIO[g] || SPE[g])) { setSchedaStato('cognitivi'); apriGioco(g) }
      else if (l && LET[l]) { setSchedaStato('pallavolo'); apriLettura(FONDAMENTALI.find((f) => f.letture.includes(l)).id, l) }
      else if (r && RUO[r]) { setSchedaStato('pallavolo'); apriRuolo(r) }
      else if (s && SCHEDE.some((x) => x.id === s)) setSchedaStato(s)
    } catch (e) { /* link non valido: resta la home */ }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const salvaRecord = (id, punti) => setRecord((r) => ({ ...r, [id]: Math.max(r[id] ?? -Infinity, punti) }))

  const via = (p) => {
    const i = daVoce(p)
    setImp(i)
    setVoce(p)
    avvia(i)
  }

  async function avvia(daUsare) {
    const finale = pulisci(daUsare || imp)
    if (problema(finale)) return
    setImp(finale)
    impostaVolume(finale.volume)
    sbloccaAudio()
    if (finale.schermoIntero) await aTuttoSchermo(true)
    const spegni = schermoAcceso()
    vai('run')
    let r
    do {
      riavvio.current = false
      setStato({ fase: 'pronto', serie: 1, indice: 0 })
      const m = creaMotore(finale, setStato)
      motore.current = m
      r = await m.avvia()
    } while (riavvio.current)
    motore.current = null
    spegni()
    await aTuttoSchermo(false)
    zittisci()
    setRis(r)
    setSchermata('fine')
  }

  const ricomincia = () => { riavvio.current = true; motore.current?.ferma() }

  return (
    <>
      {schermata === 'home' && (
        <Home scheda={scheda} setScheda={setScheda}>
          {scheda === 'pronti' && <Pronti onVia={via} onModifica={apri} />}
          {scheda === 'mix' && <Mix onApri={apriModo} />}
          {scheda === 'cognitivi' && <Cognitivi onGioco={apriGioco} record={record} />}
          {scheda === 'pallavolo' && <Pallavolo onLettura={apriLettura} onRuolo={apriRuolo} onEsercizio={apri} />}
        </Home>
      )}
      {schermata === 'gioco' && GIO[aperto] && <Gioco key={aperto} gioco={GIO[aperto]} record={record[aperto]} onRecord={salvaRecord} onEsci={indietro} />}
      {schermata === 'gioco' && aperto === 'segui' && <Segui record={record.segui} onRecord={salvaRecord} onEsci={indietro} />}
      {schermata === 'gioco' && aperto === 'sfida' && <Sfida onEsci={indietro} />}
      {schermata === 'lettura' && <Lettura key={aperto.fond} fondamentale={FON[aperto.fond]} iniziale={aperto.quale} record={record} onRecord={salvaRecord} onEsci={indietro} />}
      {schermata === 'azione' && <Azione key={aperto} ruolo={RUO[aperto]} onEsci={indietro} />}
      {schermata === 'setup' && <Impostazioni imp={imp} set={set} voce={voce} onIndietro={indietro} onAvvia={() => avvia()} />}
      {schermata === 'run' && (
        <Esecuzione stato={stato} imp={imp}
          onTocco={() => motore.current?.tocca()}
          onPausa={() => motore.current?.pausa()}
          onRiprendi={() => motore.current?.riprendi()}
          onRiavvia={ricomincia}
          onStop={() => motore.current?.ferma()} />
      )}
      {schermata === 'fine' && ris && (
        <Risultati ris={ris} titolo={voce.nome}
          onRipeti={() => avvia()}
          onModifica={() => { setRis(null); setSchermata('setup') }}
          onHome={() => { setRis(null); setSchermata('home') }} />
      )}
    </>
  )
}
