# THE RITCHMAN

**Private Wealth Management**  
*YOUR WEALTH. YOUR LEGACY.*

Plataforma premium de gestão patrimonial (Family Office digital): contas, investimentos, bens, dívidas, cartões, empresas, metas, voz, Intelligence e relatórios.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · Supabase (Auth + PostgreSQL + RLS) · Recharts · Web Speech API

## Início rápido

```bash
npm install --legacy-peer-deps
cp .env.example .env
# Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
# Execute as migrations 001–005 no Supabase SQL Editor
npm run dev
```

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Preview do build |
| `npm run test` | Testes unitários (Vitest) |
| `npm run typecheck` | Verificação TypeScript |

## Módulos

- **Auth** — login, registro, recuperação de senha
- **Dashboard** — patrimônio líquido consolidado
- **Wallet** — contas, receitas, despesas, transferências, recorrências
- **Investimentos** — carteira com rentabilidade
- **Patrimônio** — bens + dívidas
- **Cartões** — limites e faturas
- **Empresas / Metas / Documentos / Lifestyle**
- **Comando de voz** — microfone flutuante (pt-BR)
- **Intelligence** — perguntas sobre dados reais
- **Relatórios** — consolidado + export CSV
- **Notificações**
- **PWA** — instalável

## Identidade visual

Preto `#090A0D` · Grafite · Vermelho `#E32636` · Sem dourado · Navbar inspirada na faixa luminosa (conceito Porsche 911 2020)

## Segurança

- Row Level Security em todas as tabelas privadas
- Apenas `anon` key no cliente
- Rotas autenticadas
- Ver [PRODUCTION.md](./PRODUCTION.md)

## Migrations

`supabase/migrations/001` … `005` (ordem sequencial)

---

THE RITCHMAN — YOUR WEALTH. YOUR LEGACY.
