import { useEffect, useMemo, useRef, useState } from 'react'
import { LET, CELLE, LIVELLI_INIZIO, visibile, descriviTempo, descriviTempoM, punteggio, nuovoLivello, riepilogoLettura, nomeOpzione } from '../letture.js'
import { camera, disegnaScena, disegnaPalestra, disegnaRete } from '../scena3d.js'
import { creaOrologio, schermoAcceso, aTuttoSchermo } from '../orologio.js'
import * as audio from '../audio.js'
import { Barra, AvviaFisso, Firma, Comandi, InPausa, AntennaTempo, minuti } from './Base.jsx'
import { Sezione, Riga, Segmenti, Stepper, Interruttore } from './Controlli.jsx'

const LIMITE = 2300 // tempo massimo per decidere dopo che la scena si ferma

// ---------- Palco: disegna una scena su un canvas ----------
function creaPalco(tela) {
  const ctx = tela.getContext('2d')
  let w = 0, h = 0, cam = null
  const misura = () => {
    const r = tela.getBoundingClientRect()
    const k = Math.min(2, window.devicePixelRatio || 1)
    w = Math.max(1, r.width); h = Math.max(1, r.height)
    const pw = Math.round(w * k), ph = Math.round(h * k)
    if (tela.width !== pw || tela.height !== ph) { tela.width = pw; tela.height = ph }
    ctx.setTransform(k, 0, 0, k, 0, 0)
  }
  return {
    disegna(prova, t, { vuoto = false, segni = null, scia = null } = {}) {
      misura()
      cam = camera({ ...prova.telecamera(t), w, h })
      if (vuoto) {
        disegnaPalestra(ctx, cam)
        if (segni) segni(ctx, cam)
        disegnaRete(ctx, cam)
      } else disegnaScena(ctx, cam, { ...prova.scena(t), palla: prova.palla(t), scia, segni })
    },
    pavimento(x, y) {
      const r = tela.getBoundingClientRect()
      return cam ? cam.pavimento(x - r.left, y - r.top) : null
    },
  }
}

// scia della palla negli ultimi istanti
function scia(prova, t) {
  const da = Math.max(prova.sciaDa ?? 0, t - 800)
  const punti = []
  for (let x = da; x <= t; x += 35) { const p = prova.palla(x); if (p) punti.push(p) }
  return punti
}

// cerchio disegnato sul pavimento
function cerchio(ctx, cam, x, y, r, colore, pieno) {
  const p = cam.poligono(Array.from({ length: 28 }, (_, i) => [x + r * Math.cos(i / 28 * 6.2832), y + r * Math.sin(i / 28 * 6.2832), 0.01]))
  if (p.length < 3) return
  ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath()
  if (pieno) { ctx.fillStyle = colore; ctx.fill() } else { ctx.strokeStyle = colore; ctx.lineWidth = 3.5; ctx.stroke() }
}

// ---------- Anteprima animata nella pagina delle istruzioni ----------
function Demo({ l }) {
  const tela = useRef(null)
  const etichetta = useRef(null)
  useEffect(() => {
    const palco = creaPalco(tela.current)
    const fermo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, prova, t0
    const nuova = () => { prova = l.crea(2, prova ? [prova.giusta] : []); t0 = performance.now() - prova.da }
    nuova()
    const mostraNome = (si) => { if (etichetta.current) { etichetta.current.textContent = nomeOpzione(l, prova.giusta); etichetta.current.style.opacity = si ? 1 : 0 } }
    const quando = l.id === 'battuta' ? 500 : l.id === 'alzata' ? 650 : 220
    if (fermo) { palco.disegna(prova, quando, { scia: scia(prova, quando) }); mostraNome(true); return undefined }
    const giro = () => {
      const t = performance.now() - t0
      const q = Math.min(t, prova.a + 200)
      palco.disegna(prova, q, { scia: t > 0 ? scia(prova, q) : null, segni: l.id === 'battuta' && t > quando ? (c, cam) => cerchio(c, cam, prova.meglio.x, prova.meglio.y, 1, '#FCD400') : null })
      mostraNome(t > quando)
      if (t > prova.a + 1200) nuova()
      raf = requestAnimationFrame(giro)
    }
    raf = requestAnimationFrame(giro)
    return () => cancelAnimationFrame(raf)
  }, [l])
  return (
    <div className="demo">
      <canvas ref={tela} />
      <span ref={etichetta} className="demo-nome" style={{ opacity: 0 }} />
    </div>
  )
}

