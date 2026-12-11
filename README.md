<div align="center">

<img src="img/logo-512.png" alt="Logo Juh Tattoo" width="160">

# Juh Tattoo · Agenda de dezembro

**Agendamento online de sessões de tatuagem: a cliente escolhe o dia, entra com o telefone e garante a vaga.**

![HTML](https://img.shields.io/badge/HTML5-0b0a09?style=for-the-badge&logo=html5&logoColor=efe3d4)
![CSS](https://img.shields.io/badge/CSS3-0b0a09?style=for-the-badge&logo=css&logoColor=efe3d4)
![JavaScript](https://img.shields.io/badge/JavaScript-0b0a09?style=for-the-badge&logo=javascript&logoColor=efe3d4)
![Supabase](https://img.shields.io/badge/Supabase-0b0a09?style=for-the-badge&logo=supabase&logoColor=efe3d4)
![Vercel](https://img.shields.io/badge/Vercel-0b0a09?style=for-the-badge&logo=vercel&logoColor=efe3d4)

</div>

---

## Sobre

Site de agenda feito para o estúdio **Juh Tattoo** (`juh_tatto_`). Mostra o mês de dezembro inteiro, destaca os dias com horário livre e deixa cada cliente reservar a sua sessão em poucos toques, direto do celular.

Cada dia tem **uma vaga só** e cada pessoa pode ter **uma reserva por mês**. Quem marcar primeiro fica com o dia.

## Funcionalidades

**Para as clientes**
- Calendário de dezembro com os dias livres, ocupados e fechados
- Criar conta e entrar com **telefone e senha**
- Reservar o dia em um toque e ver o "ingresso" da reserva
- Cancelar a própria reserva, liberando o dia para outra pessoa
- Layout pensado primeiro para o celular

**Para a administração** (`/admin.html`)
- Acesso liberado só para os **2 números autorizados**
- Lista de todas as reservas, com nome e WhatsApp clicável
- Cancelar qualquer reserva
- Fechar e reabrir dias da agenda

## Horários de dezembro

| Dias | Horário |
| --- | --- |
| Segunda a sexta, até o dia 23 | 18h |
| Sábado, 19 | 10h às 15h |
| Domingo, 20 | 10h às 11h |

Dias que já passaram ficam bloqueados automaticamente.

## Segurança

As regras não dependem só do site: elas também são garantidas pelo banco (Supabase, com Row Level Security).

- Um dia não pode ter duas reservas, e uma pessoa não pode ter duas reservas
- Só dá para reservar dias e horários que seguem a tabela acima
- Visitantes veem **quais dias** estão ocupados, mas nunca **quem** reservou
- Só os números da tabela `admins` conseguem ver, cancelar e bloquear tudo

## Tecnologias

- **HTML, CSS e JavaScript** puros, sem framework e sem build
- **Supabase**: banco Postgres, login e regras de acesso
- **Vercel**: hospedagem, com deploy automático a cada push
- Visual inspirado no design system do Amie ([Refero Styles](https://styles.refero.design)), adaptado às cores da logo
- Fontes: Cormorant Garamond (títulos) e Inter (textos)

## Estrutura

```
├── index.html      → página de agendamento
├── admin.html      → painel da administração
├── styles.css      → todo o visual (cores, fontes, calendário, celular)
├── common.js       → conexão com o Supabase, regras de horário e utilidades
├── app.js          → calendário, login e reservas
├── admin.js        → reservas, cancelamentos e dias fechados
├── supabase.sql    → tabelas, funções e regras de acesso do banco
└── img/            → logo redonda e favicons
```

## Como rodar

1. **Banco:** no Supabase, abra *SQL Editor → New query*, cole o conteúdo de `supabase.sql` e clique em *Run*.
2. **Login:** em *Authentication → Sign In / Providers → Email*, desligue **Confirm email**. O login usa o telefone como identificador, então não existe e-mail para confirmar.
3. **Chaves:** em `common.js`, confira `SUPABASE_URL` e `SUPABASE_KEY` (a chave *publishable*, que pode ficar no site).
4. **Admins:** os números ficam na tabela `admins`, no formato `55` + DDD + número (ex.: `5519999999999`). Cada admin cria a conta pelo site com o próprio número e depois entra em `/admin.html`.
5. **Publicar:** importe o repositório na Vercel. Não tem build: é só publicar a pasta como site estático.

Para testar no computador, abra a pasta com um servidor simples (por exemplo, a extensão *Live Server* do VS Code). Abrir o `index.html` direto pelo explorador de arquivos pode bloquear o carregamento.

## Ajustes rápidos

- **Mudar os horários:** função `horarioDo()` em `common.js` **e** a regra `regras_de_horario` em `supabase.sql`. As duas precisam bater.
- **Mudar as cores:** variáveis no começo de `styles.css` (`--canvas`, `--ink`, `--sky`…).
- **Trocar o mês:** `ANO` e `MES` em `common.js`, mais as datas da regra no SQL.

---

<div align="center">

Feito por **João Guilherme Marcondes** para a **Juh Tattoo**

</div>
