# Guida all'app Visual Training (pallavolo) — per rifarla per un altro sport

Documento completo con le proposte per il tennis: https://claude.ai/artifact/8acJqBeLYoahmE6fkcqbHG

## Cos'è
Web app per smartphone di visual training. React 18 + Vite 4, una sola pagina, nessun server.
- **Nessun dato salvato**: niente localStorage né cookie; impostazioni, risultati e record restano solo finché l'app è aperta.
- `public/sw.js` tiene in cache solo i file dell'app (funziona offline dopo la prima apertura).
- Caratteri Barlow e Barlow Condensed da npm (@fontsource), nessun collegamento esterno.
- Firma solo «Creato da Andrea Bertelli», nessun link. Logo in `public/logo-arena.png`, icone generate dal logo.

## Pubblicazione
1. Andrea crea il repository vuoto su GitHub (Claude non può crearlo).
2. Claude carica il codice e fa i commit.
3. Andrea importa il repository su Vercel una volta: `vercel.com/new/import?s=https://github.com/mrandrea2/NOME-REPO` → Deploy, senza cambiare nulla. Poi ogni push si ripubblica da solo.

## File
| File | Contenuto |
| --- | --- |
| `src/data.js` | colori, direzioni, zone del campo, 9 modalità e gruppi, DEFAULT, 3 pronti (VELOCI), esercizi dello sport (PALLAVOLO), conti sui tempi |
| `src/motore.js` | generazione degli stimoli, orari (visibile + intervallo min–max), seduta con serie, recupero, pausa, ricomincia, tocco |
| `src/audio.js` | beep, toni, fischietto, voce italiana |
| `src/giochi.js` | 5 giochi cognitivi (SART, Flanker, Stroop, cambio di compito, N-back): regole, esempi, punti, riepilogo |
| `src/components/` | Impostazioni, Controlli, Esecuzione, Risultati, Stimolo (Freccia, Forma, Campo SVG), Gioco |
| `src/App.jsx` | home a 4 blocchi, navigazione, avvio rapido, record di oggi, link diretti `?modo=<modalità>` e `?gioco=<id>` (usati dall'app delle schede) |
| `src/styles.css` | blu notte #0B1E3F, oro #FFD200, layout da telefono |

## Regole di Andrea
- Home in 4 sezioni numerate: 1 Pronti all'uso (solo questi con play), 2 Esercizi dello sport (si aprono con una proposta di impostazioni), 3 Funzioni cognitive (giochi da fermi con punteggio), 4 Crea il tuo esercizio.
- Tutte le opzioni restano, ma divise in sezioni: Stimoli e Tempi aperte, le altre chiudibili.
- Tempi: durata serie, «Comparsa stimolo» = quanto resta visibile, intervallo minimo e massimo tra uno stimolo e l'altro, serie, recupero. Il numero di stimoli non si chiede: lo calcola l'app.
- Pronti: 1" visibile, uno dopo l'altro, serie 25", 3 serie, pausa 30". Altri: 0,8" visibile, intervallo da almeno 1".
- Freccia verde = segui, rossa = al contrario. Test di reazione: tocca solo il giallo (0,8"), altri colori veloci (0,35").
- Giochi: istruzioni con esempi ✓/✕, punti, combo, stelle (70/85/95%), record di oggi non salvato, testi «In campo» con esempi dello sport, «non è un test diagnostico».
- Risultati dei giochi: grafico dei tempi di risposta (ms) prova per prova con media mobile, errori segnati con ✕ e medie di inizio e fine; andamento (calo / stabile / miglioramento, primo terzo contro ultimo terzo); tempi dopo gli errori; Stroop, Flanker e cambio di regola con media, mediana ed errori per condizione e sequenze di due trucchi di fila; SART con il ritmo prima degli errori sul 3 (`analisi` in giochi.js, `components/Grafico.jsx`).
- Frecce spesse e grandi.
- Caratteri grandi, niente elementi «da IA», niente link.

## Prove prima di pubblicare
Build senza errori (attenzione agli apostrofi nelle stringhe con apici singoli: usare ’); Playwright a 390 e 360 px senza scorrimento laterale; tempi misurati; tutte le modalità partono; giocatore automatico di 1 minuto per ogni gioco; localStorage, sessionStorage e cookie vuoti. Voce e suoni si provano sul telefono vero.
