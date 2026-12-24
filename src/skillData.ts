import { p, projects, records, certs, preview } from './data'
import examples from '../demo/skills.json'

export const levels = ['No experience', 'Novice', 'Developing', 'Proficient', 'Advanced']
export const level = (score?: number) => {
  if (score == null) return 'Unrated'
  if (!Number.isFinite(score) || score < 0 || score > 4)
    throw Error('Skill scores must be numbers from 0 to 4')
  return levels[score === 0 ? 0 : Math.max(1, Math.floor(score))]
}
const rated = Object.values(p.skills).some(
  (row: any) =>
    row.score != null ||
    Object.values(row.subskills || {}).some((child: any) => child.score != null),
)
export const placeholder = preview && !rated
export const showLevels = rated || placeholder
function evidence(key: string) {
  const project = projects.find((x) => x.slug === key)
  if (project) return { label: project.title, url: project.url, kind: 'project' }
  const cert = certs.find((x) => x.title === key || x.title.endsWith('(' + key + ')'))
  if (cert) return { label: key, url: '#certifications', kind: 'credential' }
  const role = records.find((x) => x.organization === key || x.id === key)
  return {
    label: role?.organization || key,
    url: role?.id ? '#' + role.id : undefined,
    kind: role ? 'experience' : 'other',
  }
}
export const groups = Object.keys(p.skills).map((name, i) => {
  const row = p.skills[name] || {}
  const demo: any = placeholder ? examples[name as keyof typeof examples] : null
  const id = 'group-' + i
  const children = Object.entries(row.subskills || {}).map(([title, entry]: [string, any], j) => {
    const refs: string[] = Array.isArray(entry) ? entry : entry.evidence || []
    return {
      id: id + '-' + j,
      name: title,
      score: entry.score ?? demo?.subskills[title]?.score,
      description: entry.description,
      refs: refs.map(evidence),
    }
  })
  const refs: string[] = [...(row.projects || []), ...(row.evidence || [])]
  return {
    name,
    id,
    score: row.score ?? demo?.score,
    description: row.description || row.tools,
    refs: refs.map(evidence),
    children,
  }
})
export const nodes = groups.flatMap((g, index) =>
  [g, ...g.children].map((x) => ({
    ...x,
    group: g.id,
    discipline: g.name,
    index,
    rating: level(x.score),
    branch: x.id === g.id,
  })),
)
export function options(kind: string) {
  return [
    ...new Set(nodes.flatMap((n) => n.refs.filter((r) => r.kind === kind).map((r) => r.label))),
  ]
}
