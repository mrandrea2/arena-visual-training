import { useEffect, useRef, useState } from 'react'
import { COLORI_STROOP, valuta, riepilogo, analisi, CONDIZIONI } from '../giochi.js'
import { Freccia, Campo } from './Stimolo.jsx'
import GraficoTempi from './Grafico.jsx'
import { sbloccaAudio, tono, bipConto } from '../audio.js'
import { schermoAcceso } from '../orologio.js'
import { Barra, AvviaFisso, Firma } from './Base.jsx'
import { Sezione, Riga, Segmenti } from './Controlli.jsx'

const ANG = { sx: -90, dx: 90 }

function Maglia({ testo, size }) {
  return (
    <svg viewBox="0 0 120 120" style={{ width: size, height: size }} aria-hidden="true">
      <path d="M40 8 12 22 2 52l20 8 6-10v62h64V50l6 10 20-8-10-30L80 8c-3 9-11 14-20 14S43 17 40 8Z" fill="#1058A8" stroke="#FCD400" strokeWidth="3" strokeLinejoin="round" />
      <text x="60" y="75" textAnchor="middle" dominantBaseline="central" className="campo-n" fontSize="62" fill="#FFFFFF">{testo}</text>
    </svg>
  )
}

export function VistaGioco({ vista, piccolo }) {
  if (!vista) return null
  const campo = piccolo ? 'campo mini' : 'campo da-gioco'
  switch (vista.tipo) {
    case 'cifra':
      return vista.maglia
        ? <Maglia testo={vista.testo} size={piccolo ? 86 : `${58 * (vista.scala || 1)}vmin`} />
        : <div className="g-cifra" style={{ fontSize: piccolo ? 64 : `${34 * (vista.scala || 1)}vmin` }}>{vista.testo}</div>
    case 'maschera':
      return (
        <svg viewBox="0 0 100 100" className="g-maschera" aria-hidden="true">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="7" />
          <path d="M22 22 L78 78 M78 22 L22 78" stroke="currentColor" strokeWidth="7" />
        </svg>
      )
    case 'flanker':
      return (
        <div className="g-flanker">
          {vista.testo.split('').map((c, i) => (
            <Freccia key={i} ang={c === '<' ? -90 : 90} colore="#FFFFFF" size={piccolo ? 24 : '17vw'} />
          ))}
        </div>
      )
    case 'parola':
      return <div className="g-parola" style={{ color: vista.colore, fontSize: piccolo ? 34 : '19vw' }}>{vista.testo}</div>
    case 'freccia':
      return <Freccia ang={ANG[vista.dir]} colore={vista.colore} size={piccolo ? 72 : '64vmin'} />
    case 'lettera':
      return <div className="g-cifra" style={{ fontSize: piccolo ? 64 : '40vmin' }}>{vista.testo}</div>
    case 'sequenza':
      return <div className="g-sequenza">{vista.testo}</div>
    case 'zona':
      return <Campo avversario accesa={vista.zona} className={campo} numeri={false} testo={vista.zona ? String(vista.zona) : null} />
    case 'alzate':
      return <div className="g-alzate">{vista.zone.map((z, i) => <Campo key={i} avversario accesa={z} className="campo micro" numeri={false} testo={String(z)} />)}</div>
    case 'rotazione': {
      const prima = vista.zona >= 2 && vista.zona <= 4
      const colore = vista.esito && vista.esito !== 'ok' ? '#FF8A86' : '#FCD400'
      return (
        <div className="g-rotazione">
          <Campo avversario accesa={vista.zona} testo="A" colore={colore} className={campo} />
          {!piccolo && <p>{vista.avvio ? `L\u2019alzatrice parte in ${vista.zona}` : prima ? 'Prima linea: 2 attaccanti' : 'Seconda linea: 3 attaccanti'}</p>}
        </div>
      )
    }
    case 'segnale':
      return (
        <div className="g-segnale" key={vista.n}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {vista.gira
              ? <><path d="M50 14a36 36 0 1 1-33 21" fill="none" stroke="#FCD400" strokeWidth="13" /><polygon points="52,-4 52,33 80,14" fill="#FCD400" /></>
              : <path d="M16 38H84M16 64H84" stroke="#FFFFFF" strokeWidth="13" strokeLinecap="round" />}
          </svg>
          <b>{vista.gira ? 'GIRA' : 'FERME'}</b>
        </div>
      )
    default:
      return null
  }
}

