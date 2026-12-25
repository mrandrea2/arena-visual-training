// Orologio con pausa e stop, per gli esercizi in movimento.
export const STOP = new Error('stop')

export function creaOrologio() {
  let pausaDa = null
  let perso = 0
  let stop = false
  const adesso = () => (pausaDa != null ? pausaDa : performance.now()) - perso
  return {
    adesso,
    ferma: () => { stop = true },
    get fermo() { return stop },
    get inPausa() { return pausaDa != null },
    pausa: () => { if (pausaDa == null) pausaDa = performance.now() },
    riprendi: () => { if (pausaDa != null) { perso += performance.now() - pausaDa; pausaDa = null } },
    // aspetta ms (la pausa non conta); "ogni" riceve i millisecondi che mancano
    async attendi(ms, ogni) {
      const fine = adesso() + ms
      for (;;) {
        if (stop) throw STOP
        const manca = fine - adesso()
        if (ogni) ogni(Math.max(0, manca))
        if (manca <= 0) return
        await new Promise((r) => setTimeout(r, Math.max(4, Math.min(20, manca))))
      }
    },
    // richiama "disegna(t)" a ogni fotogramma, da "da" ad "a"
    async anima(da, a, disegna) {
      const t0 = adesso() - da
      for (;;) {
        if (stop) throw STOP
        const t = adesso() - t0
        disegna(Math.min(t, a))
        if (t >= a) return
        await new Promise((r) => requestAnimationFrame(r))
      }
    },
  }
}

// Tiene acceso lo schermo durante l'esercizio
export function schermoAcceso() {
  let blocco = null
  let vivo = true
  const chiedi = async () => {
    try { if (vivo && 'wakeLock' in navigator && document.visibilityState === 'visible') blocco = await navigator.wakeLock.request('screen') } catch (e) { /* non disponibile */ }
  }
  const vis = () => { if (document.visibilityState === 'visible') chiedi() }
  chiedi()
  document.addEventListener('visibilitychange', vis)
  return () => { vivo = false; document.removeEventListener('visibilitychange', vis); try { blocco?.release() } catch (e) { /* niente */ } }
}

export async function aTuttoSchermo(si) {
  try {
    if (si && document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    if (!si && document.fullscreenElement) await document.exitFullscreen()
  } catch (e) { /* non supportato */ }
}
