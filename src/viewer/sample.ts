import * as T from 'three'
export function sample() {
  const group = new T.Group()
  const steel = new T.MeshStandardMaterial({ color: 0xbac2cc, metalness: 1, roughness: 0.27 })
  const black = new T.MeshStandardMaterial({ color: 0x252a34, metalness: 0.75, roughness: 0.32 })
  const blue = new T.MeshStandardMaterial({ color: 0x244f73, metalness: 0.35, roughness: 0.29 })
  function add(g, m, x = 0, y = 0, z = 0) {
    const obj = new T.Mesh(g, m)
    obj.position.set(x, y, z)
    group.add(obj)
    return obj
  }
  function ring(x, w, r, h, m = steel, b = 0.025) {
    const profile = [
      [h, b],
      [h + b, 0],
      [r - b, 0],
      [r, b],
      [r, w - b],
      [r - b, w],
      [h + b, w],
      [h, w - b],
      [h, b],
    ]
    add(
      new T.LatheGeometry(
        profile.map(([u, v]) => new T.Vector2(u, v)),
        128,
      ),
      m,
      x,
    ).rotation.z = -Math.PI / 2
  }
  ring(-3.5, 7, 0.59, 0.28, steel, 0.055)
  ring(-2.12, 3.9, 0.78, 0.57)
  ring(-1.95, 0.53, 1.98, 0.76, steel, 0.065)
  ring(-1.46, 0.25, 1.14, 0.75)
  ring(-1.22, 0.12, 1, 0.76, black)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      y = 1.55 * Math.sin(a),
      z = 1.55 * Math.cos(a)
    add(new T.CylinderGeometry(0.246, 0.246, 0.075, 48), black, -1.391, y, z).rotation.z =
      Math.PI / 2
    add(new T.CylinderGeometry(0.215, 0.215, 0.185, 6), steel, -1.27, y, z).rotation.z = Math.PI / 2
    add(new T.CylinderGeometry(0.107, 0.107, 0.01, 6), black, -1.175, y, z).rotation.z = Math.PI / 2
  }
  ring(-0.62, 1.04, 1.59, 1.32, steel, 0.05)
  ring(-0.62, 1.04, 1.04, 0.77)
  ring(-0.58, 0.96, 1.34, 1.02, black)
  ring(0.374, 0.047, 1.32, 1.055, blue, 0.009)
  ring(0.41, 0.02, 1.24, 1.21, blue, 0.005)
  ring(0.7, 0.61, 1.03, 0.77, black, 0.05)
  ring(0.79, 0.43, 1.04, 0.99, blue)
  ring(1.32, 0.18, 0.9, 0.76)
  for (let i = 0; i < 5; i++) ring(3 + i * 0.075, 0.039, 0.594, 0.56, black, 0.006)
  return group
}
