import { stringify } from 'html-safe-json'
import getPage from '../../getPage.ts'
import { publicURLPath } from '../../paths.ts'
import type { AppReply, AppRequest } from '../../types.ts'

export default async (req: AppRequest, reply: AppReply) => {
  const {
    js,
    preloadJs,
    css,
    exports: { pageToHtml },
    liveReloadScript,
    importMaps,
  } = await getPage('home', req.hostname)

  const { pathname } = new URL(req.url, 'http://localhost')
  const pageContext = { counter: 10, urlPathname: pathname, publicURLPath }
  const pageHtml = await pageToHtml(pageContext)
  const html = /* html */ `
    <!DOCTYPE html>
    <html>
      <head>
        ${importMaps}
        <link rel="stylesheet" href="${css}">
        ${preloadJs.map((url) => /* html */ `<link rel="modulepreload" href="${url}">`).join('\n')}
        <script>window.pageContext=${stringify(pageContext)};</script>
        <script type="module" src="${js}"></script>
        <script src="${publicURLPath}/instant.page-5.2.0.js" type="module" fetchpriority="low"></script>
        ${liveReloadScript ? /* html */ `<script src="${liveReloadScript}"></script>` : ''}
      </head>
      <body id="root" data-instant-intensity="150" data-instant-specrules="prerender">
        ${pageHtml}
      </body>
    </html>
  `

  return reply.status(200).header('Content-Type', 'text/html').send(html)
}
