import { useEffect, useRef, useState } from 'react'
import { SPE } from '../giochi.js'
import { POSE, corsa, PELLI } from '../figura.js'
import { camera, disegnaScena } from '../scena3d.js'
import { schermoAcceso } from '../orologio.js'
import * as audio from '../audio.js'
import { Barra, AvviaFisso, Firma } from './Base.jsx'
import { Sezione, Riga, Segmenti } from './Controlli.jsx'
import { Stelle } from './Gioco.jsx'

// Segui le attaccanti: alcune giocatrici si illuminano, poi si muovono tutte; alla fine si toccano quelle da seguire.
// bersagli, giocatrici in campo, velocità (m/s), secondi di movimento
const LIVELLI = [
  [2, 6, 1.5, 4], [2, 7, 2.0, 4.5], [3, 7, 1.8, 4.5], [3, 8, 2.3, 5], [3, 9, 2.8, 5.5], [4, 9, 2.4, 5.5], [4, 10, 2.9, 6], [4, 10, 3.5, 6.5],
]
const caso = (a, b) => a + Math.random() * (b - a)
const X = 3.9, Y0 = 0.9, Y1 = 8.4

function schiera([bers, tot, v]) {
  const g = []
  let giri = 0
  while (g.length < tot && giri++ < 4000) {
    const x = caso(-X, X), y = caso(Y0, Y1)
    if (g.every((o) => Math.hypot(o.x - x, o.y - y) > 1.5 - giri / 4000)) {
      const a = caso(0, 6.28), [pelle, capelli] = PELLI[g.length % PELLI.length]
      g.push({ x, y, a, v, bersaglio: g.length < bers, passo: caso(0, 6), tinta: { pelle, capelli } })
    }
  }
  return g.sort(() => Math.random() - 0.5)
}

function muovi(g, dt) {
  for (const o of g) {
    o.a += caso(-1, 1) * 5.5 * dt
    let vx = Math.cos(o.a), vy = Math.sin(o.a)
    if (o.x > X - 0.5) vx -= (o.x - X + 0.5) * 3; if (o.x < -X + 0.5) vx += (-X + 0.5 - o.x) * 3
    if (o.y > Y1 - 0.5) vy -= (o.y - Y1 + 0.5) * 3; if (o.y < Y0 + 0.5) vy += (Y0 + 0.5 - o.y) * 3
    for (const p of g) {
      if (p === o) continue
      const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 0.01
      if (d < 1.3) { vx += (dx / d) * (1.3 - d) * 2.6; vy += (dy / d) * (1.3 - d) * 2.6 }
    }
    const a = Math.atan2(vy, vx)
    let da = a - o.a
    while (da > Math.PI) da -= 2 * Math.PI
    while (da < -Math.PI) da += 2 * Math.PI
    o.a += da * Math.min(1, dt * 9)
    o.x = Math.max(-X, Math.min(X, o.x + Math.cos(o.a) * o.v * dt))
    o.y = Math.max(Y0, Math.min(Y1, o.y + Math.sin(o.a) * o.v * dt))
    o.passo += dt * (5 + o.v * 2.6)
  }
}

