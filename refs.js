{
const R = [
  { t: 'Dragão em linha fina', f: '01' },
  { t: 'Fuligens no varal de estrelas', f: '02' },
  { t: 'ART espelhado', f: '03' },
  { t: 'Sol em traço', f: '04' },
  { t: 'Sol preenchido', f: '05' },
  { t: 'Serpente e lua', f: '06' },
  { t: 'Ramos delicados', f: '07' },
  { t: 'Estrelas pendentes', f: '08' },
  { t: 'Ornamental com lua', f: '09' },
  { t: 'Lírio', f: '10' },
  { t: 'Concha', f: '11' },
  { t: 'Tartaruguinhas', f: '12' },
  { t: 'Libélula', f: '13' },
  { t: 'Sol, lua e onda', f: '14' },
  { t: 'Dragão de cauda vermelha', f: '15' },
  { t: 'Libélula com estrela', f: '16' },
  { t: 'Estrela-do-mar', f: '17' },
  { t: 'Fuligens com estrelas', f: '18' },
  { t: 'Hibisco', f: '19' },
  { t: 'Meia flor de lótus', f: '20' },
  { t: 'Lírio com ramos', f: '21' },
  { t: 'Lírio-do-vale', f: '22' },
  { t: 'Mariposa pontilhada', f: '23' },
  { t: 'Florzinha sorridente', f: '24' },
  { t: 'Coração anatômico', f: '25' },
  { t: 'Cogumelo', f: '26' },
  { t: 'Água-viva com estrela', f: '27' },
  { t: 'Intensa', f: '28' },
  { t: 'Tulipa', f: '29' },
  { t: 'Abelha', f: '30' },
  { t: 'Máscara pontilhada', f: '31' },
  { t: 'Amor', f: '32' },
];
const box = document.getElementById('refs');
if (box) {
  box.innerHTML = R.map((r, i) => `<button class="ref" data-i="${i}" aria-label="Ver ${r.t} ampliada"><span class="ref-art"><img src="img/referencias/${r.f}.png" alt="${r.t}, desenho em linha fina" loading="lazy"></span></button>`).join('');
  const lb = document.createElement('div');
  lb.className = 'lb lb-ref'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Referência ampliada');
  lb.innerHTML = '<button class="lb-x" aria-label="Fechar">×</button><button class="lb-nav lb-prev" aria-label="Anterior">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-nav lb-next" aria-label="Próxima">›</button>';
  document.body.appendChild(lb);
  const img = lb.querySelector('img'), cap = lb.querySelector('figcaption');
  let atual = 0, voltar = null;
  const mostra = i => { atual = (i + R.length) % R.length; img.src = `img/referencias/${R[atual].f}.png`; img.alt = R[atual].t; cap.innerHTML = `<span>${atual + 1} de ${R.length}</span>`; };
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
