import { useEffect, useRef, useState } from 'react'
import { BASE, PRONTI, FRONTALI } from './data.js'
import { creaMotore } from './motore.js'
import { sbloccaAudio, impostaVolume, zittisci } from './audio.js'
import Scheda from './components/Scheda.jsx'
import Esecuzione from './components/Esecuzione.jsx'

// Tutto resta solo in memoria: niente localStorage, niente server.

const Firma = () => <footer className="firma">Creato da Andrea Bertelli</footer>

function Card({ voce, onClick, etichetta }) {
  return (
    <button type="button" className="card" onClick={onClick}>
      <span className="card-testo">
        {etichetta && <span className="card-tag">{etichetta}</span>}
        <span className="card-nome">{voce.nome}</span>
        <span className="card-desc">{voce.desc}</span>
      </span>
      <span className="freccina">›</span>
    </button>
  )
}

function Home({ apri }) {
  return (
    <div className="pagina">
      <header className="testata">
        <div className="logo-box"><img src="/logo-arena.png" alt="Arena Volley Team Verona" /></div>
        <div>
          <div className="sopratitolo">Pallavolo</div>
          <h1>Visual Training</h1>
        </div>
      </header>

      <section className="sezione">
        <h2>Esercizi pronti</h2>
        <div className="lista">
          {PRONTI.map((p) => <Card key={p.id} voce={p} onClick={() => apri(p, false)} />)}
        </div>
      </section>

      <section className="sezione">
        <h2>Funzioni frontali</h2>
        <div className="spiega">
          <p>La parte frontale del cervello decide in fretta cosa fare: <b>ferma</b> un movimento sbagliato, <b>cambia regola</b> al volo e <b>tiene a mente</b> le informazioni mentre ci si muove. Sono tre capacità allenabili, una per esercizio.</p>
        </div>
        <div className="lista">
          {FRONTALI.map((p) => <Card key={p.id} voce={p} etichetta={p.funzione} onClick={() => apri(p, false)} />)}
        </div>
      </section>

      <section className="sezione">
        <h2>Crea il tuo</h2>
        <button type="button" className="card crea" onClick={() => apri({ id: 'tuo', nome: 'Il tuo esercizio', imp: {} }, true)}>
          <span className="card-testo">
            <span className="card-nome">Scegli stimoli e tempi</span>
            <span className="card-desc">Frecce, numeri o colori · visivo, sonoro o entrambi</span>
          </span>
          <span className="freccina">›</span>
        </button>
      </section>

      <p className="nota centro">Non viene salvato nulla: tutto si cancella chiudendo l'app.</p>
      <Firma />
    </div>
  )
}

function Fine({ ris, voce, onRipeti, onModifica, onHome }) {
  const fatte = new Set(ris.fatti.map((f) => f.serie)).size
  return (
    <div className="pagina fine">
      <div className="fine-titolo">{ris.completato ? 'Finito!' : 'Interrotto'}</div>
      <div className="fine-sotto">{voce.nome} · {fatte} serie · {ris.fatti.length} stimoli</div>
      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRipeti}>Ripeti</button>
        <button type="button" className="btn-secondario" onClick={onModifica}>Cambia tempi</button>
        <button type="button" className="btn-testo" onClick={onHome}>Home</button>
      </div>
      <Firma />
    </div>
  )
}

export default function App() {
  const [schermata, setSchermata] = useState('home')
  const [voce, setVoce] = useState(null)
  const [personalizza, setPersonalizza] = useState(false)
  const [imp, setImp] = useState(BASE)
  const [stato, setStato] = useState(null)
  const [ris, setRis] = useState(null)
  const motore = useRef(null)
  const riavvio = useRef(false)
  const wake = useRef(null)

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

  const apri = (v, pers) => {
    setVoce(v)
    setPersonalizza(pers)
    setImp({ ...BASE, ...v.imp })
    window.history.pushState({ s: 'scheda' }, '')
    setSchermata('scheda')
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
    impostaVolume(1)
    sbloccaAudio()
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }) } catch (e) { /* non supportato */ }
    }
    bloccaSchermo()
    if (schermata !== 'run') { window.history.pushState({ s: 'run' }, ''); setSchermata('run') }
    let r
    do {
      riavvio.current = false
      setStato({ fase: 'pronto', serie: 1 })
      const m = creaMotore(imp, setStato)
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
      {schermata === 'home' && <Home apri={apri} />}
      {schermata === 'scheda' && (
        <Scheda voce={voce} imp={imp} set={set} personalizza={personalizza}
          onIndietro={() => window.history.back()} onAvvia={avvia} />
      )}
      {schermata === 'run' && (
        <Esecuzione stato={stato} imp={imp}
          onPausa={() => motore.current?.pausa()}
          onRiprendi={() => motore.current?.riprendi()}
          onRiavvia={ricomincia}
          onStop={() => motore.current?.ferma()} />
      )}
      {schermata === 'fine' && ris && (
        <Fine ris={ris} voce={voce}
          onRipeti={avvia}
          onModifica={() => { setRis(null); setSchermata('scheda') }}
          onHome={() => { setRis(null); setSchermata('home') }} />
      )}
    </>
  )
}
