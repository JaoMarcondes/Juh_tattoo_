{
const T = window.TRABALHOS, gal = document.getElementById('gal'), lb = document.getElementById('lb'), img = document.getElementById('lbi'), cap = document.getElementById('lbc');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
gal.innerHTML = T.map((t, i) => `<button class="foto" data-i="${i}" aria-label="Ver ${esc(t.t)} ampliada"><img src="img/trabalhos/${t.f}-mini.jpg" alt="${esc(t.t)}, ${esc(t.d)}" loading="lazy" width="640" height="640"><span><b>${esc(t.t)}</b>${esc(t.d)}</span></button>`).join('');
let atual = 0, voltar = null;
function mostra(i) { atual = (i + T.length) % T.length; const t = T[atual]; img.src = `img/trabalhos/${t.f}.jpg`; img.alt = `${t.t}, ${t.d}`; cap.innerHTML = `<b>${esc(t.t)}</b> ${esc(t.d)} <span>${atual + 1} de ${T.length}</span>`; }
function abre(i) { voltar = document.activeElement; mostra(i); lb.hidden = false; document.body.style.overflow = 'hidden'; document.getElementById('lbx').focus(); }
function fecha() { lb.hidden = true; document.body.style.overflow = ''; voltar?.focus(); }
gal.addEventListener('click', e => { const b = e.target.closest('.foto'); if (b) abre(+b.dataset.i); });
document.getElementById('lbx').onclick = fecha;
document.getElementById('lbp').onclick = () => mostra(atual - 1);
document.getElementById('lbn').onclick = () => mostra(atual + 1);
lb.addEventListener('click', e => { if (e.target === lb) fecha(); });
document.addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') fecha(); if (e.key === 'ArrowLeft') mostra(atual - 1); if (e.key === 'ArrowRight') mostra(atual + 1); });
let x0 = null; lb.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
lb.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) mostra(atual + (dx < 0 ? 1 : -1)); x0 = null; });
}
