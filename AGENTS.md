## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Type checking

The project uses TypeScript 7 (native). `astro check` does not support it (and is being
deprecated), so run type checks with:

```
yarn typecheck
```

which runs `astro sync && tsc --noEmit --runExternalCode`. `.astro` files are handled by
`@astrojs/ts-content-mapper` (registered in `tsconfig.json` under `contentMappers`). In
`.astro` pages, declare a `type Props = ...` (like `src/pages/archives/[...slug].astro`)
so `Astro.props` is typed; `getStaticPaths` should be annotated with the `GetStaticPaths`
type from `astro`.

## Site version / auto-reload

`astro.config.mjs` computes a site version at every command start (git short sha;
timestamp suffix if the worktree is dirty) and writes it to `public/version.json`
(gitignored — never commit it). The version is injected into every page via
`vite.define(__SITE_VERSION__)` (declared in `src/env.d.ts`) and read by the inline
update-checker in `src/layouts/Root.astro`, which polls `/version.json` and
auto-reloads on mismatch. See README「站点更新自动刷新」; recommended server cache
headers live in `deploy/nginx/site-cache.conf.example`.

## Markdown build-time plugins

Sätteri hast plugins enhance Markdown rendering at build time (configured in
`astro.config.mjs` under `markdown.processor`); the author-facing syntax for all
of them is documented in `docs/custom-components.md`:

- `plugins/link-cards` — GitHub repo / Bilibili video links alone on their line
  become link cards.
- `plugins/markdown-alerts` — GitHub Alerts syntax (`> [!NOTE]` etc.) becomes
  styled callouts.

Things to know:

- Link-card data is cached in `.cache/link-cards.json` and card images in
  `public/link-cards/` (both gitignored).
- Rendered Markdown is cached by digest in `.astro/data-store.json` (dev) and
  `node_modules/.astro/data-store.json` (build). After changing anything that
  affects Markdown rendering (either plugin), delete both files or unchanged
  `.md` files will keep serving the old HTML.
- `yarn clean-cache` clears the link-card caches; `yarn clean-cache:all` also
  clears the Markdown data-stores (run via `node scripts/clean-cache.mjs`).
- `astro sync` (also run by `yarn typecheck`) renders every entry into the
  build data-store as well. If a card fetch fails there (GitHub API 403
  without `GITHUB_TOKEN`, Bilibili 412 from non-CN IPs), the degraded
  card-less HTML is cached by digest and later builds reuse it silently —
  the fetch-failure warnings then only appear in the sync step's log. Run
  `yarn clean-cache:all` before rebuilding to force a fresh render; CI does
  this in build.yml.
- `BILI_PROXY` (build env, e.g. `https://host/bili`) routes Bilibili
  requests through a whitelist nginx reverse proxy on a CN server — needed
  because Bilibili 412-blocks datacenter IPs. Upstreams: `api.bilibili.com`
  and any `*.hdslb.com` subdomain; see `deploy/nginx/*.conf`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
