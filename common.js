/* ===== Configuração compartilhada (site e admin) ===== */
window.AG = (() => {
  const SUPABASE_URL = 'https://ibdbxyxrkrygmpwnzqkb.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_5Z29Cp7V3a7uoQjQpwqjeA_HQfBDwm9';
  const DOMINIO = '@agenda.app'; // o telefone vira um "e-mail" interno para o login com senha
  const ANO = 2026, MES = 11;    // dezembro (0 = janeiro)

  const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  /* Regras: seg a sex até o dia 23, às 18h; sábado 19 às 10h e às 15h; domingo 20 às 10h e às 11h.
     Cada horário é uma vaga. */
  function horarios(d) {
    if (d === 19) return [10, 15];
    if (d === 20) return [10, 11];
    const s = new Date(ANO, MES, d).getDay();
    if (s >= 1 && s <= 5 && d <= 23) return [18];
    return [];
  }
  const rot = h => h + 'h';
  const passouHora = (d, h) => new Date() >= new Date(ANO, MES, d, h);
  const abertos = d => horarios(d).filter(h => !passouHora(d, h));
  const chave = (dia, horario) => dia + '|' + horario;
  const iso = d => `${ANO}-12-${String(d).padStart(2, '0')}`;
  const diaDe = s => +String(s).slice(8, 10);
  const semana = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const sem = d => semana[new Date(ANO, MES, d).getDay()];
  const semCurta = d => ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(ANO, MES, d).getDay()];

  /* Telefone: guarda só dígitos com 55 na frente; mostra como (19) 99999-9999 */
  function digitos(v) { let x = String(v).replace(/\D/g, ''); if (x.length === 10 || x.length === 11) x = '55' + x; return x; }
  function mascara(v) {
    let x = String(v).replace(/\D/g, '').slice(0, 11);
    if (x.length > 6) return `(${x.slice(0, 2)}) ${x.slice(2, x.length - 4)}-${x.slice(-4)}`;
    if (x.length > 2) return `(${x.slice(0, 2)}) ${x.slice(2)}`;
    return x;
  }
  const bonito = d => { const x = String(d).replace(/^55/, ''); return mascara(x); };
  const emailDe = tel => digitos(tel) + DOMINIO;
  const telDoUser = u => (u?.email || '').split('@')[0];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function traduz(err) {
    const m = (err?.message || '').toLowerCase();
    if (m.includes('invalid login')) return 'Telefone ou senha incorretos.';
    if (m.includes('rate limit') || err?.status === 429) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
    if (m.includes('signups not allowed') || m.includes('signup is disabled')) return 'Cadastro desligado no Supabase. Avise o administrador.';
    if (m.includes('invalid') && m.includes('email')) return 'O Supabase recusou o cadastro (e-mail interno inválido). Avise o administrador.';
    if (m.includes('not confirmed')) return 'Essa conta foi criada antes da liberação do login. Avise o administrador para apagar e crie de novo.';
    if (m.includes('already registered') || m.includes('already been registered')) return 'Esse telefone já tem conta. Entre com a sua senha.';
    if (m.includes('password')) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (m.includes('duplicate') || err?.code === '23505') return 'dup';
    if (m.includes('fetch') || m.includes('network')) return 'Sem conexão. Confira a internet e tente de novo.';
    return 'Algo deu errado: ' + (err?.message || 'erro desconhecido') + '.';
  }

  function toast(t) {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600);
  }

  function confirmar(titulo, texto, ok = 'Confirmar') {
    return new Promise(res => {
      const d = document.createElement('div'); d.className = 'dialog on';
      d.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="dt"><h3 id="dt">${esc(titulo)}</h3><p>${esc(texto)}</p><div class="acts"><button class="btn btn-ghost" data-v="0">Voltar</button><button class="btn btn-danger" data-v="1">${esc(ok)}</button></div></div>`;
      document.body.appendChild(d); d.querySelector('[data-v="0"]').focus();
      const fim = v => { d.remove(); res(v); };
      d.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) fim(b.dataset.v === '1'); else if (e.target === d) fim(false); });
      d.addEventListener('keydown', e => { if (e.key === 'Escape') fim(false); });
    });
  }

  async function ocupadosEBloqueados() {
    const [a, b] = await Promise.all([sb.rpc('horarios_ocupados'), sb.from('dias_bloqueados').select('dia')]);
    if (a.error) throw a.error; if (b.error) throw b.error;
    return {
      ocupados: new Set((a.data || []).map(x => chave(x.dia, x.horario))),
      bloqueados: new Set((b.data || []).map(x => x.dia)),
    };
  }

  return { sb, ANO, MES, horarios, rot, passouHora, abertos, chave, iso, diaDe, sem, semCurta, digitos, mascara, bonito, emailDe, telDoUser, esc, traduz, toast, confirmar, ocupadosEBloqueados };
})();
