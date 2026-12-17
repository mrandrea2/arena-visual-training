export function Freccia({ ang, colore, size = 100 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: `rotate(${ang}deg)` }} aria-hidden="true">
      <polygon points="50,4 92,48 64,48 64,96 36,96 36,48 8,48" fill={colore} />
    </svg>
  )
}

export function sfondo(st, imp) {
  if (st && st.tipo === 'colori' && imp.segnale !== 'sonoro') return st.colore
  return '#050B18'
}

export default function Stimolo({ st, imp }) {
  if (!st) return null
  if (imp.segnale === 'sonoro') {
    return (
      <div className="centro-schermo suono" aria-live="polite">
        <svg viewBox="0 0 24 24" width="90" height="90" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" /></svg>
      </div>
    )
  }
  if (st.tipo === 'frecce') return <div className="centro-schermo"><Freccia ang={st.ang} colore={st.colore} size="68vmin" /></div>
  if (st.tipo === 'numeri') return <div className="centro-schermo numero-grande">{st.testo}</div>
  return null
}
