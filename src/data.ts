import fs from 'node:fs'
import experience from '../content/experience.json'
import samples from '../demo/experience.json'
import announcements from '../content/updates.json'
import matter from 'gray-matter'
import { marked } from 'marked'
import profile from '../content/profile.json'
export const p: any = profile,
  preview = import.meta.env.DEV,
  base = import.meta.env.BASE_URL.replace(/\/?$/, '/')
export const files = new Map<string, string>()
function media(folder: string, file: string) {
  if (!file) return ''
  const key = folder + '/' + file
  if (
    file.includes('..') ||
    file.includes('\\') ||
    !fs.existsSync(key) ||
    !fs.statSync(key).isFile()
  )
    throw Error('Missing or invalid asset: ' + key)
  files.set(key, key)
  return base + 'media/' + key
}
export const photo = media('content', p.photo),
  resume = media('content', p.resume),
  portfolio = media('content', p.portfolio)
function read(type: string) {
  const rows: any[] = []
  for (const root of preview ? ['content', 'demo'] : ['content']) {
    const dir = root + '/' + type
    if (!fs.existsSync(dir)) continue
    for (const slug of fs.readdirSync(dir)) {
      const folder = dir + '/' + slug
      if (!fs.statSync(folder).isDirectory()) continue
      const file = folder + '/index.md'
      const { data: d, content } = matter(fs.readFileSync(file, 'utf8'))
      if (d.draft && !preview) continue
      if (!/^[a-z0-9-]+$/.test(slug) || rows.some((x) => x.slug === slug))
        throw Error('Invalid or duplicate slug: ' + folder)
      for (const k of type === 'projects'
        ? ['title', 'image', 'discipline', 'status', 'objective', 'role', 'outcome']
        : ['title', 'date'])
        if (!d[k]) throw Error(file + ' needs ' + k)
      const asset = (s: string) => media(folder, s)
      const md = (s = '') =>
        marked.parse(
          s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, f) => '![' + alt + '](' + asset(f) + ')'),
          { async: false },
        )
      const visual = (x: any) => ({
        ...x,
        image: asset(x.image),
        model: x.model === 'sample' && root === 'demo' ? 'sample' : asset(x.model),
      })
      const sections = (d.sections || [])
        .filter((x: any) => x.title && (x.text || x.image || x.tests?.length || x.links?.length))
        .map((x: any) => ({
          ...visual(x),
          html: md(x.text),
          links: x.links?.map(([label, url]: string[]) => [
            label,
            /^https?:/.test(url) ? url : asset(url),
          ]),
        }))
      rows.push({
        ...visual(d),
        slug,
        sections,
        html: md(content),
        url: base + type + '/' + slug + '/',
        label: d.draft ? 'Draft' : root === 'demo' ? 'Demo' : '',
      })
    }
  }
  return rows
}
export const projects = read('projects').sort((a, b) => rank(a) - rank(b)),
  notes = read('notebook').sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
function rank(x: any) {
  const i = p.featured.indexOf(x.slug)
  return i < 0 ? Infinity : i
}
export const featured = projects.filter((x) => isFinite(rank(x)))
export const contact = p.email || p.LinkedIn || p.GitHub || resume || portfolio

// Resolve assets here so both the page and the static media endpoint see them.
function role(x: any, folder: string) {
  if (!x.role || !x.organization || !x.dates)
    throw Error(folder + '/experience.json needs role, organization and dates')
  return { ...x, image: media(folder, x.image), demo: folder === 'demo' }
}
export const records = [
  ...(preview ? samples.map((x) => role(x, 'demo')) : []),
  ...experience.map((x) => role(x, 'content')),
].sort((a, b) => Number(b.current) - Number(a.current))

const credentials = p.certifications?.length
  ? p.certifications
  : preview
    ? [
        {
          title: 'Certified SOLIDWORKS Associate (CSWA)',
          issuer: 'Dassault Systèmes',
          sample: true,
        },
      ]
    : []
export const certs = credentials.map((x: any) => ({
  ...x,
  image: x.sample && preview ? media('demo', 'certificate.svg') : media('content', x.image),
  link: x.url || media('content', x.file),
}))
export const interests = p.interests.map((x: any) => (typeof x === 'string' ? { name: x } : x))
const manual = (announcements as any[])
  .filter((x) => preview || !x.draft)
  .map((x) => {
    if (!x.date || !x.title) throw Error('content/updates.json needs date and title')
    return {
      ...x,
      url: x.url?.startsWith('/') ? base + x.url.slice(1) : x.url,
      label: x.draft ? 'Draft' : '',
    }
  })
const dated = [...notes, ...projects.filter((x) => x.date)].map((x) => ({
  title: x.title,
  date: x.date,
  url: x.url,
  label: x.label,
}))
export const updates = [...manual, ...dated]
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  .slice(0, 3)
