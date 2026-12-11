{
const F = window.FONTES, grid = document.getElementById('grid'), txt = document.getElementById('txt'), tam = document.getElementById('tam'), count = document.getElementById('count'), nfav = document.getElementById('nfav');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let cat = 'all', favs = new Set();
try { favs = new Set(JSON.parse(localStorage.getItem('juh-letras-fav') || '[]')); txt.value = localStorage.getItem('juh-letras-txt') || txt.value; } catch (e) {}
const salva = () => { try { localStorage.setItem('juh-letras-fav', JSON.stringify([...favs])); localStorage.setItem('juh-letras-txt', txt.value); } catch (e) {} };
const nomeCat = { c: 'Cursiva', g: 'Gótica', o: 'Outra' };

function render() {
  const t = txt.value.trim() || 'Milenna';
  const lista = F.map((f, i) => ({ ...f, i: i + 1 })).filter(f => cat === 'all' || (cat === 'fav' ? favs.has(f.n) : f.c === cat));
  nfav.textContent = favs.size ? '(' + favs.size + ')' : '';
  count.textContent = cat === 'fav' && !lista.length ? 'Nenhuma favorita ainda. Toque no coração de uma letra para guardar aqui.' : lista.length + (lista.length === 1 ? ' letra' : ' letras');
  grid.innerHTML = lista.map(f => `<article class="letra"><header><span><b>${f.i}</b> ${esc(f.n)}</span><span class="tag">${nomeCat[f.c]}</span></header>
    <div class="amostra" style="font-family:'${esc(f.n)}',cursive;font-size:${tam.value}px">${esc(t)}</div>
    <footer><button class="icon ${favs.has(f.n) ? 'on' : ''}" data-fav="${esc(f.n)}" aria-pressed="${favs.has(f.n)}" aria-label="${favs.has(f.n) ? 'Tirar dos favoritos' : 'Favoritar'} ${esc(f.n)}">${favs.has(f.n) ? '♥' : '♡'}</button>
    <button class="btn btn-ghost btn-sm" data-copy="${f.i} · ${esc(f.n)}">Copiar nome</button></footer></article>`).join('');
}
txt.addEventListener('input', () => { salva(); document.querySelectorAll('.amostra').forEach(a => a.textContent = txt.value.trim() || 'Milenna'); });
tam.addEventListener('input', () => document.querySelectorAll('.amostra').forEach(a => a.style.fontSize = tam.value + 'px'));
document.getElementById('cats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; document.querySelectorAll('#cats .chip').forEach(x => x.setAttribute('aria-checked', x === b)); render(); });
grid.addEventListener('click', async e => {
  const f = e.target.closest('[data-fav]');
  if (f) { const n = f.dataset.fav; favs.has(n) ? favs.delete(n) : favs.add(n); salva(); render(); return; }
  const c = e.target.closest('[data-copy]');
  if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); c.textContent = 'Copiado'; } catch (err) { c.textContent = c.dataset.copy; } setTimeout(() => c.textContent = 'Copiar nome', 2000); }
});
render();
}
