import livereload from 'livereload'
import { publicDirectory, root, importMapFile, livereloadServerPort } from './paths.js'

const lrserver = livereload.createServer({
  port: livereloadServerPort,
  delay: 50,
  usePolling: true, // reload doesn't work reliably on linux/ubuntu (ext4 filesystem even) without this
  exclusions: [/node_modules/],
})
lrserver.watch([publicDirectory, `${root}/server`, importMapFile])