function Intro({ gioco, opz, set, record, onInizia, onEsci }) {
  const testi = gioco.testi ? gioco.testi[opz.variante] : gioco
  return (
    <div className="pagina">
      <Barra titolo={gioco.nome} sotto={gioco.funzione} onIndietro={onEsci} />
      {gioco.varianti && <div className="stacca"><Segmenti valore={opz.variante} onChange={(v) => set({ variante: v })} opzioni={gioco.varianti} /></div>}
      <Sezione titolo="Come si gioca">
        <ol className="regole">
          {testi.regole.map((r, i) => <li key={i}>{r}</li>)}
        </ol>
        <div className="esempi">
          {testi.esempi.map((e, i) => (
            <div key={i} className={`esempio ${e.ok ? 'si' : 'no'}`}>
              <div className="esempio-vista"><VistaGioco vista={e.vista} piccolo /></div>
              <div className="esempio-azione">{e.azione}</div>
            </div>
          ))}
        </div>
        <p className="nota">Più rispondi in fretta, più punti prendi. Tante giuste di fila danno un bonus. Gli errori tolgono punti.</p>
      </Sezione>

      <Sezione titolo="Partita">
        <Riga etichetta="Durata"><Segmenti valore={opz.durata} onChange={(v) => set({ durata: v })} opzioni={gioco.durate.map((d) => ({ id: d, nome: `${d} min` }))} /></Riga>
        {gioco.livelli && (
          <Riga etichetta="Livello" aiuto={gioco.spiegaLivelli}>
            <Segmenti valore={opz.livello} onChange={(v) => set({ livello: v })} opzioni={gioco.livelli.map((l) => ({ id: l, nome: String(l) }))} />
          </Riga>
        )}
      </Sezione>
      <div className="testo-guida">
        <p><b>In campo.</b> {gioco.campo}</p>
        <p className="tenue">Versione breve di un test usato nella ricerca ({gioco.base}). Serve per allenarsi e giocare: non è un test diagnostico.</p>
      </div>
      {record != null && <p className="record">Record di oggi: <b>{record}</b> punti</p>}
      <Firma />
      <AvviaFisso testo="Gioca" nota={`${opz.durata} min, da fermi`} onClick={onInizia} />
    </div>
  )
}

const GIUDIZIO = {
  calo: { simbolo: '↘', nome: 'Calo', classe: 'calo' },
  miglioramento: { simbolo: '↗', nome: 'Miglioramento', classe: 'meglio' },
  stabile: { simbolo: '→', nome: 'Stabile', classe: 'stabile' },
}

