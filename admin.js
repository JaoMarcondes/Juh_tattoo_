{
const A = window.AG, sb = A.sb;
const app = document.getElementById('app'), who = document.getElementById('who');
let user = null, reservas = [], bloqueados = new Set(), aviso = '';

function gate(msgTxt = '') {
  who.innerHTML = '<a class="btn btn-ghost btn-sm" href="./">Ver agenda</a>';
  app.innerHTML = `<div class="card gate"><h3 class="sec-title" style="font-size:24px">Área do administrador</h3><p class="sec-sub">Só os números autorizados conseguem entrar.</p>
  <form id="f" novalidate>
    <div class="field"><label for="tel">Telefone com DDD</label><input id="tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(19) 99999-9999…"></div>
    <div class="field"><label for="senha">Senha</label><input id="senha" type="password" autocomplete="current-password" placeholder="Sua senha…"></div>
    <button class="btn btn-dark btn-block" id="go">Entrar</button><p class="msg ${msgTxt ? 'err' : ''}" id="msg">${A.esc(msgTxt)}</p>
  </form>
  <p class="sec-sub" style="margin-top:14px">Primeiro acesso? Crie a sua conta na <a href="./">página da agenda</a> com o seu número e volte aqui.</p></div>`;
  const tel = document.getElementById('tel'); tel.addEventListener('input', () => tel.value = A.mascara(tel.value));
  document.getElementById('f').addEventListener('submit', async e => {
    e.preventDefault(); const msg = document.getElementById('msg'), go = document.getElementById('go');
    const t = A.digitos(tel.value), senha = document.getElementById('senha').value;
    if (t.length < 12) { msg.className = 'msg err'; msg.textContent = 'Digite o telefone com DDD.'; return; }
    go.disabled = true; go.textContent = 'Entrando…';
    const { error } = await sb.auth.signInWithPassword({ email: A.emailDe(t), password: senha });
    if (error) { go.disabled = false; go.textContent = 'Entrar'; msg.className = 'msg err'; msg.textContent = A.traduz(error); }
  });
}

function painel() {
  who.innerHTML = `<span>${A.esc(A.bonito(A.telDoUser(user)))}</span><a class="btn btn-ghost btn-sm" href="./">Ver agenda</a><button class="btn btn-ghost btn-sm" id="sair">Sair</button>`;
  document.getElementById('sair').onclick = () => sb.auth.signOut();
  const dias = []; for (let d = 1; d <= 31; d++) if (A.abertos(d).length) dias.push(d);
  const ocup = new Set(reservas.map(r => r.dia)), tom = new Set(reservas.map(r => A.chave(r.dia, r.horario)));
  const livres = dias.filter(d => !bloqueados.has(A.iso(d))).reduce((n, d) => n + A.abertos(d).filter(h => !tom.has(A.chave(A.iso(d), A.rot(h)))).length, 0);

  const lista = reservas.length ? reservas.map(r => { const d = A.diaDe(r.dia); return `
    <div class="row"><div class="date-chip"><div><b>${d}</b><small>${A.semCurta(d)}</small></div></div>
    <div><div class="name">${A.esc(r.nome)}</div><div class="sub">${A.esc(r.horario)} · <a href="https://wa.me/${A.esc(r.telefone)}" target="_blank" rel="noopener">${A.esc(A.bonito(r.telefone))}</a></div></div>
    <button class="btn btn-ghost btn-sm" data-cancel="${r.id}" data-d="${d}" data-n="${A.esc(r.nome)}">Cancelar</button></div>`; }).join('')
    : '<div class="empty">Nenhuma reserva ainda. Quando alguém reservar, aparece aqui.</div>';

  const grade = dias.map(d => { const k = A.iso(d), b = bloqueados.has(k), o = ocup.has(k);
    return `<button class="day ${o ? 'taken' : b ? 'blocked' : 'free'}" data-b="${d}" ${o ? 'disabled' : ''} aria-pressed="${b}" aria-label="${d} de dezembro, ${o ? 'reservado' : b ? 'fechado, toque para abrir' : 'aberto, toque para fechar'}"><b>${d}</b><small>${o ? 'Reservado' : b ? 'Fechado' : 'Aberto'}</small></button>`; }).join('');

  app.innerHTML = `<div class="wrap">
    <div class="page-title"><div><h1>Reservas de dezembro</h1><p>Veja quem marcou, cancele reservas e feche dias da agenda.</p></div><button class="btn btn-ghost" id="atualizar">Atualizar</button></div>
    <div class="stats"><div class="stat"><b>${reservas.length}</b><span>reservas</span></div><div class="stat"><b>${livres}</b><span>horários livres</span></div><div class="stat"><b>${[...bloqueados].length}</b><span>dias fechados</span></div></div>
    <div class="admin-grid">
      <section class="card list" aria-labelledby="t1"><div style="padding:12px 12px 4px"><h2 class="sec-title" id="t1">Reservas</h2><p class="sec-sub">Em ordem de data. Toque no telefone para abrir o WhatsApp.</p></div>${lista}</section>
      <section class="card cal" aria-labelledby="t2"><h2 class="sec-title" id="t2">Abrir e fechar dias</h2><p class="sec-sub">Toque em um dia para fechar ou reabrir. Dias reservados não podem ser fechados: cancele a reserva antes.</p>
        <div class="days" style="grid-template-columns:repeat(4,minmax(0,1fr))">${grade}</div></section>
    </div></div>`;

  document.getElementById('atualizar').onclick = carregar;
  app.querySelectorAll('[data-cancel]').forEach(b => b.onclick = async () => {
    if (!await A.confirmar('Cancelar esta reserva?', `${b.dataset.n} perde o dia ${b.dataset.d} de dezembro, e o dia volta a ficar livre.`, 'Cancelar reserva')) return;
    const { error } = await sb.from('agendamentos').delete().eq('id', +b.dataset.cancel);
    if (error) return A.toast(A.traduz(error)); A.toast('Reserva cancelada.'); carregar();
  });
  app.querySelectorAll('[data-b]').forEach(b => b.onclick = async () => {
    const k = A.iso(+b.dataset.b); b.disabled = true;
    const { error } = bloqueados.has(k) ? await sb.from('dias_bloqueados').delete().eq('dia', k) : await sb.from('dias_bloqueados').insert({ dia: k });
    if (error) { b.disabled = false; return A.toast(A.traduz(error)); }
    A.toast(bloqueados.has(k) ? `Dia ${b.dataset.b} reaberto.` : `Dia ${b.dataset.b} fechado.`); carregar();
  });
}

async function carregar() {
  const [r, b] = await Promise.all([
    sb.from('agendamentos').select('id,dia,horario,nome,telefone').order('dia'),
    sb.from('dias_bloqueados').select('dia'),
  ]);
  if (r.error || b.error) { app.innerHTML = '<div class="wrap"><div class="card empty">Não deu para carregar. Confira a internet e recarregue.</div></div>'; return; }
  reservas = r.data || []; bloqueados = new Set((b.data || []).map(x => x.dia)); painel();
}

async function checar(session) {
  user = session?.user || null;
  if (!user) { const m = aviso; aviso = ''; return gate(m); }
  const { data, error } = await sb.rpc('is_admin');
  if (error || data !== true) { aviso = 'Este número não tem acesso de administrador.'; await sb.auth.signOut(); return; }
  carregar();
}

app.innerHTML = '<div class="wrap"><p class="sec-sub">Carregando…</p></div>';
sb.auth.onAuthStateChange((_e, s) => setTimeout(() => checar(s), 0));
}
