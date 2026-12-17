import Stimolo, { sfondo } from './Stimolo.jsx'

const Ico = {
  pausa: <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>,
  play: <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M7 5v14l12-7z" /></svg>,
  riavvia: <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" /></svg>,
  stop: <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6 6h12v12H6z" /></svg>,
}

export default function Esecuzione({ stato, imp, onPausa, onRiprendi, onRiavvia, onStop }) {
  const fase = stato?.fase || 'pronto'
  const st = fase === 'stimolo' ? stato.stimolo : null
  const inSerie = fase === 'stimolo' || fase === 'attesa' || fase === 'vai'

  return (
    <div className="esecuzione" style={{ background: sfondo(st, imp) }}>
      {inSerie && (
        <div className="hud">
          <span>Serie {stato.serie}/{imp.serie}</span>
          <span>{stato.restante ?? imp.durata}"</span>
        </div>
      )}
      <div className="comandi">
        <button type="button" onClick={onRiavvia} aria-label="Ricomincia da capo">{Ico.riavvia}</button>
        <button type="button" onClick={stato?.inPausa ? onRiprendi : onPausa} aria-label={stato?.inPausa ? 'Riprendi' : 'Pausa'}>
          {stato?.inPausa ? Ico.play : Ico.pausa}
        </button>
        <button type="button" onClick={onStop} aria-label="Termina">{Ico.stop}</button>
      </div>

      {fase === 'conto' && (
        <div className="centro-schermo colonna">
          <div className="conto" key={stato.valore}>{stato.valore}</div>
          <div className="sotto">Preparati</div>
        </div>
      )}

      {fase === 'attesa' && imp.segnale !== 'sonoro' && <div className="centro-schermo fissazione">+</div>}

      {fase === 'stimolo' && <Stimolo st={st} imp={imp} />}
      {fase === 'stimolo' && stato.sequenza && <div className="sequenza">{stato.sequenza}</div>}

      {fase === 'vai' && <div className="centro-schermo vai">VAI!</div>}

      {fase === 'pausa' && (
        <div className="centro-schermo colonna">
          <div className="sotto oro">Pausa</div>
          <div className="conto">{stato.valore}</div>
          <div className="sotto">Poi serie {stato.prossima} di {imp.serie}</div>
        </div>
      )}

      {stato?.inPausa && (
        <div className="velo">
          <div className="velo-titolo">In pausa</div>
          <button type="button" className="btn-avvia" onClick={onRiprendi}>Riprendi</button>
          <button type="button" className="btn-secondario" onClick={onRiavvia}>Ricomincia da capo</button>
          <button type="button" className="btn-testo" onClick={onStop}>Termina</button>
        </div>
      )}
    </div>
  )
}