function Analisi({ gioco, ris }) {
  const a = ris.analisi || {}
  const g = a.andamento && GIUDIZIO[a.andamento.giudizio]
  return (
    <>
      <Sezione titolo="Tempi di risposta"><GraficoTempi gioco={gioco} prove={ris.prove} andamento={a.andamento} /></Sezione>

      {a.andamento && (
        <Sezione titolo="Andamento">
          {!a.andamento.pochi && <div className={`giudizio ${g.classe}`}><span>{g.simbolo}</span>{g.nome}</div>}
          {!a.andamento.pochi && <div className="tabella">
            <div className="tab-riga tre intestazione"><span /><span>Inizio</span><span>Fine</span></div>
            <div className="tab-riga tre"><span>Tempo medio</span><span>{a.andamento.rtA ?? '–'} ms</span><span>{a.andamento.rtB ?? '–'} ms</span></div>
            <div className="tab-riga tre"><span>Precisione</span><span>{a.andamento.pA}%</span><span>{a.andamento.pB}%</span></div>
          </div>}
          <p className="testo-analisi">{a.andamento.testo}</p>
        </Sezione>
      )}

      <Sezione titolo="Dopo gli errori">
        {a.dopoErrore.diff != null && (
          <div className="tabella">
            <div className="tab-riga"><span>Risposta dopo un errore</span><span className="esito">{a.dopoErrore.dopoErrore} ms</span></div>
            <div className="tab-riga"><span>Risposta dopo una giusta</span><span className="esito">{a.dopoErrore.dopoGiusta} ms</span></div>
            <div className="tab-riga"><span>Giuste subito dopo un errore</span><span className="esito">{a.dopoErrore.precDopo}%</span></div>
          </div>
        )}
        <p className="testo-analisi">{a.dopoErrore.testo}</p>
        {a.primaErrore && <p className="testo-analisi">{a.primaErrore.testo}</p>}
      </Sezione>

      {a.condizioni && (
        <Sezione titolo={{ cambio: 'Cambio di regola', rotazione: 'Prima e seconda linea' }[gioco.id] || 'Con e senza trucco'}>
          <div className="tabella">
            <div className="tab-riga quattro intestazione"><span /><span>Media</span><span>Mediana</span><span>Errori</span></div>
            {a.condizioni.map((c, i) => (
              <div key={c.id} className="tab-riga quattro">
                <span><i className={`seg seg${i}`} />{c.nome} <small>({c.n})</small></span>
                <span>{c.media ?? '–'}</span><span>{c.mediana ?? '–'}</span><span>{c.errori}%</span>
              </div>
            ))}
          </div>
          <p className="nota">Tempi in millisecondi. La mediana non si fa influenzare dalle risposte molto lente.</p>
          {a.effetto && <p className="testo-analisi">{a.effetto.testo}</p>}
          {a.sequenza && <p className="testo-analisi">{a.sequenza.testo}</p>}
        </Sezione>
      )}
    </>
  )
}

export function Stelle({ n }) {
  return (
    <div className="stelle" role="img" aria-label={`${n} stelle su 3`}>
      {[1, 2, 3].map((i) => <svg key={i} viewBox="0 0 100 100" className={i <= n ? 'on' : ''} aria-hidden="true"><polygon points="50,4 61,37 96,37 68,58 79,92 50,71 21,92 32,58 4,37 39,37" /></svg>)}
    </div>
  )
}

function Fine({ gioco, ris, record, nuovoRecord, onRigioca, onIntro, onEsci }) {
  return (
    <div className="pagina">
      <Barra titolo={gioco.nome} sotto={gioco.funzione} onIndietro={onEsci} />
      <div className="esito-grande">
        <div className="tabellone fermo">
          <div><b>{ris.punti}</b><span>punti</span></div>
          <div><b>{ris.precisione}<small>%</small></b><span>precisione</span></div>
        </div>
        <Stelle n={ris.stelle} />
        {nuovoRecord ? <p className="record">Nuovo record di oggi</p> : record != null && <p className="record">Record di oggi: <b>{record}</b></p>}
      </div>
      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRigioca}>Rigioca</button>
      </div>
      <Sezione titolo="In numeri">
        <div className="tabella">
          {ris.voci.filter((v) => v.nome !== 'Precisione').map((v) => (
            <div key={v.nome} className="tab-riga"><span>{v.nome}</span><span className="esito">{v.valore}</span></div>
          ))}
        </div>
      </Sezione>
      <Analisi gioco={gioco} ris={ris} />
      <details className="dettaglio">
        <summary>Tutte le prove ({ris.prove.length})</summary>
        <div className="tabella scorri">
          {ris.prove.map((x) => (
            <div key={x.indice} className="tab-riga">
              <span><b>{x.indice}</b> {Math.round(x.t / 1000)}″ {CONDIZIONI[gioco.id]?.find((c) => c.id === x.tipo)?.nome || ''}</span>
              <span className={`esito ${x.esito}`}>{x.esito === 'ok' ? `${x.rt} ms` : { errore: 'errore', sbagliato: 'sbagliato', mancata: 'saltata', inibito: 'giusto' }[x.esito]}</span>
            </div>
          ))}
        </div>
      </details>
      <p className="nota centro">Il risultato non viene salvato: chiudendo l’app si cancella.</p>
      <div className="azioni-fine">
        <button type="button" className="btn-secondario" onClick={onIntro}>Istruzioni e durata</button>
        <button type="button" className="btn-testo" onClick={onEsci}>Torna ai giochi</button>
      </div>
      <Firma />
    </div>
  )
}

