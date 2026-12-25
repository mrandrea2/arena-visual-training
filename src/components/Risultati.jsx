import { Barra, Firma } from './Base.jsx'
import { Sezione } from './Controlli.jsx'

function media(a) { return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null }

export default function Risultati({ ris, titolo, onRipeti, onModifica, onHome }) {
  const { registro, anticipi, tocco, imp, completato, durataMs } = ris
  const rt = registro.filter((r) => r.esito === 'ok' && r.rt != null).map((r) => r.rt)
  const go = registro.filter((r) => !r.nogo)
  const nogo = registro.filter((r) => r.nogo)
  const mancate = registro.filter((r) => r.esito === 'mancata').length
  const errori = registro.filter((r) => r.esito === 'errore').length
  const min = Math.floor(durataMs / 60000)
  const sec = Math.round((durataMs % 60000) / 1000)
  const perSerie = Array.from({ length: imp.serie }, (_, i) => {
    const r = registro.filter((x) => x.serie === i + 1)
    return { serie: i + 1, n: r.length, media: media(r.filter((x) => x.esito === 'ok' && x.rt != null).map((x) => x.rt)) }
  }).filter((x) => x.n > 0)

  const quanti = imp.modo === 'memoria' ? 'sequenze' : 'stimoli'
  const presi = go.length ? Math.round((go.filter((r) => r.esito === 'ok').length / go.length) * 100) : 0

  return (
    <div className="pagina">
      <Barra titolo={titolo} sotto={completato ? 'Allenamento completato' : 'Allenamento interrotto'} onIndietro={onHome} />
      <div className="esito-grande">
        <div className="tabellone fermo">
          {tocco && <div><b>{media(rt) ?? '\u2013'}<small> ms</small></b><span>in media</span></div>}
          <div><b>{registro.length}</b><span>{quanti}</span></div>
          <div><b>{min > 0 ? `${min}\u2032${String(sec).padStart(2, '0')}` : `${sec}\u2033`}</b><span>durata</span></div>
        </div>
      </div>

      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRipeti}>Ripeti</button>
        <button type="button" className="btn-secondario" onClick={onModifica}>Modifica impostazioni</button>
        <button type="button" className="btn-testo" onClick={onHome}>Torna agli esercizi</button>
      </div>

      {tocco && (
        <Sezione titolo="In numeri">
          <div className="tabella">
            <div className="tab-riga"><span>Risposta più veloce</span><span className="esito">{rt.length ? `${Math.min(...rt)} ms` : '\u2013'}</span></div>
            <div className="tab-riga"><span>Stimoli mancati</span><span className="esito">{mancate}</span></div>
            <div className="tab-riga"><span>Tocchi in anticipo</span><span className="esito">{anticipi}</span></div>
            {imp.modo === 'gonogo' && <div className="tab-riga"><span>Colori giusti presi</span><span className="esito">{presi}%</span></div>}
            {imp.modo === 'gonogo' && <div className="tab-riga"><span>Tocchi sul colore sbagliato</span><span className="esito">{errori} su {nogo.length}</span></div>}
            {perSerie.length > 1 && perSerie.map((p) => (
              <div key={p.serie} className="tab-riga"><span>Serie {p.serie}, tempo medio</span><span className="esito">{p.media != null ? `${p.media} ms` : '\u2013'}</span></div>
            ))}
          </div>
        </Sezione>
      )}

      <details className="dettaglio">
        <summary>Tutti gli stimoli ({registro.length})</summary>
        <div className="tabella scorri">
          {registro.map((r, i) => (
            <div key={i} className="tab-riga">
              <span><b>{r.serie}.{r.indice}</b> {r.nome}{r.nogo ? ' (da non toccare)' : ''}{r.conflitto ? ' (voce diversa)' : ''}</span>
              <span className={`esito ${r.esito}`}>
                {r.esito === 'ok' && (r.rt != null ? `${r.rt} ms` : r.nogo ? 'ferma' : '')}
                {r.esito === 'mancata' && 'mancato'}
                {r.esito === 'errore' && 'errore'}
              </span>
            </div>
          ))}
        </div>
      </details>
      <p className="nota centro">I risultati non vengono salvati.</p>
      <Firma />
    </div>
  )
}
