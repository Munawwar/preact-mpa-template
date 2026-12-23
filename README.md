# preact-mpa-template

Example repo to start a multi-page app/website (MPA) with Preact and Fastify ([esbuild version on main](https://github.com/Munawwar/preact-mpa-template/tree/main), [vite version here](https://github.com/Munawwar/preact-mpa-template/tree/vite)). If you don't need server side rendering (SSR) check [preact-spa-template](https://github.com/Munawwar/preact-spa-template).

- <span aria-hidden>🐇</span> No build¹
- <span aria-hidden>🤵‍♂️</span> Fastify server (optional HTTP/2)
- <span aria-hidden>🔄</span> Live reload on dev
- <span aria-hidden>⚡</span> Preloads pages on mouse hover / touch start (using [instant.page](https://instant.page/)²)
- <span aria-hidden>🌐</span> Static files deployable to S3 behind a CDN

NOTE: Requires Node.js 22.18+ (active/maintenance LTS) for native TypeScript type stripping (`server/*.ts`), `module.register()` ([hot-hook](https://github.com/Julien-R44/hot-hook)), and `node --watch` during development.

¹ Well, `npm install` is like a little build step, and [Nudeps](https://github.com/nudeps/nudeps) is used for client dependencies. There is a tiny folder hash build step for busting app files cache as well.

² The hosted version of instant.page doesn't have the prerender option, so it was minified from `client/vendor/instant.page-5.2.0.source.js`.

## Dev setup

```sh
npm run ci:all

# Dev
npm run dev

# Prod
npm run hash
npm run start
```

### Optional: enable HTTP/2 locally

If `certs/localhost.key` and `certs/localhost.crt` exist, the server automatically starts with HTTPS + HTTP/2 (otherwise it uses plain HTTP):

```sh
mkdir certs
cd certs
openssl req -x509 -out localhost.crt -keyout localhost.key \
  -newkey rsa:2048 -nodes -sha256 \
  -subj '/CN=localhost' -extensions EXT -config <( \
   printf "[dn]\nCN=localhost\n[req]\ndistinguished_name = dn\n[EXT]\nsubjectAltName=DNS:localhost\nkeyUsage=digitalSignature\nextendedKeyUsage=serverAuth")
```

VSCode note: Install the [htm-tools](https://github.com/Munawwar/htm-tools) VS Code extension (`htm-vscode.vsix`) for syntax highlighting (both `htm` tagged templates and `/* html */` string templates), autocompletion, hover types, and live HTML/TypeScript diagnostics.

## Type checking and linting

Client `htm` templates and JSDoc types (`client/tsconfig.json`) are checked with [htm-tools](https://github.com/Munawwar/htm-tools), and server code (`server/tsconfig.json`) is checked with `tsc`:

```sh
npm run check      # oxlint + htm-tools check (client HTML lint & types) + tsc (server) + oxfmt --check
npm run lint       # oxlint + htm-tools lint (client HTML/htm rules, zero TS overhead)
npm run typecheck  # htm-tools types (client) + tsc (server)
```

## Structure

Example server uses a config file for mapping URL pattern to server handling function. Config file is at `server/routes/routes.ts`. This gives full flexibility on how routes and URLs are handled.

Entry files to a page should be placed in `client/public/pages/{name}/{name}.page.js` and use `initializePage` from `client/public/page-common.js` to both server-render and hydrate `#root` in the browser.

Server and client have their own `package.json` so that dependencies are cleanly separated. Lint rules prevent `client/public/` from importing code from `server/` (or `node:` built-ins) and vice-versa. `preact-render-to-string` lives in `client/package.json` so Node SSR shares the same `preact` instance, and is only dynamically imported on the server inside `client/public/page-common.js` so browsers never fetch it.

On the client directory, Nudeps lifecycle hooks automatically copy browser packages to `client/client_modules/` (versioned directories for granular immutable caching) and regenerate `client/importmap.json` (inlined into SSR HTML).

You will have to do at least a couple of things to production-ize this template:

1. Use an SSL certificate on prod (have a look at [letsencrypt](https://www.npmjs.com/package/acme-client)).
2. You may not want to have a single preact context for the entire website. Each page having a separate context might be better.
3. Optionally add a CDN configured to cache everything under `/public/` and `/client_modules/` URL paths. OR upload files from `client/public/` to a file storage origin (like AWS S3 bucket) at `/public/<hash>` (computed via `npm run hash`, which outputs the hash to stdout and `server/hash.txt`) and upload `client/client_modules/` to `/client_modules` (versioned package folders like `preact@10.29.8/` can be cached immutably). Also remove fastify compression and enable dynamic compression on the CDN.

## "No build" pros and cons

Pros

- _Don't have to mess with a build tool_: Simpler local development setup and CI steps.
- _Type-checked `htm` templates without a build step_: JSDoc types and `htm` templates are checked via [htm-tools](https://github.com/Munawwar/htm-tools).

Cons

- **All-or-nothing cache busting for app files**: Dependencies have granular cache busting via Nudeps, but every change to your own files in `client/public/` still creates a new hash for `/public/<hash>`. It's not too much of a problem especially with CDN maxage / s-maxage headers (CDNs will cache the files for a point of presence and serve files to all users in the area without making a hit to origin server. You can reduce even more load with Cloudflare tiered caching or AWS origin shield).
- **Unused subpath cleanup**: Because Nudeps maps all exports of each package in `client/package.json` upfront (no file watcher), `client/nudeps.js` excludes unused `preact/*` / `htm/*` subpaths and SSR-only `preact-render-to-string` from the browser import map.
- **Waterfalls**: More chances of waterfall requests when importing JS/CSS, especially if you have lots of nested imports. HTTP/2 and `<link rel="modulepreload">` can only mitigate the effects of this a bit.

If you want a build step (esbuild) check the [main branch](https://github.com/Munawwar/preact-mpa-template/tree/main) (or [vite branch](https://github.com/Munawwar/preact-mpa-template/tree/vite)).

## Credits

Thanks to [vite-plugin-ssr](https://vite-plugin-ssr.com/) for some inspiration and example snippets, but I didn't use Vite here.