export default function Gioco({ gioco, record, onRecord, onEsci }) {
  const [fase, setFase] = useState('intro')
  const [opz, setOpz] = useState({ durata: gioco.durata, livello: gioco.livello || 1, variante: gioco.variante || null })
  const [conto, setConto] = useState(3)
  const [vista, setVista] = useState(null)
  const [hud, setHud] = useState({ punti: 0, combo: 0, frazione: 0 })
  const [flash, setFlash] = useState(null)
  const [ris, setRis] = useState(null)
  const [nuovoRecord, setNuovoRecord] = useState(false)
  const attesa = useRef(null)
  const stop = useRef(false)
  const giro = useRef(0)
  const spegni = useRef(null)

  useEffect(() => { window.scrollTo(0, 0) }, [fase])
  useEffect(() => { stop.current = false; return () => { stop.current = true; spegni.current?.() } }, [])

  const rispondi = (val) => { if (attesa.current) attesa.current(val) }

  async function inizia() {
    sbloccaAudio()
    spegni.current?.()
    spegni.current = schermoAcceso()
    stop.current = false
    const mio = ++giro.current
    const via = () => stop.current || mio !== giro.current
    setRis(null); setNuovoRecord(false); setHud({ punti: 0, combo: 0, frazione: 0 }); setVista(null); setFlash(null)
    setFase('conto')
    const dorme = (ms) => new Promise((r) => setTimeout(r, ms))
    for (let n = 3; n >= 1; n--) {
      if (via()) return
      setConto(n); bipConto(n === 1); await dorme(1000)
    }
    if (via()) return
    setFase('gioco')

    const totale = opz.durata * 60000
    const t0 = performance.now()
    const prove = [], storia = []
    let prec = null, punti = 0, combo = 0, nFlash = 0, ultimo = null

    const applica = (prova, risposta) => {
      const v = valuta(gioco, prova, risposta, combo)
      combo = v.esito === 'ok' || v.esito === 'inibito' ? combo + 1 : 0
      punti = Math.max(0, punti + v.punti)
      ultimo = v.esito
      prove.push({ indice: prove.length + 1, t: Math.round(performance.now() - t0), tipo: prova.tipo, esito: v.esito, rt: risposta?.rt, bonus: v.bonus })
      setHud({ punti, combo, frazione: Math.min(1, (performance.now() - t0) / totale) })
      if (v.esito !== 'inibito' || gioco.id === 'sart') setFlash({ n: ++nFlash, punti: v.punti, buono: v.punti > 0, lampo: v.bonus >= 15 })
      if (v.punti < 0) tono(170, 0.16, 'square', 0.35)
    }

    while (!via() && performance.now() - t0 < totale) {
      const prova = gioco.prova(prec, storia, opz.livello, opz.variante)
      if (prova.apertura) { setVista(prova.apertura.vista); await dorme(prova.apertura.ms); if (via()) return }
      const inizio = performance.now()
      let risposta = null
      for (const f of prova.fasi) {
        setVista(f.vista)
        const r = await new Promise((res) => {
          let preso = null
          const fine = () => { attesa.current = null; clearTimeout(to); res(preso) }
          const to = setTimeout(fine, f.ms)
          attesa.current = (val) => {
            if (risposta || preso) return
            preso = { val, rt: Math.round(performance.now() - inizio) }
            if (gioco.fisso) { risposta = preso; applica(prova, preso) } else fine()
          }
        })
        if (via()) return
        if (r) { risposta = r; if (!gioco.fisso) break }
      }
      // nei giochi a tempo fisso la risposta è già stata contata al tocco
      if (!gioco.fisso) applica(prova, risposta)
      else if (!risposta) applica(prova, null)
      storia.push(prova)
      prec = prova
      if (!gioco.fisso) {
        const poi = gioco.dopo?.(prova, ultimo, opz.livello)
        if (poi) { setVista(poi.vista); await dorme(poi.ms) }
        setVista(null)
        await dorme(prova.pausa || 500)
      }
    }
    if (via()) return
    spegni.current?.()
    const r = { ...riepilogo(gioco, prove), punti, prove, analisi: analisi(gioco, prove) }
    setNuovoRecord(record == null || punti > record)
    onRecord(gioco.id, punti)
    setRis(r)
    setFase('fine')
  }

  const esciDalGioco = () => { stop.current = true; giro.current++; attesa.current = null; spegni.current?.(); setFase('intro') }

  if (fase === 'intro') {
    return <Intro gioco={gioco} opz={opz} set={(p) => setOpz((o) => ({ ...o, ...p }))} record={record} onInizia={inizia} onEsci={onEsci} />
  }
  if (fase === 'fine' && ris) {
    return <Fine gioco={gioco} ris={ris} record={record} nuovoRecord={nuovoRecord} onRigioca={inizia} onIntro={() => setFase('intro')} onEsci={onEsci} />
  }

  const toccoOvunque = gioco.input === 'tocco'
  return (
    <div className="gioco" onPointerDown={toccoOvunque && fase === 'gioco' ? () => rispondi('tocco') : undefined}>
      <div className="g-testa" onPointerDown={(e) => e.stopPropagation()}>
        <div className="g-punti"><span>{hud.punti}</span><small>punti</small></div>
        {hud.combo >= 3 && <div className="g-combo" key={hud.combo}>{hud.combo} di fila</div>}
        <button type="button" className="g-esci" onClick={esciDalGioco}>Esci</button>
        {flash && <div key={flash.n} className={`g-flash ${flash.buono ? 'buono' : 'male'}`}>{flash.punti > 0 ? `+${flash.punti}` : flash.punti}{flash.lampo ? ' veloce' : ''}</div>}
      </div>
      <div className="g-tempo"><span style={{ width: `${(1 - hud.frazione) * 100}%` }} /></div>

      <div className="g-area">
        {fase === 'conto' ? <div className="conto" key={conto}>{conto}</div> : <VistaGioco vista={vista} />}
      </div>

      {flash && fase === 'gioco' && <div key={'b' + flash.n} className={`g-bordo ${flash.buono ? 'buono' : 'male'}`} />}

      <div className="g-tasti" onPointerDown={toccoOvunque ? undefined : (e) => e.stopPropagation()}>
        {gioco.input === 'tocco' && <div className="g-tocco">{gioco.etichettaTocco}</div>}
        {gioco.input === 'due' && (
          <>
            <button type="button" className="g-tasto" onPointerDown={() => rispondi('sx')} aria-label="Sinistra"><Freccia ang={-90} colore="#FFFFFF" size={74} /></button>
            <button type="button" className="g-tasto" onPointerDown={() => rispondi('dx')} aria-label="Destra"><Freccia ang={90} colore="#FFFFFF" size={74} /></button>
          </>
        )}
        {gioco.input === 'rotazione' && (
          <>
            <button type="button" className="g-tasto testo" onPointerDown={() => rispondi('due')}><b>2 attaccanti</b><span>alzatrice in prima linea</span></button>
            <button type="button" className="g-tasto testo" onPointerDown={() => rispondi('tre')}><b>3 attaccanti</b><span>alzatrice in seconda linea</span></button>
          </>
        )}
        {gioco.input === 'colori' && (
          <div className="g-colori">
            {COLORI_STROOP.map((c) => (
              <button key={c.id} type="button" className="g-colore" style={{ background: c.hex }}
                onPointerDown={() => rispondi(c.id)} aria-label={c.nome} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
