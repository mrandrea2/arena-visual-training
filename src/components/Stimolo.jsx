import { ZONE_GRIGLIA } from '../data.js'

const DIM = { S: 34, M: 50, L: 68 }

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
  return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">{p}</svg>
}

export function Freccia({ ang, colore, size = 100 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: `rotate(${ang}deg)` }} aria-hidden="true">
      <polygon points="50,2 98,52 70,52 70,98 30,98 30,52 2,52" fill={colore} strokeLinejoin="round" />
    </svg>
  )
}

export function Campo({ accesa, colore, mini = false }) {
  // mezzo campo 9x9 m visto da dietro: rete in alto, linea dei 3 m
  const celle = ZONE_GRIGLIA.map((z, i) => {
    const col = i % 3
    const riga = Math.floor(i / 3)
    const x = 10 + col * 100
    const y = riga === 0 ? 22 : 122
    const h = riga === 0 ? 100 : 200
    const on = accesa === z
    return (
      <g key={z}>
        <rect x={x} y={y} width="100" height={h} fill={on ? colore : 'rgba(255,255,255,0.04)'} />
        <text x={x + 50} y={y + h / 2} textAnchor="middle" dominantBaseline="central"
          fontSize={on ? 78 : 34} fontWeight="800" fill={on ? 'rgba(11,30,63,0.9)' : 'rgba(255,255,255,0.28)'}
          fontFamily="inherit">{z}</text>
      </g>
    )
  })
  return (
    <svg viewBox="0 0 320 332" className={mini ? 'campo mini' : 'campo'} aria-label={accesa ? `Zona ${accesa}` : 'Campo'}>
      <rect x="10" y="22" width="300" height="300" fill="#C9652B" opacity="0.35" />
      {celle}
      <rect x="10" y="22" width="300" height="300" fill="none" stroke="#fff" strokeWidth="4" />
      <line x1="10" y1="122" x2="310" y2="122" stroke="#fff" strokeWidth="3" />
      <line x1="110" y1="22" x2="110" y2="322" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="6 6" />
      <line x1="210" y1="22" x2="210" y2="322" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="6 6" />
      <rect x="0" y="10" width="320" height="10" fill="#fff" />
      <text x="160" y="8" textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.7)" fontFamily="inherit" letterSpacing="2">RETE</text>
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
  const size = `${vmin}vmin`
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
          <Freccia ang={st.dir.ang} colore={st.colore.hex} size={`${Math.min(vmin * 1.4, 86)}vmin`} />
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
            : <div className="stim-testo" style={{ color: st.colore.hex, fontSize: `${vmin * 0.9}vmin` }}>{st.testo}</div>}
        </div>
      )
    case 'stroop':
      return (
        <div className="stim-pos" style={stilePos}>
          <div className="stim-parola" style={{ color: st.colore.hex, fontSize: `${vmin * 0.32}vmin` }}>{st.parolaTesto}</div>
        </div>
      )
    case 'periferica': {
      const d = { S: 9, M: 14, L: 20 }[imp.perifDim] || 14
      return (
        <div className="stim-pos" style={{ left: `${st.pos.x}%`, top: `${st.pos.y}%` }}>
          <div className="stim-cerchio" style={{ width: `${d}vmin`, height: `${d}vmin`, background: st.colore.hex }} />
        </div>
      )
    }
    default:
      return null
  }
}
