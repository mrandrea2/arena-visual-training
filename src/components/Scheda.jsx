import { DIR, GRUPPI_FRECCE, SEGNALI, problema, durataTotale } from '../data.js'
import { Sezione, Riga, Segmenti, Stepper, Chips, ChipsColori } from './Controlli.jsx'
import { Freccia } from './Stimolo.jsx'

const sec = (v) => `${v.toFixed(1).replace('.', ',')} s`
const minSec = (t) => {
  const m = Math.floor(t / 60)
  const s = Math.round(t % 60)
  return m ? `${m}' ${String(s).padStart(2, '0')}"` : `${s}"`
}

const TIPI = [
  { id: 'frecce', nome: 'Frecce' },
  { id: 'numeri', nome: 'Numeri' },
  { id: 'colori', nome: 'Colori' },
]

export default function Scheda({ voce, imp, set, personalizza, onIndietro, onAvvia }) {
  const errore = problema(imp)
  const memoria = imp.tipo === 'memoria'
  return (
    <div className="pagina">
      <header className="barra">
        <button type="button" className="indietro" onClick={onIndietro} aria-label="Indietro">‹</button>
        <div>
          {voce.funzione && <div className="barra-sopra">{voce.funzione}</div>}
          <h1 className="barra-titolo">{voce.nome}</h1>
        </div>
      </header>

      {voce.desc && (
        <div className="spiega">
          <p>{voce.desc}</p>
          {voce.perche && <p className="tenue">{voce.perche}</p>}
        </div>
      )}

      {personalizza && (
        <Sezione titolo="Stimoli">
          <Chips elementi={TIPI} scelti={imp.stimoli} onChange={(v) => set({ stimoli: v })} />
          {imp.stimoli.includes('frecce') && (
            <Riga etichetta="Frecce">
              <Segmenti piccolo valore={imp.frecce} onChange={(v) => set({ frecce: v })}
                opzioni={GRUPPI_FRECCE.map((g) => ({ id: g.id, nome: g.nome }))} />
            </Riga>
          )}
          {imp.stimoli.includes('frecce') && (
            <div className="anteprima-frecce">
              {GRUPPI_FRECCE.find((g) => g.id === imp.frecce).dirs.map((d) => (
                <Freccia key={d} ang={DIR[d].ang} colore="#FFD200" size={26} />
              ))}
            </div>
          )}
          {imp.stimoli.includes('numeri') && (
            <Riga etichetta="Numeri da 1 a"><Stepper valore={imp.numMax} min={2} max={9} onChange={(v) => set({ numMax: v })} /></Riga>
          )}
          {imp.stimoli.includes('colori') && <ChipsColori scelti={imp.colori} onChange={(v) => set({ colori: v })} />}
        </Sezione>
      )}

      <Sezione titolo="Segnale">
        <Segmenti valore={imp.segnale} onChange={(v) => set({ segnale: v })} opzioni={SEGNALI} />
        <p className="nota">{{ visivo: 'Lo stimolo si vede sullo schermo.', sonoro: 'Una voce dice lo stimolo: non serve guardare.', entrambi: 'Lo stimolo si vede e la voce lo dice.' }[imp.segnale]}</p>
      </Sezione>

      <Sezione titolo="Tempi">
        <Riga etichetta="Comparsa stimolo" aiuto="Quanto resta sullo schermo">
          <Stepper valore={imp.comparsa} min={0.3} max={3} passo={0.1} decimali={1} formato={sec} onChange={(v) => set({ comparsa: v })} />
        </Riga>
        <Riga etichetta={memoria ? 'Sequenze per serie' : 'Stimoli per serie'}>
          <Stepper valore={imp.perSerie} min={1} max={40} onChange={(v) => set({ perSerie: v })} />
        </Riga>
        <Riga etichetta="Durata serie">
          <Stepper valore={imp.durata} min={5} max={180} passo={5} formato={(v) => `${v} s`} onChange={(v) => set({ durata: v })} />
        </Riga>
        <Riga etichetta="Pausa">
          <Stepper valore={imp.pausa} min={0} max={180} passo={5} formato={(v) => `${v} s`} onChange={(v) => set({ pausa: v })} />
        </Riga>
        <Riga etichetta="Serie">
          <Stepper valore={imp.serie} min={1} max={10} onChange={(v) => set({ serie: v })} />
        </Riga>
        {errore && <p className="errore">{errore}</p>}
      </Sezione>

      <footer className="firma">Creato da Andrea Bertelli</footer>
      <div className="spazio-avvia" />
      <div className="avvia-fisso">
        <div className="stima">{imp.serie} × {imp.durata}" · totale {minSec(durataTotale(imp))}</div>
        <button type="button" className="btn-avvia" onClick={onAvvia} disabled={!!errore}>Avvia</button>
      </div>
    </div>
  )
}
