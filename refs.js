{
const R = [
  { t: 'Estrelas', f: '01' },
  { t: 'Tartaruga', f: '02' },
  { t: 'Dragão', f: '03' },
  { t: 'Dragão, sol e lua', f: '04' },
  { t: 'Guepardo', f: '05' },
  { t: 'Raposa com arabescos', f: '06' },
  { t: 'Dragão de fogo', f: '07' },
  { t: 'Dragãozinho', f: '08' },
  { t: 'Gatinho preto', f: '09' },
  { t: 'Gatinho em pé', f: '10' },
  { t: 'Três dragões', f: '11' },
  { t: 'Gatinhos fada', f: '12' },
  { t: 'Dragões e estrelas', f: '13' },
  { t: 'Sol e lua com arabescos', f: '14' },
  { t: 'Sol e lua em nanquim', f: '15' },
  { t: 'Gatos no sol e na lua', f: '16' },
  { t: 'Sol e lua entrelaçados', f: '17' },
];
const box = document.getElementById('refs');
if (box) {
  box.innerHTML = R.map((r, i) => `<button class="ref" data-i="${i}" aria-label="Ver ${r.t} ampliada"><span class="ref-art"><img src="img/referencias/${r.f}.png" alt="${r.t}, desenho em linha fina" loading="lazy"></span><span class="ref-t">${r.t}</span></button>`).join('');
  const lb = document.createElement('div');
  lb.className = 'lb lb-ref'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Referência ampliada');
  lb.innerHTML = '<button class="lb-x" aria-label="Fechar">×</button><button class="lb-nav lb-prev" aria-label="Anterior">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-nav lb-next" aria-label="Próxima">›</button>';
  document.body.appendChild(lb);
  const img = lb.querySelector('img'), cap = lb.querySelector('figcaption');
  let atual = 0, voltar = null;
  const mostra = i => { atual = (i + R.length) % R.length; img.src = `img/referencias/${R[atual].f}.png`; img.alt = R[atual].t; cap.innerHTML = `<b>${R[atual].t}</b><span>${atual + 1} de ${R.length}</span>`; };
  const abre = i => { voltar = document.activeElement; mostra(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); };
  const fecha = () => { lb.hidden = true; document.body.style.overflow = ''; voltar?.focus(); };
  box.addEventListener('click', e => { const b = e.target.closest('.ref'); if (b) abre(+b.dataset.i); });
  lb.querySelector('.lb-x').onclick = fecha;
  lb.querySelector('.lb-prev').onclick = () => mostra(atual - 1);
  lb.querySelector('.lb-next').onclick = () => mostra(atual + 1);
  lb.addEventListener('click', e => { if (e.target === lb) fecha(); });
  document.addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') fecha(); if (e.key === 'ArrowLeft') mostra(atual - 1); if (e.key === 'ArrowRight') mostra(atual + 1); });
  let x0 = null; lb.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) mostra(atual + (dx < 0 ? 1 : -1)); x0 = null; });
}
}
