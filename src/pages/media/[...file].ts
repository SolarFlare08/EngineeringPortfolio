import { files } from '../../data'
import fs from 'node:fs'
import { lookup } from 'mrmime'
export function getStaticPaths() {
  return [...files.keys()].map((file) => ({ params: { file } }))
}
export function GET({ params }) {
  return new Response(fs.readFileSync(files.get(params.file)), {
    headers: { 'Content-Type': lookup(params.file) || 'application/octet-stream' },
  })
}