function Partita({ giri, onFine, onEsci }) {
  const tela = useRef(null)
  const tocca = useRef(null)
  const [hud, setHud] = useState({ punti: 0, giro: 1, livello: 1 })
  const [msg, setMsg] = useState({ testo: 'Pronta' })

  useEffect(() => {
    let vivo = true
    const spegni = schermoAcceso()
    const c = tela.current, ctx = c.getContext('2d')
    let cam = null
    const disegna = (g, correndo, cerchi) => {
      const r = c.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1)
      const w = Math.max(1, r.width), h = Math.max(1, r.height)
      if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k) }
      ctx.setTransform(k, 0, 0, k, 0, 0)
      cam = camera({ pos: [0, -3.4, 13.5], verso: [0, 4.3, 0], fov: 37, w, h, vmin: 37 })
      const segni = (x, q) => g.forEach((o) => {
        const s = cerchi(o)
        if (!s) return
        const p = q.poligono(Array.from({ length: 24 }, (_, i) => [o.x + 0.72 * Math.cos(i / 24 * 6.2832), o.y + 0.72 * Math.sin(i / 24 * 6.2832), 0.01]))
        x.beginPath(); p.forEach((z, i) => (i ? x.lineTo(z.x, z.y) : x.moveTo(z.x, z.y))); x.closePath()
        if (s.pieno) { x.fillStyle = s.pieno; x.fill() }
        x.lineWidth = 4; x.strokeStyle = s.bordo; x.stroke()
      })
      disegnaScena(ctx, cam, { segni, giocatrici: g.map((o) => ({ x: o.x, y: o.y, ang: correndo ? o.a - Math.PI / 2 : Math.PI, posa: correndo ? corsa(o.passo) : POSE.attesa, tinta: o.tinta })) })
    }
    const quadro = () => new Promise((r) => requestAnimationFrame(r))
    async function gioca() {
      let liv = 0, punti = 0
      const prove = []
      for (let i = 0; i < giri && vivo; i++) {
        const L = LIVELLI[liv]
        const g = schiera(L)
        setHud({ punti, giro: i + 1, livello: liv + 1 })
        // 1. da seguire
        setMsg({ testo: `Segui queste ${L[0]}` })
        let t0 = performance.now()
        while (vivo && performance.now() - t0 < 2000) {
          const acceso = Math.floor((performance.now() - t0) / 250) % 2 === 0 || performance.now() - t0 > 1200
          disegna(g, false, (o) => (o.bersaglio && acceso ? { pieno: 'rgba(252,212,0,.55)', bordo: '#FCD400' } : null))
          await quadro()
        }
        // 2. movimento
        setMsg({ testo: '' })
        t0 = performance.now()
        let prima = t0
        while (vivo && performance.now() - t0 < L[3] * 1000) {
          const ora = performance.now(), dt = Math.min(0.05, (ora - prima) / 1000)
          prima = ora
          muovi(g, dt)
          disegna(g, true, () => null)
          await quadro()
        }
        if (!vivo) return
        // 3. risposta
        const scelte = []
        setMsg({ testo: `Tocca le ${L[0]} che seguivi`, restano: L[0] })
        disegna(g, false, () => null)
        await new Promise((fine) => {
          tocca.current = (x, y) => {
            if (!vivo) return
            const r = c.getBoundingClientRect()
            let meglio = null, dist = 64
            g.forEach((o) => { const q = cam.proietta([o.x, o.y, 0.85]); const d = Math.hypot(q.x - (x - r.left), (q.y - (y - r.top)) * 0.8); if (d < dist) { dist = d; meglio = o } })
            if (!meglio) return
            const j = scelte.indexOf(meglio)
            if (j >= 0) scelte.splice(j, 1); else scelte.push(meglio)
            disegna(g, false, (o) => (scelte.includes(o) ? { pieno: 'rgba(255,255,255,.35)', bordo: '#FFFFFF' } : null))
            setMsg({ testo: `Tocca le ${L[0]} che seguivi`, restano: L[0] - scelte.length })
            if (scelte.length === L[0]) { tocca.current = null; setTimeout(fine, 160) }
          }
        })
        if (!vivo) return
        // 4. esito
        const giuste = scelte.filter((o) => o.bersaglio).length
        const tutte = giuste === L[0]
        const p = giuste * 10 + (tutte ? 10 + (liv + 1) * 4 : 0)
        punti += p
        prove.push({ n: L[0], giuste, livello: liv + 1 });
        (tutte ? audio.giusto : audio.sbagliato)()
        setHud({ punti, giro: i + 1, livello: liv + 1 })
        setMsg({ testo: tutte ? `Tutte giuste, +${p}` : `${giuste} su ${L[0]}, +${p}`, esito: tutte ? 'ok' : 'no' })
        disegna(g, false, (o) => (o.bersaglio ? { pieno: scelte.includes(o) ? 'rgba(48,190,96,.6)' : 'rgba(252,212,0,.5)', bordo: scelte.includes(o) ? '#7BE59C' : '#FCD400' } : scelte.includes(o) ? { pieno: 'rgba(224,50,45,.55)', bordo: '#FF8A86' } : null))
        await new Promise((r) => setTimeout(r, tutte ? 1100 : 1700))
        liv = tutte ? Math.min(LIVELLI.length - 1, liv + 1) : giuste <= L[0] / 2 ? Math.max(0, liv - 1) : liv
      }
      if (vivo) onFine(prove, punti)
    }
    gioca()
    return () => { vivo = false; spegni() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="lettura campo-pieno segui">
      <canvas ref={tela} onPointerDown={(e) => tocca.current && tocca.current(e.clientX, e.clientY)} />
      <div className="tabellone">
        <div><b>{hud.punti}</b><span>punti</span></div>
        <div><b>{hud.giro}<small>/{giri}</small></b><span>azione</span></div>
        <div><b>{hud.livello}</b><span>livello</span></div>
        <button type="button" onClick={onEsci}>Esci</button>
      </div>
      {msg.testo && <div className={`striscia bassa ${msg.esito || ''}`}>{msg.testo}{msg.restano > 0 && msg.restano < 9 && <small> ancora {msg.restano}</small>}</div>}
    </div>
  )
}

