import { useState } from 'react'
import { CONDIZIONI } from '../giochi.js'

// Colori validati sul fondo blu notte: blu e arancio + forme diverse, errori in rosso con ✕
const C0 = '#338ced'
const C1 = '#e76624'
const ERR = '#ff6b66'
const FONDO = '#0A2647'

const W = 360
const H = 240
const M = { l: 44, r: 10, t: 40, b: 30 }

function mediaMobile(punti, k = 5) {
  return punti.map((p, i) => {
    const fin = punti.slice(Math.max(0, i - k + 1), i + 1)
    return { x: p.t, y: fin.reduce((a, b) => a + b.rt, 0) / fin.length }
  })
}

export default function GraficoTempi({ gioco, prove, andamento }) {
  const [sel, setSel] = useState(null)
  const cond = CONDIZIONI[gioco.id]
  const nomeTipo = (t) => cond?.find((c) => c.id === t)?.nome
  const giuste = prove.filter((x) => x.esito === 'ok' && x.rt != null)
  const errori = prove.filter((x) => x.esito === 'errore' || x.esito === 'sbagliato' || x.esito === 'mancata')
  if (giuste.length < 3) return <p className="nota">Troppo poche risposte per disegnare il grafico.</p>

  const tMax = Math.max(...prove.map((x) => x.t), 1)
  const rtMax = Math.max(...giuste.map((x) => x.rt))
  const yMax = Math.max(600, Math.ceil(rtMax / 200) * 200)
  const sx = (t) => M.l + (t / tMax) * (W - M.l - M.r)
  const sy = (v) => H - M.b - (v / yMax) * (H - M.t - M.b)
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round((yMax / 4) * i))
  const secondi = Math.round(tMax / 1000)
  const passoX = secondi > 150 ? 60 : secondi > 70 ? 30 : 15
  const xTicks = Array.from({ length: Math.floor(secondi / passoX) + 1 }, (_, i) => i * passoX)
  const linea = mediaMobile(giuste).map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')
  const seconda = (x) => cond && x.tipo === cond[1].id

  // medie del primo e dell'ultimo terzo, come segmenti tratteggiati
  const terzo = tMax / 3
  const segmenti = andamento && andamento.rtA != null && andamento.rtB != null
    ? [{ x0: 0, x1: terzo, v: andamento.rtA, et: 'inizio' }, { x0: tMax - terzo, x1: tMax, v: andamento.rtB, et: 'fine' }]
    : []

  return (
    <div className="grafico">
      <div className="legenda">
        <span><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill={C0} /></svg>{cond ? cond[0].nome : 'Risposta giusta'}</span>
        {cond && <span><svg width="12" height="12"><rect x="1" y="1" width="10" height="10" fill={C1} /></svg>{cond[1].nome}</span>}
        <span><b className="x-err">✕</b>Errore o risposta saltata</span>
        <span><svg width="18" height="12"><path d="M1 6H17" stroke="#F3F6FC" strokeWidth="2" /></svg>Media degli ultimi 5</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="grafico-svg" role="img" aria-label="Tempi di risposta in millisecondi durante il gioco">
        {ticks.map((v) => (
          <g key={v}>
            <line x1={M.l} x2={W - M.r} y1={sy(v)} y2={sy(v)} stroke="rgba(255,255,255,.09)" />
            <text x={M.l - 6} y={sy(v)} textAnchor="end" dominantBaseline="central" className="asse">{v}</text>
          </g>
        ))}
        <text x={4} y={12} className="asse">ms</text>
        {xTicks.map((s) => (
          <text key={s} x={sx(s * 1000)} y={H - 10} textAnchor="middle" className="asse">{s}″</text>
        ))}
        {segmenti.map((g) => (
          <g key={g.et}>
            <line x1={sx(g.x0)} x2={sx(g.x1)} y1={sy(g.v)} y2={sy(g.v)} stroke="#FFD200" strokeWidth="2" strokeDasharray="5 4" />
            <text x={g.et === 'inizio' ? sx(g.x0) + 2 : sx(g.x1) - 2} y={M.t + 2} textAnchor={g.et === 'inizio' ? 'start' : 'end'}
              className="etichetta-media" stroke={FONDO} strokeWidth="4" paintOrder="stroke">media {g.et}: {Math.round(g.v)} ms</text>
          </g>
        ))}
        {giuste.map((x) => (seconda(x)
          ? <rect key={x.indice} x={sx(x.t) - 4} y={sy(x.rt) - 4} width="8" height="8" fill={C1} stroke={FONDO} strokeWidth="1.5" />
          : <circle key={x.indice} cx={sx(x.t)} cy={sy(x.rt)} r="4" fill={C0} stroke={FONDO} strokeWidth="1.5" />))}
        <path d={linea} fill="none" stroke="#F3F6FC" strokeWidth="2" strokeLinejoin="round" opacity=".9" />
        {errori.map((x) => (
          <text key={'e' + x.indice} x={sx(x.t)} y={M.t - 26} textAnchor="middle" dominantBaseline="central" className="x-err-svg" fill={ERR}>✕</text>
        ))}
        {/* zone di tocco più grandi dei punti */}
        {prove.map((x) => (
          <rect key={'h' + x.indice} x={sx(x.t) - 6} y={M.t - 34} width="12" height={H - M.b - M.t + 34}
            fill="transparent" onPointerDown={() => setSel(x)} />
        ))}
        {sel && <line x1={sx(sel.t)} x2={sx(sel.t)} y1={M.t - 4} y2={H - M.b} stroke="rgba(255,255,255,.45)" />}
      </svg>
      <p className="grafico-tocca">
        {sel
          ? <>Prova {sel.indice}, a {Math.round(sel.t / 1000)}″: {sel.rt != null && sel.esito === 'ok' ? `${sel.rt} ms` : { errore: 'errore', sbagliato: 'tasto sbagliato', mancata: 'saltata', inibito: 'giusto non toccare', ok: 'giusta' }[sel.esito]}{nomeTipo(sel.tipo) ? ` (${nomeTipo(sel.tipo).toLowerCase()})` : ''}</>
          : 'Tocca il grafico per vedere una singola prova.'}
      </p>
    </div>
  )
}
