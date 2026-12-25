import { useEffect, useMemo, useRef, useState } from 'react'
import { AZIONE_BASE, TIPI_AZIONE, creaSeduta, stimaSeduta } from '../azione.js'
import { creaOrologio, schermoAcceso, aTuttoSchermo } from '../orologio.js'
import * as audio from '../audio.js'
import Omino from './Omino.jsx'
import { Campo } from './Stimolo.jsx'
import { Barra, AvviaFisso, Firma, Comandi, InPausa, AntennaTempo, minuti } from './Base.jsx'
import { Sezione, Riga, Segmenti, Stepper } from './Controlli.jsx'

function Impostazioni({ ruolo, imp, set, onAvvia, onEsci }) {
  const durata = useMemo(() => stimaSeduta(ruolo, imp), [ruolo, imp])
  const libero = ruolo.id === 'libero'
  return (
    <div className="pagina">
      <Barra titolo={ruolo.nome} sotto="Azione di gioco" onIndietro={onEsci} destra={<Omino posa={ruolo.posa} alto={ruolo.posa === 'bagher' ? 56 : 70} divisa={libero ? 'libero' : 'avversaria'} />} />
      <div className="testo-guida">
        <p>Lo schermo chiama le azioni di uno scambio, una dopo l’altra: fai il gesto nella zona indicata e resta pronta per la successiva. Ogni scambio è diverso.</p>
        <p>Si fa in campo, senza palla. Telefono dall’altra parte della rete o a 3-4 m, all’altezza degli occhi.</p>
        <p>Gli scambi durano come in partita: di solito 4-10 secondi, ogni tanto di più.</p>
      </div>
      <div className="legenda-azioni">
        {Object.entries(TIPI_AZIONE).filter(([k]) => !(libero && ['muro', 'attacco', 'battuta'].includes(k)) && !(ruolo.id === 'centrale' && ['difesa', 'alzata', 'battuta', 'copertura'].includes(k))).map(([k, t]) => (
          <span key={k} style={{ background: t.colore, color: t.testo }}>{t.nome}</span>
        ))}
      </div>

      <Sezione titolo="Scambi">
        {ruolo.linee && (
          <Riga etichetta="Posizione"><Segmenti valore={imp.linea} onChange={(v) => set({ linea: v })} opzioni={[{ id: 'mista', nome: 'Tutte e due' }, { id: 'prima', nome: 'Prima linea' }, { id: 'seconda', nome: 'Seconda linea' }]} /></Riga>
        )}
        <Riga etichetta="Scambi per serie"><Stepper valore={imp.scambi} min={2} max={15} onChange={(v) => set({ scambi: v })} /></Riga>
        <Riga etichetta="Pausa tra gli scambi" aiuto="In partita di solito 19-29 secondi"><Stepper valore={imp.pausa} min={8} max={45} passo={1} onChange={(v) => set({ pausa: v })} formato={(v) => `${v} s`} /></Riga>
        <Riga etichetta="Serie"><Stepper valore={imp.serie} min={1} max={5} onChange={(v) => set({ serie: v })} /></Riga>
        {imp.serie > 1 && <Riga etichetta="Recupero tra le serie"><Stepper valore={imp.recupero} min={30} max={240} passo={10} onChange={(v) => set({ recupero: v })} formato={(v) => minuti(v)} /></Riga>}
        <Riga etichetta="Ritmo" aiuto={imp.ritmo === 'lento' ? 'Più tempo per ogni azione: per imparare gli spostamenti' : 'Una nuova azione ogni secondo e mezzo circa'}>
          <Segmenti valore={imp.ritmo} onChange={(v) => set({ ritmo: v })} opzioni={[{ id: 'lento', nome: 'Tecnico' }, { id: 'gara', nome: 'Gara' }]} />
        </Riga>
      </Sezione>

      {!libero && (
        <Sezione titolo="Salti">
          <Riga etichetta="Massimo di salti" aiuto="Arrivata al massimo, muro e attacco si fanno a terra">
            <Segmenti valore={imp.salti} onChange={(v) => set({ salti: v })} opzioni={[{ id: 0, nome: 'Senza' }, { id: 12, nome: '12' }, { id: 24, nome: '24' }, { id: 40, nome: '40' }]} />
          </Riga>
          <p className="nota">{imp.salti === 0 ? 'Muro: spostamento e braccia alte. Attacco: rincorsa e colpo, sempre con i piedi a terra.' : 'Conta anche i salti già fatti oggi. Il giorno prima della partita o dopo tanto gioco: 24 in tutto.'}</p>
        </Sezione>
      )}
      <Sezione titolo="Suono">
        <Segmenti valore={imp.suono} onChange={(v) => set({ suono: v })} opzioni={[{ id: 'off', nome: 'Muto' }, { id: 'beep', nome: 'Beep' }, { id: 'voce', nome: 'Voce' }]} />
      </Sezione>
      <p className="nota">Fermati se compare dolore, se atterri rigida o se arrivi in ritardo su più azioni di fila.</p>
      <Firma />
      <AvviaFisso nota={`${imp.serie} × ${imp.scambi} scambi, circa ${minuti(Math.round(durata / 10) * 10)}`} onClick={onAvvia} />
    </div>
  )
}

