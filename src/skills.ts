import type { nodes } from './skillData'

export function setupSkills(root: HTMLElement) {
  const one = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!
  const all = <T extends Element = HTMLElement>(s: string) =>
    Array.from(root.querySelectorAll<T>(s))
  const data: typeof nodes = JSON.parse(one('#skill-data').textContent!)
  const picks = all<HTMLElement | SVGGElement>('[data-pick]')
  const panels = all('[data-info]')
  const search = one<HTMLInputElement>('input')
  const filters = all<HTMLButtonElement>('[data-filter]')
  const views = all('[data-view]')
  const results = one('.results')
  const selection = one('.selection')
  const key = one('.key')
  const graph = one('.map')
  const dialog = one<HTMLDialogElement>('#skill-dialog')
  const jump = one('.jump-skill')
  const opener = one('.preview-skills')
  opener.onclick = () => {
    dialog.showModal()
    dialog.scrollTop = 0
  }
  one('.close-graph').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom
    )
      dialog.close()
  }
  for (const link of all<HTMLAnchorElement>('a[href="#certifications"]')) {
    if (dialog.contains(link))
      link.onclick = (e) => {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) dialog.close()
      }
  }
  jump.onclick = () => {
    selection.scrollIntoView({ block: 'nearest' })
    one('.clear-selection').focus({ preventScroll: true })
  }
  for (const button of all('[data-expand]')) {
    button.onclick = () => {
      for (const tree of all<HTMLDetailsElement>('[data-tree]'))
        tree.open = button.dataset.expand === 'true'
    }
  }
  let pinned = '',
    active = ''
  let matches = new Set(data.map((n) => n.id))
  let exact = matches
  const byId = new Map(data.map((n) => [n.id, n]))
  function display(id = '') {
    active = id
    const selected = byId.get(id)
    key.hidden = !!selected
    jump.hidden = !pinned
    jump.textContent = selected ? selected.name + ' ↓' : ''
    selection.hidden = !selected
    for (const panel of panels) panel.hidden = panel.dataset.info !== id
    for (const el of picks) {
      const node = byId.get(el.dataset.pick!)!
      const match = matches.has(node.id)
      const chosen = node.id === id
      const family = !selected || chosen || selected.id === node.group || selected.group === node.id
      el.classList.toggle('active', chosen)
      if (el.hasAttribute('aria-pressed'))
        el.setAttribute('aria-pressed', String(node.id === pinned))
      if (el instanceof SVGGElement) {
        el.classList.toggle('dim', !match || !family)
        el.setAttribute('tabindex', match ? '0' : '-1')
        el.setAttribute('aria-disabled', String(!match))
      } else if (el.closest('.bar-list')) el.hidden = !exact.has(node.id)
      else if (!el.closest('.selection')) el.hidden = !match
    }
  }
  function clear() {
    pinned = ''
    display()
  }
  const pan = setupPan(graph)
  graph.onpointerleave = (e) => {
    if (!pinned && e.pointerType === 'mouse' && active) clear()
  }
  graph.onclick = (e) => {
    if (!pan.dragged() && e.target instanceof SVGSVGElement) clear()
  }
  for (const el of picks) {
    const id = el.dataset.pick!
    function choose() {
      if (!matches.has(id)) return
      if (pinned === id) {
        clear()
        return
      }
      pinned = id
      display(id)
    }
    el.addEventListener('click', () => {
      if (!graph.contains(el) || !pan.dragged()) choose()
    })
    if (el instanceof SVGGElement) {
      el.onpointermove = (e) => {
        if (!pinned && e.pointerType === 'mouse' && !e.buttons && matches.has(id) && active !== id)
          display(id)
      }
      el.onfocus = () => {
        if (!pinned && matches.has(id)) display(id)
      }
      el.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          choose()
        }
      }
    }
  }
  one('.clear-selection').onclick = clear
  dialog.oncancel = (e) => {
    if (pinned) {
      e.preventDefault()
      clear()
    }
  }
  dialog.onclose = () => {
    clear()
    pan.fit()
    views[0].click()
    one('.clear-filters').click()
    for (const row of all('.filter-row>div')) row.scrollLeft = 0
  }
  views.forEach(
    (button, i) =>
      (button.onclick = () => {
        views.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
        all('.skill-view').forEach((view, j) => (view.hidden = i !== j))
        if (!pinned) clear()
      }),
  )
  function filter() {
    const query = search.value.trim().toLowerCase()
    const selected = new Map<string, Set<string>>()
    for (const button of filters) {
      if (button.getAttribute('aria-pressed') !== 'true') continue
      const key = button.dataset.filter!
      if (!selected.has(key)) selected.set(key, new Set())
      selected.get(key)!.add(button.value)
    }
    const filtering = !!query || selected.size > 0
    const direct = data.filter((n) => {
      const haystack = [n.name, n.discipline, ...n.refs.map((r) => r.label)].join(' ').toLowerCase()
      if (!haystack.includes(query)) return false
      for (const [key, values] of selected) {
        if (key === 'Discipline') {
          if (!values.has(n.discipline)) return false
        } else if (key === 'Level') {
          if (!values.has(n.rating)) return false
        } else if (!n.refs.some((r) => r.kind === key.toLowerCase() && values.has(r.label)))
          return false
      }
      return true
    })
    exact = new Set(direct.map((n) => n.id))
    matches = new Set(direct.flatMap((n) => [n.id, n.group]))
    for (const tree of all<HTMLDetailsElement>('[data-tree]')) {
      tree.hidden = !matches.has(tree.dataset.tree!)
      if (filtering) tree.open = true
    }
    for (const twig of all('[data-child]')) twig.hidden = !exact.has(twig.dataset.child!)
    for (const row of all('.sub'))
      row.hidden = !matches.has(row.querySelector<HTMLElement>('[data-pick]')!.dataset.pick!)
    results.hidden = !filtering
    one('.results span').textContent =
      direct.length === 0
        ? 'No matching skills'
        : direct.length + ' match' + (direct.length === 1 ? '' : 'es')
    one('.workspace').hidden = !direct.length
    // Keep the sole search result open while the pointer crosses the graph.
    pinned = direct.length === 1 ? direct[0].id : ''
    display(pinned)
    one('.key p').textContent = filtering
      ? one('.results span').textContent
      : data.filter((n) => n.branch).length +
        ' disciplines · ' +
        data.filter((n) => !n.branch).length +
        ' skills'
  }
  search.oninput = filter
  filters.forEach(
    (f) =>
      (f.onclick = () => {
        f.setAttribute('aria-pressed', String(f.getAttribute('aria-pressed') !== 'true'))
        filter()
      }),
  )
  one('.clear-filters').onclick = () => {
    search.value = ''
    filters.forEach((f) => f.setAttribute('aria-pressed', 'false'))
    filter()
  }
  const sort = one<HTMLSelectElement>('.bars select')
  const list = one('.bar-list')
  function order() {
    const sorted = all('.bar-list button').sort((a, b) => {
      const x = byId.get(a.dataset.pick!)!,
        y = byId.get(b.dataset.pick!)!
      const az = x.name.localeCompare(y.name)
      if (sort.value === 'az') return az
      if (sort.value === 'group')
        return x.index - y.index || Number(y.branch) - Number(x.branch) || az
      if (x.score == null || y.score == null)
        return Number(x.score == null) - Number(y.score == null) || az
      return (x.score - y.score) * (sort.value === 'low' ? 1 : -1) || az
    })
    list.append(...sorted)
  }
  sort.onchange = order
  order()
}

