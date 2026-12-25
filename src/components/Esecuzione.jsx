import Stimolo, { sfondoStimolo, Campo } from './Stimolo.jsx'
import { AntennaTempo, Comandi, InPausa } from './Base.jsx'

export default function Esecuzione({ stato, imp, onTocco, onPausa, onRiprendi, onRiavvia, onStop }) {
  const st = stato?.fase === 'stimolo' ? stato.stimolo : null
  const chiaro = imp.sfondo === 'chiaro'
  const bg = sfondoStimolo(st, imp) || (chiaro ? '#F4F1EA' : '#050B18')
  const fase = stato?.fase || 'pronto'
  const fb = stato?.feedback
  const tocco = imp.risposta === 'tocco' && imp.modo !== 'memoria'
  const conPeriferica = imp.modo === 'periferica' || (imp.modo === 'mix' && imp.mixTipi?.includes('periferica'))
  const frazione = ['stimolo', 'attesa', 'esegui'].includes(fase) ? (stato.restante ?? imp.durataSerie) / imp.durataSerie : fase === 'recupero' ? 0 : 1

  return (
    <div className={`esecuzione ${chiaro ? 'chiaro' : ''}`} style={{ background: bg }} onPointerDown={() => onTocco()}>
      {imp.hud && <AntennaTempo frazione={frazione} />}
      {imp.hud && fase !== 'conto' && (
        <div className="hud">
          <span>Serie {stato?.serie ?? 1}/{imp.serie}</span>
          <span>{fase === 'recupero' ? 'Recupero' : `${stato?.restante ?? imp.durataSerie}\u2033`}</span>
        </div>
      )}
      <Comandi inPausa={stato?.inPausa} onPausa={onPausa} onRiprendi={onRiprendi} onRiavvia={onRiavvia} onStop={onStop} />

      {conPeriferica && (fase === 'stimolo' || fase === 'attesa') && <div className="fissazione" aria-hidden="true">+</div>}

      {fase === 'conto' && (
        <div className="grande-centro">
          <div className="conto" key={stato.valore}>{stato.valore}</div>
          <div className="sotto">{tocco ? 'Tocca lo schermo appena vedi lo stimolo' : 'Preparati'}</div>
        </div>
      )}

      {fase === 'stimolo' && <Stimolo st={st} imp={imp} />}
      {fase === 'stimolo' && stato.sequenza && <div className="sequenza-indice">{stato.sequenza.k} di {stato.sequenza.tot}</div>}
      {fase === 'attesa' && imp.modo === 'zone' && <div className="stim-campo spento"><Campo accesa={null} /></div>}

      {fase === 'esegui' && (
        <div className="grande-centro">
          <div className="vai">VAI!</div>
          <div className="conto piccolo">{stato.valore}</div>
        </div>
      )}

      {fase === 'recupero' && (
        <div className="grande-centro">
          <div className="sotto">Recupero</div>
          <div className="conto">{stato.valore}</div>
          <div className="sotto">Prossima: serie {stato.prossima} di {imp.serie}</div>
        </div>
      )}

      {tocco && fb && imp.hud && (
        <div key={fb.n} className={`feedback ${fb.esito}`}>
          {fb.esito === 'ok' && `${fb.rt} ms`}
          {fb.esito === 'errore' && 'Qui dovevi restare ferma'}
          {fb.esito === 'anticipo' && 'Troppo presto'}
        </div>
      )}

      {stato?.inPausa && <InPausa onRiprendi={onRiprendi} onRiavvia={onRiavvia} onStop={onStop} />}
    </div>
  )
}