function Corsa({ ruolo, imp, onFine }) {
  const O = useRef(null)
  const mio = useRef(0)
  const [v, setV] = useState({ fase: 'conto', n: 3 })
  const [pausa, setPausa] = useState(false)
  const [tornata, setTornata] = useState(0)

  useEffect(() => {
    const orologio = creaOrologio()
    O.current = orologio
    const id = ++mio.current
    const spegni = schermoAcceso()
    const seduta = creaSeduta(ruolo, imp)
    const totale = imp.serie * imp.scambi
    const agg = (x) => { if (id === mio.current) setV((p) => ({ ...p, ...x })) }
    const conta = { scambi: 0, salti: 0, lavoro: 0, piu: 0 }
    const suona = imp.suono !== 'off'
    async function svolgi() {
      for (let n = 3; n >= 1; n--) { agg({ fase: 'conto', n, serie: 1, scambio: 1, frazione: 1, salti: 0 }); if (suona) audio.bipConto(n === 1); await orologio.attendi(1000) }
      for (let s = 0; s < seduta.serie.length; s++) {
        for (let i = 0; i < seduta.serie[s].length; i++) {
          const sc = seduta.serie[s][i]
          if (suona) audio.fischietto(0.3)
          const t0 = orologio.adesso()
          for (let k = 0; k < sc.azioni.length; k++) {
            const a = sc.azioni[k]
            if (a.salta) conta.salti++
            agg({ fase: 'azione', a, k: `${s}-${i}-${k}`, serie: s + 1, scambio: i + 1, salti: conta.salti })
            if (imp.suono === 'voce') audio.parla(`${a.nome} ${a.dove}`, 1.3)
            else if (suona) audio.bip()
            await orologio.attendi(a.s * 1000)
          }
          const dur = (orologio.adesso() - t0) / 1000
          conta.scambi++; conta.lavoro += dur; conta.piu = Math.max(conta.piu, dur)
          if (suona) audio.fischietto(0.6)
          const ultimo = s === seduta.serie.length - 1 && i === seduta.serie[s].length - 1
          if (ultimo) break
          const cambioSerie = i === seduta.serie[s].length - 1
          const n0 = cambioSerie ? imp.recupero : imp.pausa
          for (let n = n0; n >= 1; n--) {
            agg({ fase: 'recupero', n, cambioSerie, prossimo: cambioSerie ? `Serie ${s + 2} di ${imp.serie}` : `Scambio ${i + 2} di ${imp.scambi}`, frazione: 1 - conta.scambi / totale, durata: dur })
            if (n <= 3 && suona) audio.bipConto(n === 1)
            await orologio.attendi(1000)
          }
        }
      }
      return true
    }
    svolgi().then(() => true, () => false).then((completo) => { if (id === mio.current) onFine({ completo, ...conta }) })
    return () => { mio.current++; orologio.ferma(); spegni(); audio.zittisci() }
  }, [tornata]) // eslint-disable-line react-hooks/exhaustive-deps

  const sospendi = () => { O.current.pausa(); audio.zittisci(); setPausa(true) }
  const riprendi = () => { O.current.riprendi(); setPausa(false) }
  const riavvia = () => { setPausa(false); setTornata((x) => x + 1) }
  const stop = () => { O.current.riprendi(); O.current.ferma() }
  const a = v.a
  const t = v.fase === 'azione' ? TIPI_AZIONE[a.tipo] : null
  const libero = ruolo.id === 'libero'

  return (
    <div className={`azione-gara ${v.fase}`} style={t ? { background: t.colore, color: t.testo } : undefined}>
      <AntennaTempo frazione={v.frazione ?? 1} />
      <div className="hud">
        <span>Scambio {v.scambio ?? 1}/{imp.scambi}</span>
        {!libero && <span>Salti {v.salti ?? 0}</span>}
      </div>
      <Comandi inPausa={pausa} onPausa={sospendi} onRiprendi={riprendi} onRiavvia={riavvia} onStop={stop} />
      {v.fase === 'conto' && <div className="lettura-conto" key={v.n}>{v.n}</div>}
      {v.fase === 'azione' && (
        <div className="az" key={v.k}>
          <div className="az-testo">
            <div className="az-nome" style={{ fontSize: `min(${Math.round(150 / Math.max(4, a.nome.length))}vw, 30vh)` }}>{a.nome}</div>
            <div className="az-dove">{a.dove}</div>
            {a.salto && <div className="az-salto">{a.salta ? 'con salto' : 'a terra'}</div>}
          </div>
          <div className="az-figure">
            <Omino posa={a.posa} alto={200} divisa={libero ? 'libero' : a.tipo === 'muro' ? 'avversaria' : 'arena'} className="az-omino" />
            <div className="az-campo"><Campo accesa={a.zona} {...(['difesa', 'alzata'].includes(a.tipo) ? { colore: '#0A2647', testoColore: '#FFFFFF', tinta: 'linee' } : {})} /></div>
          </div>
        </div>
      )}
      {v.fase === 'recupero' && (
        <div className="velo-recupero">
          <p>{v.cambioSerie ? 'Recupero' : 'Pausa'}</p>
          <div className="conto">{v.n}</div>
          <p>{v.prossimo}</p>
        </div>
      )}
      {pausa && <InPausa onRiprendi={riprendi} onRiavvia={riavvia} onStop={stop} />}
    </div>
  )
}