export default function Segui({ record, onRecord, onEsci }) {
  const g = SPE.segui
  const [fase, setFase] = useState('intro')
  const [giri, setGiri] = useState(8)
  const [ris, setRis] = useState(null)
  useEffect(() => { window.scrollTo(0, 0) }, [fase])
  if (fase === 'gioco') {
    return (
      <Partita giri={giri} onEsci={() => setFase('intro')} onFine={(prove, punti) => {
        setRis({ prove, punti, nuovo: record == null || punti > record })
        onRecord('segui', punti)
        setFase('fine')
      }} />
    )
  }
  if (fase === 'fine') {
    const tot = ris.prove.reduce((a, p) => a + p.n, 0), ok = ris.prove.reduce((a, p) => a + p.giuste, 0)
    const perc = Math.round((ok / tot) * 100)
    const numeri = [2, 3, 4].map((n) => { const x = ris.prove.filter((p) => p.n === n); return { n, tot: x.length, tutte: x.filter((p) => p.giuste === n).length } }).filter((x) => x.tot)
    const max = Math.max(0, ...ris.prove.filter((p) => p.giuste === p.n).map((p) => p.n))
    return (
      <div className="pagina">
        <Barra titolo={g.nome} sotto={g.funzione} onIndietro={onEsci} />
        <div className="esito-grande">
          <div className="tabellone fermo">
            <div><b>{ris.punti}</b><span>punti</span></div>
            <div><b>{perc}<small>%</small></b><span>giuste</span></div>
            <div><b>{Math.max(...ris.prove.map((p) => p.livello))}<small>/8</small></b><span>livello</span></div>
          </div>
          <Stelle n={perc >= 92 ? 3 : perc >= 78 ? 2 : perc >= 60 ? 1 : 0} />
          <p>{max ? <>Hai seguito bene fino a <b>{max} giocatrici</b> insieme.</> : 'Nessuna azione con tutte le giocatrici giuste.'}</p>
          {ris.nuovo ? <p className="record">Nuovo record di oggi</p> : <p className="record">Record di oggi: <b>{record}</b></p>}
        </div>
        <div className="azioni-fine"><button type="button" className="btn-avvia grande" onClick={() => setFase('gioco')}>Rigioca</button></div>
        <Sezione titolo="Quante ne segui">
          <div className="tabella">
            {numeri.map((x) => <div key={x.n} className="tab-riga"><span>{x.n} giocatrici da seguire</span><span className="esito">{x.tutte} su {x.tot} senza errori</span></div>)}
          </div>
        </Sezione>
        <p className="nota centro">Il risultato non viene salvato.</p>
        <div className="azioni-fine">
          <button type="button" className="btn-secondario" onClick={() => setFase('intro')}>Istruzioni</button>
          <button type="button" className="btn-testo" onClick={onEsci}>Torna ai giochi</button>
        </div>
        <Firma />
      </div>
    )
  }
  return (
    <div className="pagina">
      <Barra titolo={g.nome} sotto={g.funzione} onIndietro={onEsci} />
      <Sezione titolo="Come si gioca">
        <ol className="regole">
          <li>Nel campo avversario si illuminano 2 giocatrici: sono quelle da seguire.</li>
          <li>Le luci si spengono e tutte si muovono per qualche secondo. Guarda il centro del campo e tienile d’occhio insieme.</li>
          <li>Quando si fermano, tocca le giocatrici che seguivi.</li>
        </ol>
        <p className="nota">Se le trovi tutte, diventano 3 e poi 4, e corrono più veloci.</p>
      </Sezione>
      <Sezione titolo="Partita">
        <Riga etichetta="Azioni"><Segmenti valore={giri} onChange={setGiri} opzioni={[5, 8, 12].map((x) => ({ id: x, nome: String(x) }))} /></Riga>
      </Sezione>
      <div className="testo-guida">
        <p><b>In campo.</b> Vedere insieme l’alzatrice, le attaccanti e le compagne mentre la palla è in gioco.</p>
        <p className="tenue">Versione breve di un test usato nella ricerca ({g.base}). Serve per allenarsi e giocare: non è un test diagnostico.</p>
      </div>
      {record != null && <p className="record">Record di oggi: <b>{record}</b> punti</p>}
      <Firma />
      <AvviaFisso testo="Gioca" nota={`${giri} azioni, circa ${Math.round(giri * 11 / 60) || 1} min`} onClick={() => { audio.sbloccaAudio(); setFase('gioco') }} />
    </div>
  )
}
