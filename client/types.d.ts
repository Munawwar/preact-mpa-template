interface PageContext {
  urlPathname: string
  publicURLPath: string
  counter?: number
}

interface Window {
  pageContext: PageContext
}
