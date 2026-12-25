import { GES } from '../data.js'
import Omino from './Omino.jsx'

const DIM = { S: 34, M: 50, L: 68 }
// --u vale 1vmin a schermo intero; nell'anteprima delle impostazioni è più piccola
const u = (n) => `calc(${n} * var(--u, 1vmin))`

export function Forma({ id, colore, size = 100 }) {
  const c = colore
  const p = {
    cerchio: <circle cx="50" cy="50" r="44" fill={c} />,
    quadrato: <rect x="8" y="8" width="84" height="84" rx="6" fill={c} />,
    triangolo: <polygon points="50,6 95,90 5,90" fill={c} />,
    stella: <polygon points="50,4 61,37 96,37 68,58 79,92 50,71 21,92 32,58 4,37 39,37" fill={c} />,
    rombo: <polygon points="50,3 96,50 50,97 4,50" fill={c} />,
    croce: <polygon points="36,4 64,4 64,36 96,36 96,64 64,64 64,96 36,96 36,64 4,64 4,36 36,36" fill={c} />,
  }[id]
  return <svg viewBox="0 0 100 100" style={{ width: size, height: size }} aria-hidden="true">{p}</svg>
}

export function Freccia({ ang, colore, size = 100 }) {
  return (
    <svg viewBox="0 0 100 100" style={{ width: size, height: size, transform: `rotate(${ang}deg)` }} aria-hidden="true">
      <polygon points="50,2 98,52 70,52 70,98 30,98 30,52 2,52" fill={colore} strokeLinejoin="round" />
    </svg>
  )
}

// Mezzo campo 9 x 9 m. Il nostro si vede da dietro (rete in alto, zone 4-3-2 davanti);
// quello avversario si vede dalla nostra parte (rete in basso, zone 2-3-4 vicino alla rete).
// tinta: "spento" (stimoli su fondo scuro), "linee" (solo linee, sul colore di fondo), "arancio" (disegni)
export function Campo({ accesa = null, colore = '#FCD400', avversario = false, tinta = 'spento', numeri = true, testo = null, testoColore = '#0A2647', className = 'campo', children }) {
  const righe = avversario ? [[1, 6, 5], [2, 3, 4]] : [[4, 3, 2], [5, 6, 1]]
  const altezze = avversario ? [200, 100] : [100, 200]
  const y0 = avversario ? 8 : 26
  const fondo = { spento: 'rgba(255,255,255,.05)', linee: 'transparent', arancio: '#DC6C31' }[tinta]
  const linea = tinta === 'linee' ? 'currentColor' : '#FFFFFF'
  const celle = []
  let y = y0
  righe.forEach((r, ri) => {
    r.forEach((z, ci) => {
      const on = accesa === z
      celle.push(
        <g key={z}>
          <rect x={10 + ci * 100} y={y} width="100" height={altezze[ri]} fill={on ? colore : fondo} />
          {(numeri || (on && testo)) && (
            <text x={60 + ci * 100} y={y + altezze[ri] / 2 + 2} textAnchor="middle" dominantBaseline="central" className="campo-n"
              fontSize={on ? 84 : 36} fill={on ? testoColore : linea} opacity={on ? 1 : tinta === 'arancio' ? 0.75 : 0.34}>{on && testo ? testo : z}</text>
          )}
        </g>,
      )
    })
    y += altezze[ri]
  })
  const tre = avversario ? y0 + 200 : y0 + 100
  const rete = avversario ? y0 + 300 : y0 - 12
  return (
    <svg viewBox="0 0 320 334" className={className} role="img" aria-label={accesa ? `Zona ${accesa}` : 'Mezzo campo'}>
      {celle}
      <path d={`M110 ${y0}V${y0 + 300}M210 ${y0}V${y0 + 300}`} stroke={linea} strokeOpacity=".28" strokeWidth="2" strokeDasharray="7 8" fill="none" />
      <path d={`M10 ${tre}H310`} stroke={linea} strokeWidth="5" />
      <rect x="10" y={y0} width="300" height="300" fill="none" stroke={linea} strokeWidth="6" />
      <rect x="0" y={rete} width="320" height="12" fill={tinta === 'linee' ? 'currentColor' : '#FFFFFF'} />
      {tinta !== 'linee' && [4, 308].map((x) => <g key={x}><rect x={x} y={rete - 2} width="8" height="16" fill="#E0322D" /></g>)}
      {children}
    </svg>
  )
}

// Disegna lo stimolo corrente. Restituisce anche lo sfondo (per il colore pieno).
export function sfondoStimolo(st, imp) {
  if (!st) return null
  if (st.tipo === 'colore' && (imp.visual === 'pieno' || st.key === 'finta') && !st.soloAudio) return st.colore.hex
  return null
}

export default function Stimolo({ st, imp }) {
  if (!st) return null
  const vmin = DIM[imp.dimensione] || 50
  const size = u(vmin)
  const stilePos = { left: `${st.pos?.x ?? 50}%`, top: `${st.pos?.y ?? 50}%` }

  if (st.soloAudio && !imp.audioMostra) {
    return (
      <div className="stim-audio" aria-live="polite">
        <svg viewBox="0 0 24 24" width="80" height="80" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>
      </div>
    )
  }

  switch (st.tipo) {
    case 'colore':
      if (imp.visual === 'pieno' || st.key === 'finta') {
        return (imp.mostraAzione && st.azione)
          ? <div className="stim-azione" style={{ color: st.colore.testo }}>{st.azione}</div>
          : null
      }
      return (
        <div className="stim-pos" style={stilePos}>
          <div className="stim-cerchio" style={{ width: size, height: size, background: st.colore.hex }} />
          {imp.mostraAzione && st.azione && <div className="stim-etichetta">{st.azione}</div>}
        </div>
      )
    case 'freccia':
      return (
        <div className="stim-pos" style={stilePos}>
          <Freccia ang={st.dir.ang} colore={st.colore.hex} size={u(Math.min(vmin * 1.4, 86))} />
          {imp.mostraTesto && <div className="stim-etichetta">{st.dir.nome}</div>}
        </div>
      )
    case 'zona':
      return <div className="stim-campo"><Campo accesa={st.zona} colore={st.colore.hex} /></div>
    case 'simbolo':
      return (
        <div className="stim-pos" style={stilePos}>
          {st.forma
            ? <Forma id={st.forma} colore={st.colore.hex} size={size} />
            : <div className="stim-testo" style={{ color: st.colore.hex, fontSize: u(vmin * 0.9) }}>{st.testo}</div>}
        </div>
      )
    case 'gesto':
      return (
        <div className="stim-pos stim-gesto" style={{ left: '50%', top: '50%' }}>
          <Omino posa={GES[st.key].posa} alto={260} margine={2} className="stim-omino" />
          {imp.mostraGesto !== false && <div className="stim-etichetta">{st.nome}</div>}
        </div>
      )
    case 'stroop':
      return (
        <div className="stim-pos" style={stilePos}>
          <div className="stim-parola" style={{ color: st.colore.hex, fontSize: u(vmin * 0.36) }}>{st.parolaTesto}</div>
        </div>
      )
    case 'periferica': {
      const d = { S: 9, M: 14, L: 20 }[imp.perifDim] || 14
      return (
        <div className="stim-pos" style={{ left: `${st.pos.x}%`, top: `${st.pos.y}%` }}>
          <div className="stim-cerchio" style={{ width: u(d), height: u(d), background: st.colore.hex }} />
        </div>
      )
    }
    default:
      return null
  }
}
