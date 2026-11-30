// Tures55 Voice — sito: navigazione, versione dal rilascio GitHub, scena 3D (la stessa del Translator).
const radice = document.documentElement;
const tappe = [...document.querySelectorAll('[data-tappa]')].sort((a, b) => a.dataset.tappa - b.dataset.tappa);
const vociNav = [...document.querySelectorAll('.dock-nav a')];
const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Avanzamento tra le tappe ----------
let centri = [];
function misura() {
  const massimo = document.documentElement.scrollHeight - innerHeight;
  centri = tappe.map((s, i) => i ? Math.min(massimo, Math.max(0, s.getBoundingClientRect().top + scrollY + Math.min(0, s.offsetHeight / 2 - innerHeight / 2))) : 0);
}
function progresso() {
  const y = scrollY;
  for (let i = 0; i < centri.length - 1; i++) if (y < centri[i + 1]) return i + Math.max(0, y - centri[i]) / Math.max(1, centri[i + 1] - centri[i]);
  return centri.length - 1;
}
document.querySelectorAll('[data-vai]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  scrollTo({ top: centri[Number(a.dataset.vai)] ?? 0, behavior: ridotto ? 'auto' : 'smooth' });
  history.replaceState(null, '', a.getAttribute('href'));
}));

const nav = document.querySelector('.dock-nav');
nav.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  for (const a of vociNav) {
    const r = a.getBoundingClientRect(), d = e.clientX - (r.left + r.width / 2);
    a.style.setProperty('--s', (1 + 0.5 * Math.exp(-(d * d) / 7200)).toFixed(3));
  }
});
nav.addEventListener('pointerleave', () => vociNav.forEach((a) => a.style.setProperty('--s', '1')));

let inAttesa = false;
function aggiorna() {
  inAttesa = false;
  radice.classList.toggle('oltre-eroe', scrollY > innerHeight * 0.45);
  const attiva = Math.round(progresso());
  vociNav.forEach((a) => a.classList.toggle('attiva', Number(a.dataset.vai) === attiva));
  for (const s of tappe) { // ogni tappa sfuma solo quando è quasi fuori dallo schermo: si legge sempre bene
    const r = s.getBoundingClientRect(), visibile = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    s.style.setProperty('--vis', Math.max(0, Math.min(1, visibile / (Math.min(innerHeight, r.height) * 0.45))).toFixed(3));
  }
}
const pianifica = () => { if (!inAttesa) { inAttesa = true; requestAnimationFrame(aggiorna); } };
addEventListener('scroll', pianifica, { passive: true });
addEventListener('resize', () => { misura(); pianifica(); });
new ResizeObserver(() => { misura(); pianifica(); }).observe(document.querySelector('main'));
misura(); aggiorna();

// ---------- Versione e peso dall'ultimo rilascio ----------
(async () => {
  try {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem('t55-voice') || 'null'); } catch {}
    if (!d) {
      const r = await fetch('https://api.github.com/repos/Tures55/tures55-voice-windows/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) return;
      const j = await r.json(), f = (j.assets || []).find((a) => a.name === 'Tures55-Voice-Setup.exe');
      d = { v: String(j.tag_name || '').replace(/^v/, ''), mb: f ? Math.round(f.size / 1e6) : null };
      try { sessionStorage.setItem('t55-voice', JSON.stringify(d)); } catch {}
    }
    if (d.v) document.querySelectorAll('[data-versione]').forEach((e) => { e.textContent = d.v; });
    if (d.mb) document.querySelectorAll('[data-peso]').forEach((e) => { e.textContent = d.mb; });
  } catch {}
})();

// ---------- Scena 3D ----------
if (radice.classList.contains('js3d')) {
  try {
    const { avviaMare } = await import(new URL('./mare.js' + new URL(import.meta.url).search, import.meta.url).href);
    avviaMare({ canvas: document.getElementById('scena'), progresso, spettro: () => null, tipo: () => null });
    radice.classList.add('pronta');
  } catch (e) { console.error('Scena 3D non disponibile:', e); radice.classList.remove('js3d'); radice.classList.add('no3d'); }
}
