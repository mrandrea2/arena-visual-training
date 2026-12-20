import { useEffect, useRef, useState } from 'react'
import { DEFAULT, MODI, GRUPPI, VELOCI, PALLAVOLO, MOD, problema } from './data.js'
import { GIOCHI, GIO } from './giochi.js'
import Gioco from './components/Gioco.jsx'
import { creaMotore } from './motore.js'
import { sbloccaAudio, impostaVolume, zittisci } from './audio.js'
import Impostazioni from './components/Impostazioni.jsx'
import Esecuzione from './components/Esecuzione.jsx'
import Risultati from './components/Risultati.jsx'
import { Freccia, Forma } from './components/Stimolo.jsx'

// Tutto resta solo in memoria: niente localStorage, niente server.

function IconaModo({ id }) {
  const s = 30
  switch (id) {
    case 'colori': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><circle cx="10" cy="11" r="7" fill="#E53935" /><circle cx="20" cy="11" r="7" fill="#FFD200" opacity=".95" /><circle cx="15" cy="20" r="7" fill="#1E5BC6" opacity=".95" /></svg>
    )
    case 'mix': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><circle cx="8" cy="9" r="6" fill="#E53935" /><g transform="translate(15 2) scale(.13)"><polygon points="50,2 98,52 70,52 70,98 30,98 30,52 2,52" fill="#FFD200" /></g><text x="4" y="28" fontSize="12" fontWeight="800" fill="#fff" fontFamily="inherit">3</text><rect x="17" y="18" width="10" height="10" fill="#1E5BC6" /></svg>
    )
    case 'frecce': return <Freccia ang={45} colore="#FFD200" size={s} />
    case 'zone': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><rect x="3" y="4" width="24" height="23" fill="none" stroke="#fff" strokeWidth="2" /><line x1="3" y1="12" x2="27" y2="12" stroke="#fff" strokeWidth="1.5" /><rect x="19" y="12.8" width="7.2" height="13.4" fill="#FFD200" /><rect x="1" y="2" width="28" height="2" fill="#fff" /></svg>
    )
    case 'simboli': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><text x="2" y="23" fontSize="20" fontWeight="800" fill="#fff" fontFamily="inherit">4</text><g transform="translate(14 8) scale(.15)"><polygon points="50,6 95,90 5,90" fill="#FFD200" /></g></svg>
    )
    case 'gonogo': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><circle cx="9" cy="15" r="7" fill="#22A447" /><circle cx="21" cy="15" r="7" fill="#E53935" /></svg>
    )
    case 'stroop': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><text x="2" y="21" fontSize="17" fontWeight="900" fill="#29B6F6" fontFamily="inherit">A</text><text x="15" y="21" fontSize="17" fontWeight="900" fill="#E53935" fontFamily="inherit">a</text></svg>
    )
    case 'periferica': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><rect x="2" y="2" width="26" height="26" rx="4" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1.5" /><path d="M15 11v8M11 15h8" stroke="#fff" strokeWidth="2" /><circle cx="6" cy="7" r="3" fill="#FFD200" /><circle cx="24" cy="23" r="3" fill="#E53935" /></svg>
    )
    case 'memoria': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><text x="2" y="20" fontSize="12" fontWeight="800" fill="#fff" fontFamily="inherit">1</text><text x="11" y="20" fontSize="12" fontWeight="800" fill="#FFD200" fontFamily="inherit">2</text><text x="20" y="20" fontSize="12" fontWeight="800" fill="#fff" fontFamily="inherit">3</text></svg>
    )
    case 'audio': return (
      <svg viewBox="0 0 24 24" width={s} height={s}><path fill="#FFD200" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" /></svg>
    )
    default: return <Forma id="cerchio" colore="#fff" size={s} />
  }
}

function Firma() {
  return <footer className="firma">Creato da Andrea Bertelli</footer>
}

const virgola = (v) => String(v).replace('.', ',')
const tempiPronti = (i) => `Serie ${i.durataSerie}" · uno stimolo ogni ${virgola(Math.round((i.durata + (i.intMin + i.intMax) / 2) * 10) / 10)}" circa (visibile ${virgola(i.durata)}") · ${i.serie} serie · pausa ${i.recupero}"`

function CardPronta({ voce, onVia, onModifica }) {
  return (
    <div className="pronta">
      <button type="button" className="pronta-via" onClick={onVia}>
        <span className="preset-icona"><IconaModo id={voce.imp.modo} /></span>
        <span className="preset-testo">
          <span className="preset-nome">{voce.nome}</span>
          <span className="preset-desc">{voce.desc}</span>
          <span className="preset-tempi">{tempiPronti(voce.imp)}</span>
        </span>
        <span className="play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M7 5v14l12-7z" /></svg>
        </span>
      </button>
      <button type="button" className="pronta-modifica" onClick={onModifica}>Modifica tempi e opzioni</button>
    </div>
  )
}

