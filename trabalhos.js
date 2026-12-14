{
/* Ordem como no Instagram: mais recente primeiro */
const T = [
  { f: '16', a: 'Borboleta e frase' },
  { f: '15', a: 'Nome Helena' },
  { f: '14', a: 'Love me com borboleta e ramos' },
  { f: '13', a: 'Retrato em linha de mãe e filha' },
  { f: '12', a: 'Ramos na clavícula' },
  { f: '11', a: 'Lírios no braço' },
  { f: '10', a: 'Lírios na mão' },
  { f: '09', a: 'Borboleta e lótus' },
  { f: '08', a: 'Nossa Senhora' },
  { f: '07', a: 'Dragão e estrelas' },
  { f: '06', a: 'Tudo passa' },
  { f: '05', a: 'Borboleta' },
  { f: '04', a: 'Escorpião' },
  { f: '03', a: 'Lírios no antebraço' },
  { f: '02', a: 'Lírio e borboleta' },
  { f: '01', a: 'Flor de lótus' },
];
const gal = document.getElementById('gal'), modal = document.getElementById('post'), pi = document.getElementById('pi'), pc = document.getElementById('pc'), like = document.getElementById('like'), pop = document.getElementById('pop');
let lista = T, atual = 0, voltar = null, likes = new Set();
try { likes = new Set(JSON.parse(localStorage.getItem('juh-likes') || '[]')); } catch (e) {}
function renderGrid() {
  lista = T;
  
  gal.innerHTML = lista.map((t, i) => `<button class="ig-cell" data-i="${i}" aria-label="Abrir: ${t.a}"><img src="img/trabalhos/${t.f}-mini.jpg" alt="${t.a}" loading="lazy" width="640" height="640"><span class="ig-hover">${likes.has(t.f) ? '♥' : '♡'}</span></button>`).join('');
}
function mostra(i) {
  atual = (i + lista.length) % lista.length; const t = lista[atual];
  pi.src = `img/trabalhos/${t.f}.jpg`; pi.alt = t.a; pc.textContent = `${atual + 1} de ${lista.length}`;
  const on = likes.has(t.f); like.textContent = on ? '♥' : '♡'; like.classList.toggle('on', on); like.setAttribute('aria-pressed', on);
}
function abre(i) { voltar = document.activeElement; mostra(i); modal.hidden = false; document.body.style.overflow = 'hidden'; document.getElementById('px').focus(); }
function fecha() { modal.hidden = true; document.body.style.overflow = ''; renderGrid(); voltar?.focus(); }
function curte(forcar) {
  const f = lista[atual].f; const on = forcar ? true : !likes.has(f);
  on ? likes.add(f) : likes.delete(f);
  try { localStorage.setItem('juh-likes', JSON.stringify([...likes])); } catch (e) {}
  mostra(atual);
  if (on) { pop.classList.remove('go'); void pop.offsetWidth; pop.classList.add('go'); }
}
gal.addEventListener('click', e => { const b = e.target.closest('.ig-cell'); if (b) abre(+b.dataset.i); });
document.getElementById('px').onclick = fecha;
document.getElementById('pp').onclick = () => mostra(atual - 1);
document.getElementById('pn').onclick = () => mostra(atual + 1);
like.onclick = () => curte(false);
pi.addEventListener('dblclick', () => curte(true));
modal.addEventListener('click', e => { if (e.target === modal) fecha(); });
document.addEventListener('keydown', e => { if (modal.hidden) return; if (e.key === 'Escape') fecha(); if (e.key === 'ArrowLeft') mostra(atual - 1); if (e.key === 'ArrowRight') mostra(atual + 1); });
let x0 = null, tUlt = 0;
modal.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
modal.addEventListener('touchend', e => {
  if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(dx) > 50) return mostra(atual + (dx < 0 ? 1 : -1));
  if (e.target === pi) { const n = Date.now(); if (n - tUlt < 300) curte(true); tUlt = n; }
});
renderGrid();
}
