# THE RITCHMAN — Preparação para Produção

## 1. Variáveis de ambiente

```bash
cp .env.example .env
```

Obrigatórias (apenas anon key no frontend):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

**Nunca** coloque `SERVICE_ROLE` ou chaves de IA no frontend.

## 2. Banco de dados

No SQL Editor do Supabase, execute **nesta ordem**:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_atomic_balance_and_recurring.sql`
3. `supabase/migrations/003_credit_cards.sql`
4. `supabase/migrations/004_etapa4.sql`
5. `supabase/migrations/005_notifications.sql`

Confirme RLS ativo em todas as tabelas privadas.

## 3. Auth Supabase

- Habilite Email auth
- Configure URL de redirect do site (ex.: `https://seu-dominio.com`)
- Opcional: confirmação de e-mail

## 4. Build

```bash
npm install --legacy-peer-deps
npm run test
npm run typecheck
npm run build
npm run preview
```

## 5. Deploy (Vercel)

O arquivo `vercel.json` configura o build (`npm run build`), a saída (`dist`) e o fallback para `index.html`, necessário para abrir ou atualizar rotas internas do React Router.

1. Importe o repositório em [vercel.com/new](https://vercel.com/new).
2. Mantenha o preset **Vite** e confirme `npm run build` como build command e `dist` como output directory (já definidos em `vercel.json`).
3. Em **Settings → Environment Variables**, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nos ambientes desejados (Production, Preview e/ou Development).
4. Faça o deploy. Após alterar variáveis, gere um novo deployment para incluí-las no bundle.
5. No Supabase, adicione o domínio Vercel em **Authentication → URL Configuration**: defina o domínio principal como **Site URL** e inclua `https://*.vercel.app/**` nos **Redirect URLs** para previews, se forem usados.

Para deploy pela CLI, instale/execute o Vercel CLI, autentique-se e rode `vercel` para Preview ou `vercel --prod` para Produção. Configure as mesmas variáveis no projeto Vercel antes do deploy.

## 6. PWA

- `public/manifest.webmanifest`
- `public/sw.js` (registrado em `main.tsx`)
- Ícone: `public/favicon.svg`

Para ícones PNG 192/512, exporte a partir do monograma R e coloque em `public/icons/`.

## 7. Segurança (checklist)

- [x] RLS por `auth.uid()`
- [x] Rotas protegidas no frontend
- [x] Anon key apenas (sem service role)
- [x] Error boundary global
- [ ] Revisar políticas Storage se habilitar upload de documentos
- [ ] Rate limit em Edge Functions se usar IA externa
- [ ] HTTPS obrigatório em produção

## 8. Testes

```bash
npm run test
```

Cobre: cálculos financeiros, parser de voz, Intelligence (dados reais / sem invenção).

## 9. Comando de voz

Requer HTTPS (ou localhost) e permissão de microfone. Funciona em Chrome/Edge/Safari recentes (Web Speech API).

---

THE RITCHMAN — YOUR WEALTH. YOUR LEGACY.
