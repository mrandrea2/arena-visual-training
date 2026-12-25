import { useState } from 'react'
import { VELOCI, PALLAVOLO, MODI, MOD, TIPI_MIX } from '../data.js'
import { GIOCHI, SPECIALI } from '../giochi.js'
import { FON } from '../letture.js'
import { RUOLI } from '../azione.js'
import Omino from './Omino.jsx'
import { Freccia, Forma } from './Stimolo.jsx'
import { Icona, virgola } from './Base.jsx'

// ---------- Icone dei tipi di stimolo ----------
export function IconaModo({ id, size = 44 }) {
  const box = { viewBox: '0 0 48 48', width: size, height: size, 'aria-hidden': true }
  switch (id) {
    case 'frecce': return <Freccia ang={45} colore="#FCD400" size={size * 0.86} />
    case 'colori': return <svg {...box}><rect x="3" y="3" width="20" height="20" fill="#E53935" /><rect x="25" y="3" width="20" height="20" fill="#2F6BFF" /><rect x="3" y="25" width="20" height="20" fill="#FFD200" /><rect x="25" y="25" width="20" height="20" fill="#22A447" /></svg>
    case 'zone': return <svg {...box}><path d="M4 8h40v36H4zM4 20h40M17.5 8v36M31 8v36" fill="none" stroke="#fff" strokeWidth="2.6" /><rect x="31" y="20" width="13" height="24" fill="#FCD400" /><rect x="1" y="3" width="46" height="4.5" fill="#fff" /></svg>
    case 'gesti': return <Omino posa="carico" alto={size * 1.25} divisa="avversaria" />
    case 'simboli': return <svg {...box}><text x="1" y="36" className="campo-n" fontSize="36" fill="#fff">4</text><path d="M34 12 46 38H22Z" fill="#FCD400" /></svg>
    case 'gonogo': return <svg {...box}><circle cx="14" cy="24" r="12" fill="#22A447" /><circle cx="35" cy="24" r="12" fill="#E53935" /><path d="M29 24h12" stroke="#fff" strokeWidth="4" /></svg>
    case 'stroop': return <svg {...box}><text x="0" y="21" className="campo-n" fontSize="21" fill="#29B6F6">ROSSO</text><text x="0" y="44" className="campo-n" fontSize="21" fill="#E53935">BLU</text></svg>
    case 'periferica': return <svg {...box}><rect x="2" y="6" width="44" height="36" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2.4" /><path d="M24 17v14M17 24h14" stroke="#fff" strokeWidth="3" /><circle cx="8" cy="13" r="5" fill="#FCD400" /><circle cx="40" cy="35" r="5" fill="#E53935" /></svg>
    case 'memoria': return <svg {...box}><path d="M3 14h12v12H3zM18 14h12v12H18zM33 14h12v12H33z" fill="none" stroke="#fff" strokeWidth="2.4" /><rect x="3" y="14" width="12" height="12" fill="#FCD400" /><path d="M6 36h34m-7-6 8 6-8 6" fill="none" stroke="#fff" strokeWidth="2.6" /></svg>
    case 'audio': return <svg {...box}><path fill="#FCD400" d="M5 17v14h9l11 9V8L14 17z" /><path d="M31 16c4 4 4 12 0 16M36 10c8 8 8 20 0 28" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /></svg>
    default: return <Forma id="cerchio" colore="#fff" size={size * 0.7} />
  }
}

