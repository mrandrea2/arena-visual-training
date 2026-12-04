import { useEffect, useRef, useState } from 'react'
import { DEFAULT, MODI, PRESET, MOD } from './data.js'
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

function Home({ onPreset, onModo }) {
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

      <section className="sezione">
        <h2>Allenamenti pronti</h2>
        <div className="preset">
          {PRESET.map((p) => (
            <button key={p.id} type="button" className="preset-card" onClick={() => onPreset(p)}>
              <span className="preset-icona"><IconaModo id={p.imp.modo} /></span>
              <span className="preset-testo">
                <span className="preset-nome">{p.nome}</span>
                <span className="preset-desc">{p.desc}</span>
              </span>
              <span className="freccina">›</span>
            </button>
          ))}
        </div>
      </section>

      <section className="sezione">
        <h2>Crea il tuo</h2>
        <div className="modi">
          {MODI.map((m) => (
            <button key={m.id} type="button" className="modo-card" onClick={() => onModo(m.id)}>
              <IconaModo id={m.id} />
              <span className="modo-nome">{m.nome}</span>
              <span className="modo-desc">{m.desc}</span>
            </button>
          ))}
        </div>
      </section>

      <p className="nota centro">Impostazioni e risultati restano solo sul telefono finché l'app è aperta: non viene salvato nulla.</p>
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
  if (p.intMin > p.intMax) p.intMin = p.intMax
  return p
}

export default function App() {
  const [schermata, setSchermata] = useState('home')
  const [imp, setImp] = useState(DEFAULT)
  const [titolo, setTitolo] = useState('')
  const [stato, setStato] = useState(null)
  const [ris, setRis] = useState(null)
  const motore = useRef(null)
  const wake = useRef(null)
  const scrollSetup = useRef(0)

  const set = (patch) => setImp((p) => ({ ...p, ...patch }))

  useEffect(() => { window.scrollTo(0, schermata === 'setup' ? scrollSetup.current : 0) }, [schermata])

  // tasto indietro del telefono
  useEffect(() => {
    const onPop = () => {
      if (schermata === 'run') { motore.current?.ferma(); return }
      if (schermata === 'setup' || schermata === 'fine') setSchermata('home')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [schermata])

  const vai = (s) => {
    if (s !== 'home') window.history.pushState({ s }, '')
    setSchermata(s)
  }

  const apriPreset = (p) => {
    setImp({ ...DEFAULT, ...p.imp, azioni: { ...(p.imp.azioni || {}) } })
    setTitolo(p.nome)
    scrollSetup.current = 0
    vai('setup')
  }
  const apriModo = (id) => {
    const extra = id === 'audio' ? { suono: 'voce', direzioni: ['sx', 'dx', 'su', 'giu'] } : {}
    if (id === 'gonogo') extra.azioni = { verde: 'VAI', rosso: 'FERMA' }
    if (id === 'memoria') extra.zone = [1, 2, 3, 4, 5, 6]
    setImp({ ...DEFAULT, modo: id, ...extra })
    setTitolo(MOD[id].nome)
    scrollSetup.current = 0
    vai('setup')
  }

  async function bloccaSchermo() {
    try { if ('wakeLock' in navigator) wake.current = await navigator.wakeLock.request('screen') } catch (e) { /* niente */ }
  }
  useEffect(() => {
    const vis = () => { if (document.visibilityState === 'visible' && schermata === 'run') bloccaSchermo() }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [schermata])

  async function avvia() {
    const finale = pulisci(imp)
    setImp(finale)
    scrollSetup.current = window.scrollY
    impostaVolume(finale.volume)
    sbloccaAudio()
    if (finale.schermoIntero && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }) } catch (e) { /* non supportato */ }
    }
    bloccaSchermo()
    setStato({ fase: 'pronto', serie: 1, indice: 0 })
    if (schermata !== 'run') { window.history.pushState({ s: 'run' }, ''); setSchermata('run') }
    const m = creaMotore(finale, setStato)
    motore.current = m
    const r = await m.avvia()
    motore.current = null
    try { await wake.current?.release() } catch (e) { /* niente */ }
    wake.current = null
    if (document.fullscreenElement) { try { await document.exitFullscreen() } catch (e) { /* niente */ } }
    zittisci()
    setRis(r)
    setSchermata('fine')
  }

  return (
    <>
      {schermata === 'home' && <Home onPreset={apriPreset} onModo={apriModo} />}
      {schermata === 'setup' && (
        <Impostazioni imp={imp} set={set} titolo={titolo} onIndietro={() => window.history.back()} onAvvia={avvia} />
      )}
      {schermata === 'run' && (
        <Esecuzione stato={stato} imp={imp}
          onTocco={() => motore.current?.tocca()}
          onPausa={() => motore.current?.pausa()}
          onRiprendi={() => motore.current?.riprendi()}
          onStop={() => motore.current?.ferma()} />
      )}
      {schermata === 'fine' && ris && (
        <>
          <Risultati ris={ris} titolo={titolo}
            onRipeti={avvia}
            onModifica={() => { setRis(null); setSchermata('setup') }}
            onHome={() => { setRis(null); setSchermata('home') }} />
          <Firma />
        </>
      )}
    </>
  )
}
