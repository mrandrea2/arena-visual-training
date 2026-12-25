import { useEffect, useRef, useState } from 'react'
import { SPE } from '../giochi.js'
import { schermoAcceso } from '../orologio.js'
import * as audio from '../audio.js'
import { Barra, AvviaFisso, Firma } from './Base.jsx'
import { Sezione, Riga, Segmenti, Interruttore } from './Controlli.jsx'
import { Palla } from './Omino.jsx'

const caso = (a, b) => a + Math.random() * (b - a)
const NOMI = { su: 'Gialla', giu: 'Blu' }

function Partita({ punti: arrivo, finte, onFine, onEsci }) {
  const [p, setP] = useState({ su: 0, giu: 0 })
  const [palla, setPalla] = useState(null)
  const [msg, setMsg] = useState({ su: 'Pronta', giu: 'Pronta' })
  const [luce, setLuce] = useState(null)
  const [conto, setConto] = useState(3)
  const tocco = useRef(null)

  useEffect(() => {
    let vivo = true
    const spegni = schermoAcceso()
    const dorme = (ms) => new Promise((r) => setTimeout(r, ms))
    const altro = { su: 'giu', giu: 'su' }
    async function gioca() {
      for (let n = 3; n >= 1; n--) { setConto(n); audio.bipConto(n === 1); await dorme(900); if (!vivo) return }
      setConto(null); setMsg({ su: '', giu: '' })
      const punti = { su: 0, giu: 0 }
      const tempi = { su: [], giu: [] }, falli = { su: 0, giu: 0 }
      let ultima = -1
      while (vivo) {
        const finta = finte && Math.random() < 0.22
        let posto = Math.floor(Math.random() * 3)
        if (posto === ultima && Math.random() < 0.5) posto = (posto + 1) % 3
        ultima = posto
        // attesa: chi tocca prima regala il punto
        let esito = await new Promise((fine) => {
          const to = setTimeout(() => fine(null), caso(900, 2600))
          const da = performance.now()
          tocco.current = (chi) => { if (performance.now() - da < 250) return; clearTimeout(to); fine({ a: altro[chi], fallo: chi, perche: 'Troppo presto' }) }
        })
        if (!vivo) return
        if (!esito) {
          const t0 = performance.now()
          setPalla({ posto, finta })
          audio.palla('tocco')
          esito = await new Promise((fine) => {
            const to = setTimeout(() => fine(null), finta ? 900 : 1600)
            tocco.current = (chi, dove) => {
              clearTimeout(to)
              const ms = Math.round(performance.now() - t0)
              if (finta) fine({ a: altro[chi], fallo: chi, perche: 'Era una finta' })
              else if (dove !== posto) fine({ a: altro[chi], fallo: chi, perche: 'Posto sbagliato' })
              else fine({ a: chi, ms })
            }
          })
        }
        tocco.current = null
        if (!vivo) return
        if (esito) {
          punti[esito.a]++
          if (esito.ms) tempi[esito.a].push(esito.ms)
          if (esito.fallo) falli[esito.fallo]++
          setP({ ...punti }); setLuce(esito.a)
          setMsg({ [esito.a]: esito.ms ? `Punto in ${esito.ms} ms` : 'Punto', [altro[esito.a]]: esito.fallo ? esito.perche : 'Più lenta' })
          ;(esito.ms ? audio.giusto : audio.sbagliato)()
          await dorme(1050)
        } else if (finta) { setMsg({ su: 'Brava, era finta', giu: 'Brava, era finta' }); await dorme(450) }
        if (!vivo) return
        setPalla(null); setLuce(null); setMsg({ su: '', giu: '' })
        const alto = Math.max(punti.su, punti.giu)
        if (alto >= arrivo && Math.abs(punti.su - punti.giu) >= 2) {
          audio.fischietto(0.7)
          onFine({ punti, tempi, falli, vince: punti.su > punti.giu ? 'su' : 'giu' })
          return
        }
      }
    }
    gioca()
    return () => { vivo = false; spegni() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const meta = (chi) => (
    <div className={`sf-meta ${chi} ${luce === chi ? 'vince' : ''}`}>
      <div className="sf-tasti">
        {(chi === 'su' ? [2, 1, 0] : [0, 1, 2]).map((i) => (
          <button key={i} type="button" aria-label={`${NOMI[chi]}, posto ${i + 1}`} onPointerDown={(e) => { e.preventDefault(); tocco.current?.(chi, i) }} />
        ))}
      </div>
      <div className="sf-riga">
        <b>{p[chi]}</b>
        {chi === 'giu' && <button type="button" className="sf-esci" onClick={onEsci}>Esci</button>}
        <span>{msg[chi]}</span>
      </div>
    </div>
  )
  return (
    <div className="sfida">
      {meta('su')}
      <div className="sf-rete">
        {conto != null && <div className="sf-conto" key={conto}>{conto}</div>}
        {palla && (
          <svg className="sf-palla" viewBox="-50 -50 100 100" style={{ left: `${(palla.posto * 2 + 1) / 6 * 100}%` }} aria-hidden="true">
            {palla.finta ? <><circle r="46" fill="#E0322D" /><path d="M-20-20 20 20M20-20-20 20" stroke="#fff" strokeWidth="12" strokeLinecap="round" /></> : <Palla x={0} y={0} r={46} giro={20} />}
          </svg>
        )}
      </div>
      {meta('giu')}
    </div>
  )
}

export default function Sfida({ onEsci }) {
  const g = SPE.sfida
  const [fase, setFase] = useState('intro')
  const [punti, setPunti] = useState(11)
  const [finte, setFinte] = useState(true)
  const [ris, setRis] = useState(null)
  const [set, setSet] = useState({ su: 0, giu: 0 })
  useEffect(() => { window.scrollTo(0, 0) }, [fase])
  const media = (a) => (a.length ? `${Math.round(a.reduce((x, y) => x + y, 0) / a.length)} ms` : '\u2013')
  if (fase === 'gioco') {
    return <Partita punti={punti} finte={finte} onEsci={() => setFase('intro')} onFine={(r) => { setRis(r); setSet((s) => ({ ...s, [r.vince]: s[r.vince] + 1 })); setFase('fine') }} />
  }
  if (fase === 'fine') {
    return (
      <div className="pagina">
        <Barra titolo={`Vince la ${NOMI[ris.vince].toLowerCase()}`} sotto={g.nome} onIndietro={onEsci} />
        <div className="esito-grande">
          <div className="tabellone fermo">
            <div><b>{ris.punti.su}</b><span>gialla</span></div>
            <div><b>{ris.punti.giu}</b><span>blu</span></div>
          </div>
          <p>Set di oggi: gialla {set.su}, blu {set.giu}.</p>
        </div>
        <div className="azioni-fine"><button type="button" className="btn-avvia grande" onClick={() => setFase('gioco')}>Rivincita</button></div>
        <Sezione titolo="In numeri">
          <div className="tabella">
            <div className="tab-riga tre intestazione"><span /><span>Gialla</span><span>Blu</span></div>
            <div className="tab-riga tre"><span>Tempo medio</span><span>{media(ris.tempi.su)}</span><span>{media(ris.tempi.giu)}</span></div>
            <div className="tab-riga tre"><span>Più veloce</span><span>{ris.tempi.su.length ? `${Math.min(...ris.tempi.su)} ms` : '\u2013'}</span><span>{ris.tempi.giu.length ? `${Math.min(...ris.tempi.giu)} ms` : '\u2013'}</span></div>
            <div className="tab-riga tre"><span>Punti regalati</span><span>{ris.falli.su}</span><span>{ris.falli.giu}</span></div>
          </div>
        </Sezione>
        <div className="azioni-fine">
          <button type="button" className="btn-secondario" onClick={() => setFase('intro')}>Regole e punti</button>
          <button type="button" className="btn-testo" onClick={onEsci}>Torna ai giochi</button>
        </div>
        <Firma />
      </div>
    )
  }
  return (
    <div className="pagina">
      <Barra titolo={g.nome} sotto={g.funzione} onIndietro={onEsci} />
      <Sezione titolo="Come si gioca">
        <ol className="regole">
          <li>Telefono in piano tra le due giocatrici, una per lato. Ognuna ha tre riquadri davanti.</li>
          <li>La palla compare sulla rete a sinistra, al centro o a destra: tocca per prima il riquadro davanti alla palla.</li>
          <li>Palla ROSSA = finta: non toccare.</li>
          <li>Posto sbagliato, tocco in anticipo o tocco sulla finta: punto all’altra.</li>
        </ol>
      </Sezione>
      <Sezione titolo="Partita">
        <Riga etichetta="Punti per vincere" aiuto="Con due punti di vantaggio, come in partita"><Segmenti valore={punti} onChange={setPunti} opzioni={[7, 11, 15, 25].map((x) => ({ id: x, nome: String(x) }))} /></Riga>
        <Riga etichetta="Finte"><Interruttore valore={finte} onChange={setFinte} etichetta="Finte" /></Riga>
      </Sezione>
      <Firma />
      <AvviaFisso testo="Gioca" nota={`Set a ${punti}`} onClick={() => { audio.sbloccaAudio(); setFase('gioco') }} />
    </div>
  )
}
