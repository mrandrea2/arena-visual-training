// Pezzi comuni: rete, antenna, testate, tasti fissi, firma.
export function Rete() {
  return (
    <div className="rete" aria-hidden="true">
      <span className="antenna sx" />
      <span className="antenna dx" />
    </div>
  )
}

// Antenna di gara usata come tempo che resta: si accorcia dall'alto
export function AntennaTempo({ frazione = 1 }) {
  return (
    <div className="antenna-tempo" aria-hidden="true">
      <span style={{ transform: `translateY(${(1 - Math.max(0, Math.min(1, frazione))) * 100}%)` }} />
    </div>
  )
}

export function Firma() {
  return <footer className="firma">Creato da Andrea Bertelli</footer>
}

export function Barra({ titolo, sotto, onIndietro, destra }) {
  return (
    <header className="barra">
      {onIndietro && (
        <button type="button" className="indietro" onClick={onIndietro} aria-label="Indietro">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      )}
      <div className="barra-testo">
        <h1>{titolo}</h1>
        {sotto && <p>{sotto}</p>}
      </div>
      {destra}
    </header>
  )
}

export function AvviaFisso({ testo = 'Avvia', nota, onClick, disabled }) {
  return (
    <>
      <div className="spazio-avvia" />
      <div className="avvia-fisso">
        <div className="avvia-dentro">
          {nota && <div className="stima">{nota}</div>}
          <button type="button" className="btn-avvia" onClick={onClick} disabled={disabled}>{testo}</button>
        </div>
      </div>
    </>
  )
}

const ICONE = {
  riavvia: <path fill="currentColor" d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" />,
  pausa: <path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z" />,
  via: <path fill="currentColor" d="M7 4.5v15l12.5-7.5z" />,
  stop: <path fill="currentColor" d="M6 6h12v12H6z" />,
}
export function Icona({ id, size = 24 }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{ICONE[id]}</svg>
}

// Comandi in alto a destra durante gli esercizi in movimento
export function Comandi({ inPausa, onPausa, onRiprendi, onRiavvia, onStop }) {
  return (
    <div className="comandi" onPointerDown={(e) => e.stopPropagation()}>
      {onRiavvia && <button type="button" onClick={onRiavvia} aria-label="Ricomincia da capo"><Icona id="riavvia" /></button>}
      <button type="button" onClick={inPausa ? onRiprendi : onPausa} aria-label={inPausa ? 'Riprendi' : 'Pausa'}><Icona id={inPausa ? 'via' : 'pausa'} /></button>
      <button type="button" onClick={onStop} aria-label="Termina"><Icona id="stop" /></button>
    </div>
  )
}

export function InPausa({ onRiprendi, onRiavvia, onStop }) {
  return (
    <div className="pausa" onPointerDown={(e) => e.stopPropagation()}>
      <div className="pausa-titolo">In pausa</div>
      <button type="button" className="btn-avvia" onClick={onRiprendi}>Riprendi</button>
      {onRiavvia && <button type="button" className="btn-secondario" onClick={onRiavvia}>Ricomincia da capo</button>}
      <button type="button" className="btn-testo" onClick={onStop}>Termina</button>
    </div>
  )
}

export const virgola = (v) => String(v).replace('.', ',')
export const minuti = (s) => { const t = Math.round(s); return t >= 60 ? `${Math.floor(t / 60)}\u2032${String(t % 60).padStart(2, '0')}\u2033` : `${t}\u2033` }