// ---------- Istruzioni e scelte ----------
function Intro({ fondamentale, l, setQuale, modo, setModo, opz, set, record, onInizia, onEsci }) {
  const durata = modo === 'campo' ? opz.serie * opz.durata + (opz.serie - 1) * opz.recupero + 3 : null
  return (
    <div className="pagina">
      <Barra titolo={fondamentale.nome} sotto={l.nome} onIndietro={onEsci} />
      {fondamentale.letture.length > 1 && (
        <div className="stacca">
          <Segmenti valore={l.id} onChange={setQuale} opzioni={fondamentale.letture.map((x) => ({ id: x, nome: LET[x].nome }))} />
        </div>
      )}
      <Demo l={l} key={l.id} />
      <div className="testo-guida">
        <p>{l.comeSi}</p>
        <p>{l.guarda}</p>
      </div>

      <Sezione titolo="Come la fai">
        <Segmenti valore={modo} onChange={setModo} opzioni={[{ id: 'mano', nome: 'Telefono in mano' }, { id: 'campo', nome: 'In movimento' }]} />
        <p className="nota">{modo === 'mano'
          ? 'Tocchi la risposta. Due giuste di fila: la scena si ferma prima. Un errore: si vede un po\u2019 di più.'
          : l.inCampo}</p>
        {modo === 'mano' ? (
          <>
            <Riga etichetta="Palloni"><Segmenti valore={opz.palloni} onChange={(v) => set({ palloni: v })} opzioni={[10, 15, 25].map((x) => ({ id: x, nome: String(x) }))} /></Riga>
            <Riga etichetta="Livello di partenza" aiuto={descriviTempoM(l, visibile(l, opz.partenza))}>
              <Segmenti valore={opz.partenza} onChange={(v) => set({ partenza: v })} opzioni={LIVELLI_INIZIO} />
            </Riga>
          </>
        ) : (
          <>
            <Riga etichetta="Difficoltà" aiuto={descriviTempoM(l, visibile(l, opz.partenza))}>
              <Segmenti valore={opz.partenza} onChange={(v) => set({ partenza: v })} opzioni={LIVELLI_INIZIO} />
            </Riga>
            <Riga etichetta="Tempo per muoversi" aiuto="Prima di vedere la soluzione">
              <Stepper valore={opz.mossa} min={0.8} max={8} passo={0.2} decimali={1} onChange={(v) => set({ mossa: v })} formato={(v) => `${v.toFixed(1).replace('.', ',')} s`} />
            </Riga>
            <Riga etichetta="Durata della serie"><Stepper valore={opz.durata} min={15} max={120} passo={5} onChange={(v) => set({ durata: v })} formato={(v) => `${v} s`} /></Riga>
            <Riga etichetta="Serie"><Stepper valore={opz.serie} min={1} max={8} onChange={(v) => set({ serie: v })} /></Riga>
            {opz.serie > 1 && <Riga etichetta="Recupero"><Stepper valore={opz.recupero} min={10} max={180} passo={5} onChange={(v) => set({ recupero: v })} formato={(v) => `${v} s`} /></Riga>}
            <Riga etichetta="Voce" aiuto="Dice la soluzione ad alta voce"><Interruttore valore={opz.voce} onChange={(v) => set({ voce: v })} etichetta="Voce" /></Riga>
          </>
        )}
        <Riga etichetta="Suono della palla"><Interruttore valore={opz.suoni} onChange={(v) => set({ suoni: v })} etichetta="Suono della palla" /></Riga>
        {modo === 'campo' && <p className="nota">Con il telefono in orizzontale la scena è più grande. Fermati se compare dolore o se non riesci più a tornare in posizione.</p>}
      </Sezione>
      {modo === 'mano' && record != null && <p className="record">Record di oggi: <b>{record}</b> punti</p>}
      <p className="nota centro">Allenamento, non un test: il punteggio serve per giocare.</p>
      <Firma />
      <AvviaFisso testo={modo === 'mano' ? 'Gioca' : 'Avvia'} nota={modo === 'mano' ? `${opz.palloni} palloni` : `${opz.serie} × ${opz.durata}\u2033, in tutto ${minuti(durata)}`} onClick={onInizia} />
    </div>
  )
}