function Fine({ ruolo, imp, dati, onRipeti, onModifica, onEsci }) {
  return (
    <div className="pagina">
      <Barra titolo={ruolo.nome} sotto={dati.completo ? 'Azione completata' : 'Azione interrotta'} onIndietro={onEsci} />
      <div className="esito-grande">
        <div className="tabellone fermo">
          <div><b>{dati.scambi}</b><span>{dati.scambi === 1 ? 'scambio' : 'scambi'}</span></div>
          {ruolo.id !== 'libero' && <div><b>{dati.salti}</b><span>salti</span></div>}
          <div><b>{minuti(dati.lavoro)}</b><span>di gioco</span></div>
        </div>
        {dati.scambi > 1 && <p>Scambio medio {(dati.lavoro / dati.scambi).toFixed(1).replace('.', ',')} s, il più lungo {dati.piu.toFixed(1).replace('.', ',')} s.</p>}
        {ruolo.id !== 'libero' && dati.salti >= 24 && <p className="nota">Hai fatto {dati.salti} salti: segnali insieme a quelli del resto dell’allenamento.</p>}
      </div>
      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRipeti}>Ripeti</button>
        <button type="button" className="btn-secondario" onClick={onModifica}>Cambia impostazioni</button>
        <button type="button" className="btn-testo" onClick={onEsci}>Torna ai ruoli</button>
      </div>
      <p className="nota centro">Non viene salvato nulla.</p>
      <Firma />
    </div>
  )
}

export default function Azione({ ruolo, onEsci }) {
  const [imp, setImp] = useState({ ...AZIONE_BASE, ...(ruolo.id === 'libero' ? { salti: 0 } : {}) })
  const [fase, setFase] = useState('intro')
  const [dati, setDati] = useState(null)
  useEffect(() => { window.scrollTo(0, 0) }, [fase])
  const avvia = () => { audio.sbloccaAudio(); aTuttoSchermo(true); setFase('gara') }
  if (fase === 'gara') return <Corsa ruolo={ruolo} imp={imp} onFine={(d) => { aTuttoSchermo(false); setDati(d); setFase('fine') }} />
  if (fase === 'fine') return <Fine ruolo={ruolo} imp={imp} dati={dati} onRipeti={avvia} onModifica={() => setFase('intro')} onEsci={onEsci} />
  return <Impostazioni ruolo={ruolo} imp={imp} set={(p) => setImp((o) => ({ ...o, ...p }))} onAvvia={avvia} onEsci={onEsci} />
}
