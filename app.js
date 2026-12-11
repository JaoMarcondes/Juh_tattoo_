{
const A = window.AG, sb = A.sb;
const daysEl = document.getElementById('days'), side = document.getElementById('side'), who = document.getElementById('who'), livresEl = document.getElementById('livres');

let user = null, admin = false, minha = null, sel = null, hora = null, aba = 'criar', erroCarga = false, acabou = false;
let ocupados = new Set(), bloqueados = new Set();

/* ---------- calendário ---------- */
function renderCal() {
  const first = new Date(A.ANO, A.MES, 1).getDay(), total = 31, hoje = new Date();
  let html = '', livres = 0;
  for (let i = 0; i < first; i++) html += '<div aria-hidden="true"></div>';
  for (let d = 1; d <= total; d++) {
    const k = A.iso(d), abertos = A.abertos(d), livresDia = abertos.filter(h => !ocupados.has(A.chave(k, A.rot(h)))), isToday = hoje.getFullYear() === A.ANO && hoje.getMonth() === A.MES && hoje.getDate() === d;
    let cls = 'day', tag = '', dis = true, aria = `${d} de dezembro`;
    if (minha && minha.dia === k) { cls += ' mine'; tag = 'Sua reserva'; dis = false; aria += ', sua reserva'; }
    else if (abertos.length && bloqueados.has(k)) { cls += ' blocked'; tag = 'Fechado'; aria += ', fechado'; }
    else if (abertos.length && !livresDia.length) { cls += ' taken'; tag = 'Ocupado'; aria += ', ocupado'; }
    else if (livresDia.length) { cls += ' free'; tag = livresDia.map(A.rot).join(' · '); dis = false; livres += livresDia.length; aria += `, livre às ${livresDia.map(A.rot).join(' e ')}`; }
    else aria += ', sem horário';
    if (sel === d) cls += ' sel';
    if (isToday) cls += ' today';
    html += `<button class="${cls}" data-d="${d}" ${dis ? 'disabled' : ''} aria-pressed="${sel === d}" aria-label="${aria}"><b>${d}</b>${tag ? `<small>${tag}</small>` : ''}</button>`;
  }
  daysEl.innerHTML = html;
  livresEl.textContent = livres === 1 ? '1 horário livre' : `${livres} horários livres`;
}

/* ---------- topo ---------- */
function renderWho() {
  if (!user) { who.innerHTML = '<button class="btn btn-ghost btn-sm" id="entrarTopo">Entrar</button>'; document.getElementById('entrarTopo').onclick = () => { aba = 'entrar'; sel = null; render(); side.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; return; }
  who.innerHTML = `<span>${A.esc(A.bonito(A.telDoUser(user)))}</span>${admin ? '<a class="btn btn-ghost btn-sm" href="admin.html">Admin</a>' : ''}<button class="btn btn-ghost btn-sm" id="sair">Sair</button>`;
  document.getElementById('sair').onclick = async () => { await sb.auth.signOut(); };
}

/* ---------- painel lateral ---------- */
const regras = `<div class="rules"><div><b>Segunda a sexta</b>até o dia 23, às 18h</div><div><b>Sábado, 19</b>às 10h e às 15h</div><div><b>Domingo, 20</b>às 10h e às 11h</div></div>`;

function livresDe(d) { const k = A.iso(d); return A.abertos(d).filter(h => !ocupados.has(A.chave(k, A.rot(h)))); }
function slotHtml(d) {
  const ls = livresDe(d);
  if (!hora || !ls.includes(hora)) hora = ls[0] ?? null;
  const chips = ls.length > 1 ? `<div class="chips" role="radiogroup" aria-label="Horário">${ls.map(h => `<button type="button" role="radio" class="chip" aria-checked="${h === hora}" data-h="${h}">${A.rot(h)}</button>`).join('')}</div>` : '';
  return `<div class="slot"><div class="slot-time">${hora != null ? A.rot(hora) : '—'}</div><div class="slot-date">${A.sem(d)}<br><b>${d} de dezembro</b></div></div>${chips}`;
}
function ligaChips() { side.querySelectorAll('.chip').forEach(c => c.onclick = () => { hora = +c.dataset.h; renderSide(); }); }

function authForm(d) {
  const criar = aba === 'criar';
  return `<div class="tabs" role="tablist"><button role="tab" aria-selected="${criar}" data-aba="criar">Criar conta</button><button role="tab" aria-selected="${!criar}" data-aba="entrar">Já tenho conta</button></div>
  <form id="auth" novalidate>
    ${criar ? '<div class="field"><label for="nome">Seu nome</label><input id="nome" autocomplete="name" maxlength="80" placeholder="Ex.: Ana Souza…"></div>' : ''}
    <div class="field"><label for="tel">Telefone com DDD</label><input id="tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(19) 99999-9999…"></div>
    <div class="field"><label for="senha">Senha</label><input id="senha" type="password" autocomplete="${criar ? 'new-password' : 'current-password'}" placeholder="${criar ? 'Mínimo de 6 caracteres…' : 'Sua senha…'}"></div>
    <button class="btn btn-pri btn-block" id="go">${criar ? (d ? `Criar conta e reservar ${d}/12 às ${A.rot(hora)}` : 'Criar conta') : (d ? `Entrar e reservar ${d}/12 às ${A.rot(hora)}` : 'Entrar')}</button>
    <p class="msg" id="msg"></p>
  </form>`;
}

function renderSide() {
  if (erroCarga) { side.innerHTML = `<h3>Não deu para carregar a agenda</h3><p class="lead">Confira a internet e tente de novo.</p><button class="btn btn-ghost" id="retry">Tentar de novo</button>`; document.getElementById('retry').onclick = carregar; return; }

  if (minha) {
    const d = A.diaDe(minha.dia);
    side.innerHTML = `${acabou ? '<div class="done"><div class="check" aria-hidden="true">✓</div><h3>Reserva confirmada!</h3></div>' : '<h3>Sua reserva</h3>'}
      <p class="lead">${acabou ? 'Tudo certo, ' + A.esc(minha.nome.split(' ')[0]) + '. Te esperamos.' : 'Cada pessoa pode ter uma reserva por mês.'}</p>
      <div class="ticket"><span>${A.sem(d)}</span><strong>${d} de dezembro</strong><span>${A.esc(minha.horario)}</span></div>
      <button class="btn btn-ghost btn-block" id="cancelar">Cancelar minha reserva</button>`;
    document.getElementById('cancelar').onclick = cancelar;
    return;
  }

  if (!sel) {
    side.innerHTML = user
      ? `<h3>Escolha um dia</h3><p class="lead">Toque em um dia livre no calendário para reservar.</p>${regras}`
      : `<h3>Escolha um dia</h3><p class="lead">Toque em um dia livre no calendário. Depois é só entrar com o seu telefone.</p>${authForm(null)}${regras}`;
    if (!user) ligaAuth(null);
    return;
  }

  if (!user) {
    side.innerHTML = `<h3>Quase lá</h3><p class="lead">Entre com o seu telefone para garantir este horário.</p>${slotHtml(sel)}${authForm(sel)}`;
    ligaChips(); ligaAuth(sel);
    return;
  }

  const nome = user.user_metadata?.nome || '';
  side.innerHTML = `<h3>Confirmar reserva</h3><p class="lead">Confira o dia e o horário.</p>${slotHtml(sel)}
    <div class="field"><label for="nomeR">Nome na reserva</label><input id="nomeR" autocomplete="name" maxlength="80" value="${A.esc(nome)}" placeholder="Ex.: Ana Souza…"></div>
    <button class="btn btn-pri btn-block" id="reservar">Reservar ${sel}/12 às ${A.rot(hora)}</button><p class="msg" id="msg"></p>`;
  ligaChips();
  document.getElementById('reservar').onclick = () => reservar(sel, hora, document.getElementById('nomeR').value.trim());
}

function ligaAuth(d) {
  side.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { aba = b.dataset.aba; renderSide(); });
  const tel = document.getElementById('tel');
  tel.addEventListener('input', () => { tel.value = A.mascara(tel.value); });
  document.getElementById('auth').addEventListener('submit', async e => {
    e.preventDefault();
    const msg = document.getElementById('msg'), go = document.getElementById('go');
    const nome = document.getElementById('nome')?.value.trim() || '', t = A.digitos(tel.value), senha = document.getElementById('senha').value;
    const erro = (txt, id) => { msg.className = 'msg err'; msg.textContent = txt; if (id) document.getElementById(id).focus(); };
    if (aba === 'criar' && nome.length < 2) return erro('Digite o seu nome.', 'nome');
    if (t.length < 12) return erro('Digite o telefone com DDD.', 'tel');
    if (senha.length < 6) return erro('A senha precisa ter pelo menos 6 caracteres.', 'senha');
    go.disabled = true; const txt = go.textContent; go.textContent = 'Um instante…'; msg.textContent = '';
    const r = aba === 'criar'
      ? await sb.auth.signUp({ email: A.emailDe(t), password: senha, options: { data: { nome } } })
      : await sb.auth.signInWithPassword({ email: A.emailDe(t), password: senha });
    if (r.error) { go.disabled = false; go.textContent = txt; return erro(A.traduz(r.error)); }
    if (!r.data.session) { go.disabled = false; go.textContent = txt; return erro('Conta criada, mas o login automático está desligado no Supabase. Avise o administrador.'); }
    /* onAuthStateChange cuida do resto; se havia dia escolhido, reserva direto */
    pendente = d ? { d, h: hora, nome: nome || r.data.user?.user_metadata?.nome || '' } : null;
  });
}
let pendente = null;

/* ---------- ações ---------- */
async function reservar(d, h, nome) {
  const msg = document.getElementById('msg'), btn = document.getElementById('reservar');
  if (!nome || nome.length < 2) { if (msg) { msg.className = 'msg err'; msg.textContent = 'Digite o seu nome.'; } return; }
  if (btn) { btn.disabled = true; btn.textContent = 'Reservando…'; }
  const { error } = await sb.from('agendamentos').insert({ dia: A.iso(d), horario: A.rot(h), nome });
  if (error) {
    await carregar(false);
    const t = A.traduz(error);
    if (t === 'dup') {
      if (minha) { A.toast('Você já tem uma reserva.'); return; }
      hora = null; if (!livresDe(d).length) sel = null; render(); A.toast('Alguém acabou de reservar esse horário. Escolha outro.'); return;
    }
    render(); const m = document.getElementById('msg'); if (m) { m.className = 'msg err'; m.textContent = t; } return;
  }
  sel = null; hora = null; acabou = true; await carregar(false);
}

async function cancelar() {
  const d = A.diaDe(minha.dia);
  if (!await A.confirmar('Cancelar reserva?', `O dia ${d} de dezembro vai ficar livre para outra pessoa.`, 'Cancelar reserva')) return;
  const { error } = await sb.from('agendamentos').delete().eq('id', minha.id);
  if (error) return A.toast(A.traduz(error));
  acabou = false; A.toast('Reserva cancelada.'); await carregar(false);
}

/* ---------- dados ---------- */
async function carregar(mostrar = true) {
  try {
    const r = await A.ocupadosEBloqueados(); ocupados = r.ocupados; bloqueados = r.bloqueados; erroCarga = false;
    minha = null;
    if (user) {
      const { data, error } = await sb.from('agendamentos').select('id,dia,horario,nome').eq('user_id', user.id).maybeSingle();
      if (error) throw error; minha = data;
    }
  } catch (e) { erroCarga = true; }
  if (sel && (!livresDe(sel).length || bloqueados.has(A.iso(sel)))) sel = null;
  render();
}

function render() { renderCal(); renderWho(); renderSide(); }

daysEl.addEventListener('click', e => {
  const b = e.target.closest('.day:not([disabled])'); if (!b) return;
  const d = +b.dataset.d;
  if (minha) { if (A.iso(d) !== minha.dia) A.toast('Você já tem uma reserva. Cancele para escolher outro dia.'); return; }
  sel = sel === d ? null : d; hora = null; acabou = false; render();
  if (sel && innerWidth <= 900) side.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});

sb.auth.onAuthStateChange((_ev, session) => {
  const novo = session?.user || null;
  if ((novo?.id || null) === (user?.id || null) && !pendente) return;
  user = novo; acabou = false;
  setTimeout(async () => {
    admin = false;
    if (user) { const r = await sb.rpc('is_admin'); admin = !r.error && r.data === true; }
    await carregar(false);
    if (user && pendente && !minha) { const p = pendente; pendente = null; await reservar(p.d, p.h, p.nome); }
    pendente = null;
  }, 0);
});

render();
carregar();
}