function setupPan(map: HTMLElement) {
  const svg = map.querySelector('svg')!
  const layer = svg.querySelector('g')!
  const narrow = window.matchMedia('(max-width:800px)')
  const fullBox = svg.getAttribute('viewBox')!
  // On a phone, fit the dots first. Zooming reveals the outer labels.
  const resize = () => svg.setAttribute('viewBox', narrow.matches ? '-422 -380 844 760' : fullBox)
  narrow.addEventListener('change', resize)
  resize()
  const hint = map.querySelector('small')!
  const [minus, fit, plus] = Array.from(map.querySelectorAll<HTMLButtonElement>('.zoom button'))
  let x = 0,
    y = 0,
    k = 1,
    moved = false
  const pointers = new Map<number, { x: number; y: number }>()
  const point = (e: PointerEvent | WheelEvent) => {
    const local = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    return { x: local.x, y: local.y }
  }
  function draw() {
    const limit = (k - 1) * 555 + (narrow.matches && k > 1 ? 150 : 0)
    x = Math.min(limit, Math.max(-limit, x))
    y = Math.min(limit, Math.max(-limit, y))
    layer.setAttribute('transform', `translate(${x},${y}) scale(${k})`)
    svg.classList.toggle('zoomed', k > 1)
    hint.textContent =
      k > 1
        ? 'Drag to pan'
        : narrow.matches
          ? 'Tap to pin · pinch to zoom'
          : 'Click to pin · Ctrl + scroll to zoom'
    minus.disabled = k === 1
    plus.disabled = k === 4
  }
  function zoom(factor: number, center = { x: 0, y: 0 }) {
    const prev = k
    k = Math.max(1, Math.min(4, k * factor))
    x = center.x - ((center.x - x) * k) / prev
    y = center.y - ((center.y - y) * k) / prev
    draw()
  }
  minus.onclick = () => zoom(1 / 1.35)
  plus.onclick = () => zoom(1.35)
  fit.onclick = () => {
    k = 1
    draw()
  }
  svg.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      zoom(Math.exp(-e.deltaY * 0.003), point(e))
    },
    { passive: false },
  )
  svg.onpointerdown = (e) => {
    if (!pointers.size) moved = false
    pointers.set(e.pointerId, point(e))
  }
  function gesture() {
    const [a, b] = Array.from(pointers.values())
    return b
      ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }
      : { ...a, d: 0 }
  }
  svg.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return
    const before = gesture()
    const p = point(e),
      last = pointers.get(e.pointerId)!
    if (!moved && Math.hypot(p.x - last.x, p.y - last.y) < 6) return
    moved = true
    svg.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, p)
    const after = gesture()
    x += after.x - before.x
    y += after.y - before.y
    if (before.d) zoom(after.d / before.d, after)
    else draw()
  }
  svg.onpointercancel =
    svg.onpointerup =
    svg.onlostpointercapture =
      (e) => {
        pointers.delete(e.pointerId)
      }
  svg.onpointerleave = (e) => {
    if (!svg.hasPointerCapture(e.pointerId)) pointers.delete(e.pointerId)
  }
  draw()
  return { dragged: () => moved, fit: () => fit.click() }
}