function CardImposta({ voce, onClick }) {
  return (
    <button type="button" className="preset-card" onClick={onClick}>
      <span className="preset-icona"><IconaModo id={voce.imp.modo} /></span>
      <span className="preset-testo">
        {voce.funzione && <span className="card-tag">{voce.funzione}</span>}
        <span className="preset-nome">{voce.nome}</span>
        <span className="preset-desc">{voce.desc}</span>
        {voce.perche && <span className="preset-perche">{voce.perche}</span>}
      </span>
      <span className="imposta">Imposta ›</span>
    </button>
  )
}

function Blocco({ n, titolo, sotto, children }) {
  return (
    <section className="blocco">
      <div className="blocco-testa">
        <span className="blocco-n">{n}</span>
        <div>
          <h2>{titolo}</h2>
          {sotto && <p>{sotto}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

function Home({ onVia, onApri, onModo, onGioco, record }) {
  return (
    <div className="pagina home">
      <header className="testata">
        <div className="logo-box"><img src="/logo-arena.png" alt="Arena Volley Team Verona" /></div>
        <div>
          <div className="sopratitolo">Pallavolo</div>
          <h1>Visual Training</h1>
          <p className="sottotitolo">Stimoli visivi e sonori per reattività, lettura e decisione</p>
        </div>
      </header>

      <Blocco n="1" titolo="Pronti all'uso" sotto="Tocca il tasto giallo e parte: 3 secondi per prepararsi.">
        <div className="preset">
          {VELOCI.map((p) => <CardPronta key={p.id} voce={p} onVia={() => onVia(p)} onModifica={() => onApri(p)} />)}
        </div>
      </Blocco>

      <Blocco n="2" titolo="Il tuo mix" sotto="Scegli tu gli stimoli e i tempi: parti da una proposta e la cambi come vuoi.">
        <button type="button" className="modo-card mix-card" onClick={() => onModo('mix')}>
          <IconaModo id="mix" />
          <span className="modo-nome">{MOD.mix.nome}</span>
          <span className="modo-desc">Frecce, colori, numeri, zone, Go/No-Go, Stroop, periferica: mescola quelli che vuoi nello stesso esercizio.</span>
        </button>
        <details className="solo-tipo">
          <summary>Oppure un solo tipo di stimolo</summary>
        {GRUPPI.map((g) => (
          <div key={g.id} className="gruppo">
            <h3>{g.nome}</h3>
            <div className="modi">
              {MODI.filter((m) => m.gruppo === g.id).map((m) => (
                <button key={m.id} type="button" className="modo-card" onClick={() => onModo(m.id)}>
                  <IconaModo id={m.id} />
                  <span className="modo-nome">{m.nome}</span>
                  <span className="modo-desc">{m.desc}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        </details>
      </Blocco>

      <Blocco n="3" titolo="Funzioni cognitive" sotto="Giochi da fare da fermi, col telefono in mano: 1-2 minuti, con punteggio.">
        <div className="spiega">
          <p>Non allenano le gambe ma la testa: quello che fa decidere bene e in fretta in partita.</p>
          <ul className="spiega-lista">
            <li><b>Attenzione</b>: guardare la cosa giusta al momento giusto e restare concentrate fino alla fine dell'azione.</li>
            <li><b>Controllo</b>: non farsi ingannare dalla finta e fermare un movimento già partito.</li>
            <li><b>Flessibilità</b>: cambiare piano in un attimo, come quando la palla tocca il muro o il nastro.</li>
            <li><b>Memoria di lavoro</b>: tenere in testa la chiamata dell'alzatrice e la rotazione avversaria.</li>
          </ul>
          <p className="tenue">Ogni gioco è la versione breve di un test usato nella ricerca. Rendono di più a testa fresca.</p>
        </div>
        <div className="preset">
          {GIOCHI.map((g) => (
            <button key={g.id} type="button" className="preset-card" onClick={() => onGioco(g.id)}>
              <span className="preset-testo">
                <span className="card-tag">{g.funzione}</span>
                <span className="preset-nome">{g.nome}</span>
                <span className="preset-desc">{g.regole[g.regole.length - 1]}</span>
                <span className="preset-tempi">{g.durata} min · {g.base.split(' · ')[0]}{record[g.id] != null ? ` · record di oggi ${record[g.id]}` : ''}</span>
              </span>
              <span className="imposta">Gioca ›</span>
            </button>
          ))}
        </div>
      </Blocco>

      <Blocco n="4" titolo="Esercizi di pallavolo" sotto="Apri, controlla la proposta di impostazioni e avvia.">
        <div className="preset">
          {PALLAVOLO.map((p) => <CardImposta key={p.id} voce={p} onClick={() => onApri(p)} />)}
        </div>
      </Blocco>


      <p className="nota centro">Non viene salvato nulla: impostazioni e risultati si cancellano chiudendo l'app.</p>
      <Firma />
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
  const [imp, setImp] = useState(DEFAULT)
  const [voce, setVoce] = useState({ nome: '' })
  const [stato, setStato] = useState(null)
  const [ris, setRis] = useState(null)
  const motore = useRef(null)
  const riavvio = useRef(false)
  const wake = useRef(null)
  const [gioco, setGioco] = useState(null)
  const [record, setRecord] = useState({}) // solo in memoria

  const set = (patch) => setImp((p) => ({ ...p, ...patch }))

  useEffect(() => { window.scrollTo(0, 0) }, [schermata])

  // tasto indietro del telefono
  useEffect(() => {
    const onPop = () => {
      if (schermata === 'run') { motore.current?.ferma(); return }
      if (schermata !== 'home') setSchermata('home')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [schermata])

  const daVoce = (p) => ({ ...DEFAULT, ...p.imp, azioni: { ...(p.imp.azioni || {}) } })

  const apri = (p) => {
    setImp(daVoce(p))
    setVoce({ ...p, proposta: true })
    window.history.pushState({ s: 'setup' }, '')
    setSchermata('setup')
  }
  const apriModo = (id) => {
    const extra = id === 'audio' ? { suono: 'voce', direzioni: ['sx', 'dx', 'su', 'giu'] } : {}
    if (id === 'gonogo') extra.azioni = { verde: 'VAI', rosso: 'FERMA' }
    if (id === 'memoria') extra.zone = [1, 2, 3, 4, 5, 6]
    // proposta di partenza per ogni modalità
    const tempi = { durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2, serie: 3, recupero: 30 }
    if (id === 'audio') tempi.intMax = 2.5
    if (id === 'memoria') Object.assign(tempi, { esecuzione: 6, memoriaLung: 3 })
    if (id === 'mix') Object.assign(extra, { mixTipi: ['frecce', 'colori', 'simboli'], mostraAzione: false })
    setImp({ ...DEFAULT, modo: id, ...tempi, ...extra })
    setVoce({ nome: MOD[id].nome, proposta: true })
    window.history.pushState({ s: 'setup' }, '')
    setSchermata('setup')
  }
  const apriGioco = (id) => {
    setGioco(id)
    window.history.pushState({ s: 'gioco' }, '')
    setSchermata('gioco')
  }
  // link dall'app delle schede: ?modo=colori apre direttamente la modalità (poi si preme Avvia), ?gioco=<id> un gioco
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search)
      const m = q.get('modo'), g = q.get('gioco')
      if (m || g) window.history.replaceState(null, '', window.location.pathname)
      if (m && MOD[m]) apriModo(m)
      else if (g && GIO[g]) apriGioco(g)
    } catch (e) { /* link non valido: resta la home */ }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const salvaRecord = (id, punti) => setRecord((r) => ({ ...r, [id]: Math.max(r[id] ?? -Infinity, punti) }))

  const via = (p) => {
    const i = daVoce(p)
    setImp(i)
    setVoce(p)
    avvia(i)
  }

  async function bloccaSchermo() {
    try { if ('wakeLock' in navigator) wake.current = await navigator.wakeLock.request('screen') } catch (e) { /* niente */ }
  }
  useEffect(() => {
    const vis = () => { if (document.visibilityState === 'visible' && schermata === 'run') bloccaSchermo() }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [schermata])

  async function avvia(daUsare) {
    const finale = pulisci(daUsare || imp)
    if (problema(finale)) return
    setImp(finale)
    impostaVolume(finale.volume)
    sbloccaAudio()
    if (finale.schermoIntero && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }) } catch (e) { /* non supportato */ }
    }
    bloccaSchermo()
    window.history.pushState({ s: 'run' }, '')
    setSchermata('run')
    let r
    do {
      riavvio.current = false
      setStato({ fase: 'pronto', serie: 1, indice: 0 })
      const m = creaMotore(finale, setStato)
      motore.current = m
      r = await m.avvia()
    } while (riavvio.current)
    motore.current = null
    try { await wake.current?.release() } catch (e) { /* niente */ }
    wake.current = null
    if (document.fullscreenElement) { try { await document.exitFullscreen() } catch (e) { /* niente */ } }
    zittisci()
    setRis(r)
    setSchermata('fine')
  }

  const ricomincia = () => { riavvio.current = true; motore.current?.ferma() }

  return (
    <>
      {schermata === 'home' && <Home onVia={via} onApri={apri} onModo={apriModo} onGioco={apriGioco} record={record} />}
      {schermata === 'gioco' && gioco && (
        <Gioco key={gioco} gioco={GIO[gioco]} record={record[gioco]} onRecord={salvaRecord} onEsci={() => setSchermata('home')} />
      )}
      {schermata === 'setup' && (
        <Impostazioni imp={imp} set={set} voce={voce} onIndietro={() => window.history.back()} onAvvia={() => avvia()} />
      )}
      {schermata === 'run' && (
        <Esecuzione stato={stato} imp={imp}
          onTocco={() => motore.current?.tocca()}
          onPausa={() => motore.current?.pausa()}
          onRiprendi={() => motore.current?.riprendi()}
          onRiavvia={ricomincia}
          onStop={() => motore.current?.ferma()} />
      )}
      {schermata === 'fine' && ris && (
        <>
          <Risultati ris={ris} titolo={voce.nome}
            onRipeti={() => avvia()}
            onModifica={() => { setRis(null); setSchermata('setup') }}
            onHome={() => { setRis(null); setSchermata('home') }} />
          <Firma />
        </>
      )}
    </>
  )
}