// ---------- Mezzo campo da toccare (ricezione) ----------
function Celle({ esito, arrivo, onScelta }) {
  return (
    <div className="celle" role="group" aria-label="Mezzo campo: tocca la zona">
      {CELLE.map((c) => {
        const cl = esito ? (String(esito.giusta) === String(c.id) ? 'giusta' : String(esito.scelta) === String(c.id) ? 'errata' : 'spenta') : ''
        return (
          <button key={c.id} type="button" className={`cella ${cl}`} onPointerDown={() => onScelta(c.id)} aria-label={c.nome}>
            <b>{c.id}</b><span>{c.id > 1 && c.id < 5 ? 'corta' : 'lunga'}</span>
          </button>
        )
      })}
      {esito && arrivo && <i className="arrivo" style={{ left: `${((arrivo[0] + 4.5) / 9) * 100}%`, top: `${Math.min(100, (-arrivo[1] / 9) * 100)}%` }} />}
    </div>
  )
}

// ---------- Telefono in mano: decidere e toccare ----------
function InMano({ l, opz, onFine, onEsci }) {
  const tela = useRef(null)
  const palco = useRef(null)
  const presa = useRef(null) // funzione che accetta la risposta
  const [hud, setHud] = useState({ punti: 0, livello: opz.partenza, esiti: [] })
  const [stato, setStato] = useState({ fase: 'conto', n: 3 })
  const [opzioni, setOpzioni] = useState(() => l.opzioni())
  const [esito, setEsito] = useState(null)

  useEffect(() => {
    let vivo = true
    let nascosto = false
    const vis = () => { if (document.hidden) nascosto = true }
    document.addEventListener('visibilitychange', vis)
    const spegni = schermoAcceso()
    palco.current = creaPalco(tela.current)
    const P = palco.current
    const dorme = (ms) => new Promise((r) => setTimeout(r, ms))
    const quadro = () => new Promise((r) => requestAnimationFrame(r))

    async function gioca() {
      const prima = l.crea(opz.partenza, [])
      for (let n = 3; n >= 1; n--) {
        P.disegna(prima, prima.da, { vuoto: true })
        setStato({ fase: 'conto', n })
        if (opz.suoni) audio.bipConto(n === 1)
        await dorme(800)
        if (!vivo) return
      }
      const prove = [], storia = []
      let liv = opz.partenza, punti = 0
      const inizio = performance.now()
      while (vivo && prove.length < opz.palloni) {
        nascosto = false
        const p = l.crea(liv, storia)
        const ferma = visibile(l, liv)
        setOpzioni(l.opzioni(p)); setEsito(null); setStato({ fase: 'scena' })
        let risposta = null
        const t0 = performance.now() - p.da
        const minimo = l.risposta === 'tocca' ? 0 : -200
        presa.current = (r) => { const t = performance.now() - t0; if (!risposta && t >= minimo) risposta = { ...r, t } }
        const suoni = opz.suoni ? [...p.suoni] : []
        let coperta = false
        while (vivo && !risposta) {
          const t = performance.now() - t0
          if (t > Math.max(ferma, 0) + LIMITE) break
          while (suoni.length && suoni[0][0] <= ferma && t >= suoni[0][0]) audio.palla(suoni.shift()[1])
          if (t < ferma) P.disegna(p, t)
          else if (!coperta) { coperta = true; P.disegna(p, ferma, { vuoto: true }); setStato({ fase: 'decidi' }) }
          await quadro()
        }
        presa.current = null
        if (!vivo) return
        if (nascosto) { while (vivo && document.hidden) await dorme(200); continue } // schermo spento: la prova non conta

        const r = risposta
        let es = 'mancata', qualita = 1
        const extra = {}
        if (r && l.risposta === 'tocca') {
          const [x, y] = r.punto || [99, 99]
          const dentro = Math.abs(x) <= 4.6 && y >= 0 && y <= 9.1
          const d = dentro ? Math.min(...p.gio.map((g) => Math.hypot(g[0] - x, g[1] - y))) : 0
          extra.distanza = Math.round(d * 10) / 10; extra.massimo = Math.round(p.meglio.d * 10) / 10; extra.punto = r.punto; extra.dentro = dentro
          qualita = Math.min(1, d / p.meglio.d)
          es = qualita >= 0.75 ? 'ok' : 'sbagliato'
        } else if (r) es = String(r.id) === String(p.giusta) ? 'ok' : 'sbagliato'
        const rt = r ? Math.round(Math.max(0, r.t)) : undefined
        const pt = punteggio(es, liv, rt, qualita)
        punti = Math.max(0, punti + pt)
        prove.push({ indice: prove.length + 1, t: Math.round(performance.now() - inizio), esito: es, rt, livello: liv, visto: ferma, giusta: p.giusta, scelta: r?.id, ...extra })
        storia.push(p.giusta)
        const prossimo = nuovoLivello(liv, prove)
        setHud({ punti, livello: prossimo, esiti: prove.map((x) => x.esito), salto: pt, n: prove.length })
        setEsito({ esito: es, giusta: p.giusta, scelta: r?.id, punti: pt, rt, arrivo: p.arrivo, dettaglio: p.dettaglio, distanza: extra.distanza, massimo: extra.massimo, dentro: extra.dentro })
        setStato({ fase: 'esito' })
        if (opz.suoni) (es === 'ok' ? audio.giusto : audio.sbagliato)()

        // rivedi: la scena riparte da dove si era fermata e fa vedere com'è andata
        const fine = p.a + (l.id === 'battuta' ? 0 : 320)
        const da = l.id === 'battuta' ? 0 : Math.max(Math.min(ferma, r ? r.t : ferma), p.a - 950, -260)
        const v0 = performance.now() - da
        const segni = l.id === 'battuta'
          ? (c, cam) => {
              cerchio(c, cam, p.meglio.x, p.meglio.y, 1.05, 'rgba(252,212,0,.35)', true)
              cerchio(c, cam, p.meglio.x, p.meglio.y, 1.05, '#FCD400')
              if (extra.punto) cerchio(c, cam, extra.punto[0], extra.punto[1], 0.28, es === 'ok' ? '#FFFFFF' : '#E0322D', true)
            }
          : null
        for (;;) {
          const t = performance.now() - v0
          while (suoni.length && t >= suoni[0][0]) { const s = suoni.shift(); if (s[0] > da - 40) audio.palla(s[1]) }
          const q = Math.min(t, p.a)
          P.disegna(p, q, { scia: scia(p, q), segni })
          if (t >= fine || !vivo) break
          await quadro()
        }
        if (!vivo) return
        liv = prossimo
        await dorme(es === 'ok' ? 180 : 420)
      }
      if (vivo) onFine(prove, punti)
    }
    gioca()
    return () => { vivo = false; document.removeEventListener('visibilitychange', vis); spegni() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const rispondi = (id) => presa.current && presa.current({ id })
  const toccaCampo = (e) => { if (l.risposta === 'tocca' && presa.current) presa.current({ punto: palco.current.pavimento(e.clientX, e.clientY) }) }
  const dettaglio = esito && (l.risposta === 'tocca'
    ? (esito.esito === 'mancata' ? 'Tempo scaduto' : !esito.dentro ? 'Fuori dal campo' : `A ${String(esito.distanza).replace('.', ',')} m dalla più vicina, max ${String(esito.massimo).replace('.', ',')}`)
    : esito.esito === 'mancata' ? `Tempo scaduto: era ${esito.dettaglio || nomeOpzione(l, esito.giusta).toLowerCase()}`
      : esito.esito === 'ok' ? (esito.dettaglio ? esito.dettaglio.charAt(0).toUpperCase() + esito.dettaglio.slice(1) : nomeOpzione(l, esito.giusta)) : `Era ${esito.dettaglio || nomeOpzione(l, esito.giusta).toLowerCase()}`)

  return (
    <div className={`lettura r-${l.risposta}`}>
      <div className="lettura-scena">
        <canvas ref={tela} onPointerDown={toccaCampo} />
        <div className="tabellone">
          <div><b>{hud.punti}</b><span>punti</span></div>
          <div><b>{Math.min(opz.palloni, hud.esiti.length + (stato.fase === 'esito' ? 0 : 1))}<small>/{opz.palloni}</small></b><span>palla</span></div>
          <div><b>{hud.livello}</b><span>livello</span></div>
          <button type="button" onClick={onEsci}>Esci</button>
        </div>
        {stato.fase === 'conto' && <div className="lettura-conto" key={stato.n}>{stato.n}</div>}
        {stato.fase === 'decidi' && l.risposta === 'tocca' && <div className="lettura-decidi">Tocca il campo</div>}
        {esito && <div className={`lettura-esito ${esito.esito === 'ok' ? 'ok' : 'no'}`} key={hud.n}><b>{esito.punti > 0 ? `+${esito.punti}` : esito.punti}</b> {dettaglio}</div>}
      </div>
      <div className="lettura-risposte">
        <div className="palline" aria-hidden="true">
          {Array.from({ length: opz.palloni }, (_, i) => <i key={i} className={hud.esiti[i] ? (hud.esiti[i] === 'ok' ? 'ok' : 'no') : ''} />)}
        </div>
        <div className="lettura-domanda">{l.domanda}</div>
        {l.risposta === 'celle' && <Celle esito={esito} arrivo={esito?.arrivo} onScelta={rispondi} />}
        {l.risposta === 'bottoni' && (
          <div className={`scelte n${opzioni.filter((o) => !o.largo).length}`}>
            {opzioni.map((o) => {
              const cl = esito ? (String(esito.giusta) === String(o.id) ? 'giusta' : String(esito.scelta) === String(o.id) ? 'errata' : 'spenta') : ''
              return (
                <button key={o.id} type="button" className={`scelta ${cl} ${o.largo ? 'largo' : ''}`} onPointerDown={() => rispondi(o.id)}>
                  <b>{o.nome}</b>{o.sotto && <span>{o.sotto}</span>}
                </button>
              )
            })}
          </div>
        )}
        {l.risposta === 'tocca' && <p className="lettura-aiuto">Quando le giocatrici spariscono, tocca il punto del campo avversario più lontano da tutte.</p>}
      </div>
    </div>
  )
}

// ---------- In movimento: scena, spostamento, soluzione ----------
function InCampo({ l, opz, onFine }) {
  const tela = useRef(null)
  const orologio = useRef(null)
  const giro = useRef(0)
  const [v, setV] = useState({ fase: 'conto', n: 3, serie: 1, restante: opz.durata, frazione: 1 })
  const [pausa, setPausa] = useState(false)
  const [tornata, setTornata] = useState(0)

  useEffect(() => {
    const O = creaOrologio()
    orologio.current = O
    const mio = ++giro.current
    const P = creaPalco(tela.current)
    const spegni = schermoAcceso()
    const inizio = performance.now()
    let fatte = 0
    const agg = (x) => { if (mio === giro.current) setV((p) => ({ ...p, ...x })) }
    let ultimoSec = -1
    async function svolgi() {
      const storia = []
      const prima = l.crea(opz.partenza, [])
      P.disegna(prima, prima.da, { vuoto: true })
      for (let n = 3; n >= 1; n--) { agg({ fase: 'conto', n }); if (opz.suoni) audio.bipConto(n === 1); await O.attendi(1000) }
      for (let s = 1; s <= opz.serie; s++) {
        const fineSerie = O.adesso() + opz.durata * 1000
        const tempo = () => {
          const m = Math.max(0, fineSerie - O.adesso()), sec = Math.ceil(m / 1000)
          if (sec !== ultimoSec) { ultimoSec = sec; agg({ restante: sec, frazione: m / (opz.durata * 1000) }) }
        }
        agg({ serie: s, fase: 'scena', soluzione: null })
        while (fineSerie - O.adesso() > 1800 + opz.mossa * 1000) {
          const p = l.crea(opz.partenza, storia)
          const ferma = visibile(l, opz.partenza)
          const suoni = opz.suoni ? [...p.suoni] : []
          agg({ fase: 'scena', soluzione: null })
          await O.anima(p.da, ferma, (t) => { tempo(); while (suoni.length && t >= suoni[0][0]) audio.palla(suoni.shift()[1]); P.disegna(p, t) })
          P.disegna(p, ferma, { vuoto: true })
          agg({ fase: 'muovi' })
          await O.attendi(opz.mossa * 1000, tempo)
          const nome = nomeOpzione(l, p.giusta)
          agg({ fase: 'soluzione', soluzione: nome })
          if (opz.voce) audio.parla(nome)
          const segni = l.id === 'battuta' ? (c, cam) => { cerchio(c, cam, p.meglio.x, p.meglio.y, 1.05, 'rgba(252,212,0,.4)', true); cerchio(c, cam, p.meglio.x, p.meglio.y, 1.05, '#FCD400') } : null
          const da = l.id === 'battuta' ? 0 : Math.max(ferma, p.a - 1000)
          await O.anima(da, Math.max(da + 700, p.a + 250), (t) => { tempo(); const q = Math.min(t, p.a); P.disegna(p, q, { scia: scia(p, q), segni }) })
          storia.push(p.giusta); fatte++
          await O.attendi(350 + Math.random() * 700, tempo)
        }
        while (fineSerie - O.adesso() > 0) await O.attendi(Math.min(200, fineSerie - O.adesso()), tempo)
        if (opz.suoni) audio.fischietto(0.5)
        if (s < opz.serie) {
          for (let n = opz.recupero; n >= 1; n--) { agg({ fase: 'recupero', n, serie: s + 1, soluzione: null }); if (n <= 3 && opz.suoni) audio.bipConto(n === 1); await O.attendi(1000) }
        }
      }
      return true
    }
    svolgi().then(() => true, () => false).then((completo) => {
      if (mio === giro.current) onFine({ completo, fatte, secondi: Math.round((performance.now() - inizio) / 1000) })
    })
    return () => { giro.current++; O.ferma(); spegni(); audio.zittisci() }
  }, [tornata]) // eslint-disable-line react-hooks/exhaustive-deps

  const sospendi = () => { orologio.current.pausa(); setPausa(true) }
  const riprendi = () => { orologio.current.riprendi(); setPausa(false) }
  const riavvia = () => { setPausa(false); setTornata((x) => x + 1) }
  const stop = () => { orologio.current.riprendi(); orologio.current.ferma() }

  return (
    <div className="lettura campo-pieno">
      <canvas ref={tela} />
      <AntennaTempo frazione={v.frazione} />
      <div className="hud"><span>Serie {v.serie}/{opz.serie}</span><span>{v.fase === 'recupero' ? 'Recupero' : `${v.restante}\u2033`}</span></div>
      <Comandi inPausa={pausa} onPausa={sospendi} onRiprendi={riprendi} onRiavvia={riavvia} onStop={stop} />
      {v.fase === 'conto' && <div className="lettura-conto" key={v.n}>{v.n}</div>}
      {v.fase === 'muovi' && <div className="striscia muovi">Vai</div>}
      {v.fase === 'soluzione' && <div className="striscia">{v.soluzione}</div>}
      {v.fase === 'recupero' && (
        <div className="velo-recupero"><p>Recupero</p><div className="conto">{v.n}</div><p>Poi serie {v.serie} di {opz.serie}</p></div>
      )}
      {pausa && <InPausa onRiprendi={riprendi} onRiavvia={riavvia} onStop={stop} />}
    </div>
  )
}

// ---------- Risultati ----------
const FONDO = '#0A2647'
function GraficoLivelli({ prove }) {
  const W = 360, H = 190, L = 30, R = 8, T = 12, B = 26
  const x = (i) => L + (prove.length > 1 ? (i / (prove.length - 1)) * (W - L - R) : 0)
  const y = (v) => H - B - ((v - 1) / 9) * (H - T - B)
  const d = prove.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.livello).toFixed(1)}`).join('')
  return (
    <div className="grafico">
      <div className="legenda">
        <span><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#338ced" /></svg>Giusta</span>
        <span><b className="x-err">✕</b>Sbagliata o fuori tempo</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="grafico-svg" role="img" aria-label="Livello di difficoltà palla per palla">
        {[1, 4, 7, 10].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.12)" />
            <text x={L - 8} y={y(v)} textAnchor="end" dominantBaseline="central" className="asse">{v}</text>
          </g>
        ))}
        <path d={d} fill="none" stroke="#F4F8FF" strokeWidth="2" strokeLinejoin="round" opacity=".55" />
        {prove.map((p, i) => (p.esito === 'ok'
          ? <circle key={i} cx={x(i)} cy={y(p.livello)} r="5" fill="#338ced" stroke={FONDO} strokeWidth="2" />
          : <text key={i} x={x(i)} y={y(p.livello)} textAnchor="middle" dominantBaseline="central" className="x-err-svg" fill="#ff6b66" stroke={FONDO} strokeWidth="3" paintOrder="stroke">✕</text>))}
        <text x={L} y={H - 6} className="asse">palla 1</text>
        <text x={W - R} y={H - 6} textAnchor="end" className="asse">palla {prove.length}</text>
      </svg>
    </div>
  )
}

function Fine({ l, opz, dati, record, nuovo, onRigioca, onIntro, onEsci }) {
  const r = useMemo(() => riepilogoLettura(l, dati.prove), [l, dati])
  const diff = Math.round((r.livB - r.livA) * 10) / 10
  return (
    <div className="pagina">
      <Barra titolo={l.nome} sotto={l.fondamentale} onIndietro={onEsci} />
      <div className="esito-grande">
        <div className="tabellone fermo">
          <div><b>{dati.punti}</b><span>punti</span></div>
          <div><b>{r.livello}<small>/10</small></b><span>livello</span></div>
          <div><b>{r.precisione}<small>%</small></b><span>giuste</span></div>
        </div>
        <p>Al livello {r.livello} {descriviTempo(l, r.tempo)}.{r.rt != null && <> Tempo medio delle risposte giuste: <b>{r.rt} ms</b>.</>}</p>
        {nuovo && dati.punti > 0 ? <p className="record">Nuovo record di oggi</p> : record != null && <p className="record">Record di oggi: <b>{record}</b></p>}
      </div>
      <div className="azioni-fine"><button type="button" className="btn-avvia grande" onClick={onRigioca}>Rigioca</button></div>

      <Sezione titolo="Livello palla per palla">
        <GraficoLivelli prove={dati.prove} />
        <p className="testo-analisi">{Math.abs(diff) < 0.5
          ? `Livello stabile, circa ${String(r.livB).replace('.', ',')}.`
          : diff > 0 ? `Dall\u2019inizio alla fine il livello è salito da ${String(r.livA).replace('.', ',')} a ${String(r.livB).replace('.', ',')}.`
            : `Dall\u2019inizio alla fine il livello è sceso da ${String(r.livA).replace('.', ',')} a ${String(r.livB).replace('.', ',')}.`}</p>
        {r.dopoErrore && <p className="testo-analisi">Subito dopo un errore: {r.dopoErrore.giuste} {r.dopoErrore.giuste === 1 ? 'risposta giusta' : 'risposte giuste'} su {r.dopoErrore.tot}.</p>}
      </Sezione>

      <Sezione titolo="Situazione per situazione">
        {l.risposta === 'tocca' && r.distanza != null && (
          <p className="testo-analisi">In media hai scelto un punto a {String(r.distanza).replace('.', ',')} m dalla giocatrice più vicina. Il massimo possibile era {String(r.massimo).replace('.', ',')} m.</p>
        )}
        <div className="tabella">
          <div className="tab-riga tre intestazione"><span /><span>Giuste</span><span>Tempo</span></div>
          {r.situazioni.map((s) => (
            <div key={s.id} className="tab-riga tre"><span>{s.nome}</span><span className={`esito ${s.ok / s.n < 0.5 ? 'errore' : ''}`}>{s.ok} su {s.n}</span><span>{s.rt != null ? `${s.rt} ms` : '\u2013'}</span></div>
          ))}
        </div>
        {r.scambio && <p className="testo-analisi">Errore più ripetuto: {r.scambio.giusta.toLowerCase()} letta come {r.scambio.scelta.toLowerCase()} ({r.scambio.volte} volte).</p>}
        <p className="testo-analisi">{l.guarda}</p>
      </Sezione>
      <p className="nota centro">Il risultato non viene salvato: chiudendo l’app si cancella.</p>
      <div className="azioni-fine">
        <button type="button" className="btn-secondario" onClick={onIntro}>Cambia impostazioni</button>
        <button type="button" className="btn-testo" onClick={onEsci}>Torna ai fondamentali</button>
      </div>
      <Firma />
    </div>
  )
}

function FineCampo({ l, opz, dati, onRigioca, onIntro, onEsci }) {
  return (
    <div className="pagina">
      <Barra titolo={l.nome} sotto={dati.completo ? 'Completato' : 'Interrotto'} onIndietro={onEsci} />
      <div className="esito-grande">
        <div className="tabellone fermo">
          <div><b>{dati.fatte}</b><span>azioni</span></div>
          <div><b>{minuti(dati.secondi)}</b><span>durata</span></div>
        </div>
        <p>Difficoltà: {descriviTempo(l, visibile(l, opz.partenza))}.</p>
      </div>
      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRigioca}>Ripeti</button>
        <button type="button" className="btn-secondario" onClick={onIntro}>Cambia impostazioni</button>
        <button type="button" className="btn-testo" onClick={onEsci}>Torna ai fondamentali</button>
      </div>
      <Firma />
    </div>
  )
}

export default function Lettura({ fondamentale, iniziale, record, onRecord, onEsci }) {
  const [quale, setQuale] = useState(iniziale || fondamentale.letture[0])
  const l = LET[quale]
  const [modo, setModo] = useState('mano')
  const [opz, setOpz] = useState({ palloni: 15, partenza: 2, suoni: true, voce: false, durata: 40, serie: 3, recupero: 40, mossa: fondamentale.id === 'battuta' ? 4 : 1.6 })
  const [fase, setFase] = useState('intro')
  const [dati, setDati] = useState(null)
  const set = (p) => setOpz((o) => ({ ...o, ...p }))
  useEffect(() => { window.scrollTo(0, 0) }, [fase])

  const inizia = () => {
    audio.sbloccaAudio()
    if (modo === 'campo') aTuttoSchermo(true)
    setDati(null)
    setFase(modo)
  }
  const finita = (prove, punti) => {
    const nuovo = record[l.id] == null || punti > record[l.id]
    onRecord(l.id, punti)
    setDati({ prove, punti, nuovo })
    setFase('fine')
  }
  const finitaCampo = (d) => { aTuttoSchermo(false); setDati(d); setFase('finecampo') }

  if (fase === 'mano') return <InMano l={l} opz={opz} onFine={finita} onEsci={() => setFase('intro')} />
  if (fase === 'campo') return <InCampo l={l} opz={opz} onFine={finitaCampo} />
  if (fase === 'fine') return <Fine l={l} opz={opz} dati={dati} record={record[l.id]} nuovo={dati.nuovo} onRigioca={inizia} onIntro={() => setFase('intro')} onEsci={onEsci} />
  if (fase === 'finecampo') return <FineCampo l={l} opz={opz} dati={dati} onRigioca={inizia} onIntro={() => setFase('intro')} onEsci={onEsci} />
  return <Intro fondamentale={fondamentale} l={l} setQuale={setQuale} modo={modo} setModo={setModo} opz={opz} set={set} record={record[l.id]} onInizia={inizia} onEsci={onEsci} />
}