// Coni visti dall'alto, con chi si allena al centro
function DisegnoConi({ id }) {
  const pos = { 'su-sx': [22, 22], su: [60, 17], 'su-dx': [98, 22], dx: [103, 60], 'giu-dx': [98, 98], giu: [60, 103], 'giu-sx': [22, 98], sx: [17, 60] }
  const colori = id === 'frecce-colori' ? { 'su-sx': '#E53935', 'su-dx': '#2F6BFF', 'giu-dx': '#FFD200', 'giu-sx': '#22A447' } : {}
  const freccia = (ang, c, x, y, s) => <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s}) translate(-50 -50)`}><polygon points="50,2 98,52 70,52 70,98 30,98 30,52 2,52" fill={c} /></g>
  return (
    <svg viewBox="0 0 120 120" className="disegno-coni" aria-hidden="true">
      {Object.entries(pos).map(([k, [x, y]]) => (
        <g key={k}><circle cx={x} cy={y} r="8.5" fill={colori[k] || '#F4F8FF'} stroke="rgba(10,38,71,.35)" strokeWidth="1.5" /><circle cx={x} cy={y} r="3" fill="rgba(10,38,71,.45)" /></g>
      ))}
      <ellipse cx="60" cy="61" rx="13" ry="7" fill="#1058A8" /><circle cx="60" cy="60" r="6.4" fill="#3A2418" />
      {id === 'verde-rossa'
        ? <>{freccia(-45, '#22A447', 41, 41, 0.2)}{freccia(90, '#E53935', 81, 60, 0.2)}</>
        : freccia(45, '#FCD400', 80, 40, 0.24)}
    </svg>
  )
}

const RITMO = (i) => virgola(Math.round((i.durata + (i.intMin + i.intMax) / 2) * 10) / 10)

export function Pronti({ onVia, onModifica }) {
  return (
    <>
      <div className="titolo-scheda">
        <h2>Pronti all’uso</h2>
        <p>Otto coni attorno a te, telefono davanti. Tocca Avvia: hai 3 secondi per metterti al centro.</p>
      </div>
      {VELOCI.map((p) => (
        <article key={p.id} className="pronto">
          <button type="button" className="pronto-via" onClick={() => onVia(p)} aria-label={`Avvia ${p.nome}`}>
            <span className="pronto-campo"><DisegnoConi id={p.id} /></span>
            <span className="pronto-testo">
              <span className="pronto-nome">{p.nome}</span>
              <span className="pronto-regola">{p.regole.map((r) => <span key={r.t}>{r.c && <i style={{ background: r.c }} />}<b>{r.t}:</b> {r.d}</span>)}</span>
            </span>
          </button>
          <div className="pronto-piede">
            <span>{p.imp.serie} × {p.imp.durataSerie}″, pausa {p.imp.recupero}″ <br />uno stimolo ogni {RITMO(p.imp)}″</span>
            <button type="button" className="btn-linea" onClick={() => onModifica(p)}>Modifica</button>
            <button type="button" className="btn-palla" onClick={() => onVia(p)}><Icona id="via" size={22} />Avvia</button>
          </div>
        </article>
      ))}
    </>
  )
}

export function Mix({ onApri }) {
  const [tipi, setTipi] = useState(['frecce', 'colori', 'gesti'])
  const tocca = (t) => setTipi((v) => (v.includes(t) ? v.filter((x) => x !== t) : TIPI_MIX.filter((x) => v.includes(x) || x === t)))
  return (
    <>
      <div className="titolo-scheda">
        <h2>Il tuo mix</h2>
        <p>Tocca gli stimoli che vuoi. Con uno solo fai un esercizio semplice, con due o più l’app li mescola a caso.</p>
      </div>
      <div className="tessere">
        {TIPI_MIX.map((t) => (
          <button key={t} type="button" className={`tessera ${tipi.includes(t) ? 'on' : ''}`} aria-pressed={tipi.includes(t)} onClick={() => tocca(t)}>
            <span className="tessera-icona"><IconaModo id={t} /></span>
            <span className="tessera-nome">{MOD[t].nome}</span>
            <span className="tessera-desc">{MOD[t].desc}</span>
          </button>
        ))}
      </div>
      <div className="attacca">
        <button type="button" className="btn-avvia pieno" disabled={!tipi.length} onClick={() => onApri(tipi.length === 1 ? tipi[0] : 'mix', tipi)}>
          {tipi.length > 1 ? `Continua con ${tipi.length} stimoli` : tipi.length ? `Continua: solo ${MOD[tipi[0]].nome.toLowerCase()}` : 'Scegli almeno uno stimolo'}
        </button>
      </div>
      <h3 className="sotto-titolo">Da fare da soli</h3>
      <div className="lista">
        {['memoria', 'audio'].map((t) => (
          <button key={t} type="button" className="voce" onClick={() => onApri(t)}>
            <span className="voce-figura"><IconaModo id={t} size={42} /></span>
            <span className="voce-testo"><b>{MOD[t].nome}</b><span>{MODI.find((m) => m.id === t).desc}</span></span>
          </button>
        ))}
      </div>
    </>
  )
}

const FIGURE_GIOCHI = {
  rotazione: <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><path d="M24 7a17 17 0 1 1-15 10" fill="none" stroke="#FCD400" strokeWidth="6" /><polygon points="25,-2 25,16 39,7" fill="#FCD400" /><text x="24" y="33" textAnchor="middle" className="campo-n" fontSize="20" fill="#fff">A</text></svg>,
  nback: <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><path d="M2 12h12v24H2zM18 12h12v24H18zM34 12h12v24H34z" fill="none" stroke="#fff" strokeWidth="2.4" /><path d="M2 12h12v11H2zM34 12h12v11H34z" fill="#FCD400" /></svg>,
  sart: <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><path d="M16 4 5 9 1 21l8 3 2-4v24h26V20l2 4 8-3-4-12-11-5c-1 4-4 6-8 6s-7-2-8-6Z" fill="#1058A8" stroke="#FCD400" strokeWidth="1.8" /><text x="24" y="37" textAnchor="middle" className="campo-n" fontSize="24" fill="#fff">3</text></svg>,
  flanker: <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><path d="M1 18l9 6-9 6zM12 18l9 6-9 6zM32 18l9 6-9 6zM41 18l7 6-7 6z" fill="#7E97BD" /><path d="M31 15 20 24l11 9z" fill="#FCD400" /></svg>,
  stroop: <IconaModo id="stroop" size={46} />,
  cambio: <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><path d="M3 12h22V4l17 12-17 12v-8H3z" fill="#22A447" transform="translate(0 -2)" /><path d="M3 35h22v-8l17 12-17 12v-8H3z" fill="#E53935" transform="translate(0 -5)" /></svg>,
  segui: <Omino posa="attesa" alto={54} divisa="avversaria" />,
  sfida: <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><rect x="1" y="22" width="46" height="4" fill="#fff" /><path d="M2 2h13v16H2zM17.500 2h13v16h-13zM33 2h13v16H33z" fill="#FCD400" /><path d="M2 30h13v16H2zM17.500 30h13v16h-13zM33 30h13v16H33z" fill="#2F7FD6" /></svg>,
}

function VoceGioco({ g, durata, testo, record, onClick }) {
  return (
    <button type="button" className="voce" onClick={onClick}>
      <span className="voce-figura">{FIGURE_GIOCHI[g.id]}</span>
      <span className="voce-testo">
        <b>{g.nome}</b>
        <span>{testo}</span>
        <small>{g.funzione}, {durata}{record != null && <em> Record di oggi {record}</em>}</small>
      </span>
    </button>
  )
}

const BREVE = {
  rotazione: 'L\u2019alzatrice avversaria è in prima o in seconda linea?',
  nback: 'È la stessa alzata di due azioni fa?',
  sart: 'Tocca ogni maglia, tranne la numero 3.',
  flanker: 'Conta solo la freccia al centro.',
  stroop: 'Tocca il colore della scritta, non la parola.',
  cambio: 'Freccia verde: segui. Freccia rossa: lato opposto.',
}

export function Cognitivi({ onGioco, record }) {
  const voce = (id) => { const g = GIOCHI.find((x) => x.id === id); return <VoceGioco key={id} g={g} durata={`${g.durata} min`} testo={BREVE[id]} record={record[id]} onClick={() => onGioco(id)} /> }
  const spec = (id) => { const g = SPECIALI.find((x) => x.id === id); return <VoceGioco key={id} g={g} durata={g.minuti} testo={g.breve} record={record[id]} onClick={() => onGioco(id)} /> }
  return (
    <>
      <div className="titolo-scheda">
        <h2>Funzioni cognitive</h2>
        <p>Da fermi, col telefono in mano. Un minuto o due, con punteggio.</p>
      </div>
      <details className="spiegazione">
        <summary>A cosa servono in campo</summary>
        <dl>
          <dt>Attenzione</dt><dd>Guardare la cosa giusta al momento giusto e restare concentrate fino alla fine dello scambio.</dd>
          <dt>Controllo</dt><dd>Riconoscere la finta e fermare un movimento già partito.</dd>
          <dt>Flessibilità</dt><dd>Cambiare risposta subito quando la palla tocca il muro o il nastro.</dd>
          <dt>Memoria di lavoro</dt><dd>Tenere a mente la rotazione avversaria e a chi ha alzato l’alzatrice nelle ultime azioni.</dd>
        </dl>
        <p>Rendono di più a mente fresca, prima dell’allenamento.</p>
      </details>
      <h3 className="sotto-titolo">Con situazioni di pallavolo</h3>
      <div className="lista">{voce('rotazione')}{spec('segui')}{voce('nback')}{spec('sfida')}</div>
      <h3 className="sotto-titolo">Test di attenzione e controllo</h3>
      <div className="lista">{voce('sart')}{voce('flanker')}{voce('stroop')}{voce('cambio')}</div>
    </>
  )
}

// Il campo è il menu: ogni fondamentale sta nella sua zona
function CampoMenu({ onApri }) {
  const cella = (id, alto) => {
    const f = FON[id]
    return (
      <button key={id} type="button" className={`cm-zona ${id}`} onClick={() => onApri(id)}>
        <span className="cm-n" aria-hidden="true">{f.zona}</span>
        <Omino posa={f.posa} alto={alto} ang={-2.1} />
        <b>{f.nome}</b>
      </button>
    )
  }
  return (
    <div className="campo-menu">
      <div className="cm-rete" aria-hidden="true"><span className="antenna sx" /><span className="antenna dx" /></div>
      <div className="cm-prima">{cella('attacco', 92)}{cella('muro', 92)}{cella('alzata', 88)}</div>
      <div className="cm-seconda">{cella('difesa', 66)}{cella('ricezione', 74)}{cella('battuta', 100)}</div>
    </div>
  )
}

export function Pallavolo({ onLettura, onRuolo, onEsercizio }) {
  return (
    <>
      <div className="titolo-scheda">
        <h2>Letture di gioco</h2>
        <p>Vedi l’azione con gli occhi di chi gioca. La scena si ferma prima della fine: decidi tu. Tocca un fondamentale.</p>
      </div>
      <CampoMenu onApri={onLettura} />

      <div className="titolo-scheda stacca">
        <h2>Azione per ruolo</h2>
        <p>Scambi veri, sempre diversi: lo schermo chiama le azioni del tuo ruolo e conta i salti.</p>
      </div>
      <div className="lista">
        {RUOLI.map((r) => (
          <button key={r.id} type="button" className="voce ruolo" onClick={() => onRuolo(r.id)}>
            <span className="voce-figura"><Omino posa={r.posa} alto={r.posa === 'bagher' ? 50 : 66} divisa={r.id === 'libero' ? 'libero' : 'arena'} /></span>
            <span className="voce-testo"><b>{r.nome}</b><span>{r.desc}</span></span>
          </button>
        ))}
      </div>

      <div className="titolo-scheda stacca">
        <h2>Esercizi in movimento</h2>
        <p>Segnali sullo schermo e gesto tecnico. Apri, controlla le impostazioni e avvia.</p>
      </div>
      <div className="lista">
        {PALLAVOLO.map((p) => (
          <button key={p.id} type="button" className="voce" onClick={() => onEsercizio(p)}>
            <span className="voce-figura">{p.posa ? <Omino posa={p.posa} alto={['bagher', 'bassa'].includes(p.posa) ? 46 : 62} /> : <IconaModo id={p.imp.modo} size={42} />}</span>
            <span className="voce-testo"><b>{p.nome}</b><span>{p.breve}</span></span>
          </button>
        ))}
      </div>
    </>
  )
}

export const SCHEDE = [
  { id: 'pronti', nome: 'Pronti', icona: <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><circle cx="14" cy="14" r="11.5" fill="none" stroke="currentColor" strokeWidth="2.6" /><path d="M11 8.800v10.400l8.600-5.200z" fill="currentColor" /></svg> },
  { id: 'mix', nome: 'Mix', icona: <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><path d="M9 2.500 16 10h-4v6H6v-6H2z" fill="currentColor" /><rect x="15.500" y="15" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.600" /><circle cx="7" cy="22" r="3.600" fill="currentColor" /></svg> },
  { id: 'cognitivi', nome: 'Cognitivi', icona: <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><path d="M2 14s4.500-7.500 12-7.500S26 14 26 14s-4.500 7.500-12 7.500S2 14 2 14z" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinejoin="round" /><circle cx="14" cy="14" r="3.800" fill="currentColor" /></svg> },
  { id: 'pallavolo', nome: 'Pallavolo', icona: <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><path d="M4 7.500h20V26H4zM4 14h20" fill="none" stroke="currentColor" strokeWidth="2.600" /><rect x="1" y="2" width="26" height="3.400" fill="currentColor" /></svg> },
]
