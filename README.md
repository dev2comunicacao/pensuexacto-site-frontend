# Pensu Exacto — Frontend

Aplicação frontend do Pensu Exacto, construída com Next.js App Router, React,
TypeScript e Tailwind CSS. O painel administrativo usa a edição gratuita do
TailAdmin Next.js.

## Desenvolvimento

```bash
npm ci
npm run dev
```

Verificações disponíveis: `npm run lint`, `npm run typecheck` e `npm run build`.

## Atribuição do dashboard

O dashboard inclui componentes e assets do **TailAdmin Next.js Free**, sob a
licença MIT preservada em [`LICENSE`](./LICENSE).

- Origem oficial: https://github.com/TailAdmin/free-nextjs-admin-dashboard
- Commit importado: `1ef305c5b1332c899c5ffdeb72b56235d42d6d00`

O TailAdmin Free é mantido pela TailAdmin. As telas de formulários e
autenticação demonstrativa, como o cadastro, não persistem dados. O acesso em
`/login` e a recuperação de senha usam a API do Pensu Exacto; as rotas do painel
validam a sessão antes de exibir o dashboard. A API deve estar configurada em
`API_URL` conforme `.env.example`.

The TinyMCE editor reads the optional `NEXT_PUBLIC_TINYMCE_API_KEY`. Configure a Tiny Cloud API key for production; if omitted, TinyMCE runs in its no-api-key mode and displays its standard key notice. The key is public by design and must not be a secret credential.
