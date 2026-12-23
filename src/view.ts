import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
export async function mount(el: HTMLElement) {
  const context = document
    .createElement('canvas')
    .getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true })
  if (!context) return
  const renderer = new T.WebGLRenderer({
    canvas: context.canvas as HTMLCanvasElement,
    context,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.01, 100)
  const obj =
    import.meta.env.DEV && el.dataset.model === 'sample'
      ? (await import('../demo/sample')).sample()
      : (await new GLTFLoader().loadAsync(el.dataset.model!)).scene
  const box = new T.Box3().setFromObject(obj),
    center = box.getCenter(new T.Vector3())
  obj.position.sub(center)
  const group = new T.Group()
  group.add(obj)
  group.scale.setScalar(7 / Math.max(...box.getSize(new T.Vector3()).toArray()))
  scene.add(group)
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 1.45
  camera.position.set(8, 5, 11)
  camera.lookAt(0, 0, 0)
  const canvas = renderer.domElement
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.minDistance = 6
  controls.maxDistance = 30
  canvas.style.touchAction = 'pan-y'
  const draw = () => renderer.render(scene, camera)
  controls.addEventListener('change', draw)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  new ResizeObserver(() => {
    const w = el.clientWidth,
      h = el.clientHeight
    if (!w) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.zoom = Math.min(1.48, camera.aspect * 1.12)
    camera.updateProjectionMatrix()
    draw()
  }).observe(el)
  el.prepend(canvas)
  canvas.addEventListener('webglcontextlost', () => {
    canvas.remove()
    el.classList.remove('ready')
  })
  el.classList.add('ready')
  el.querySelectorAll('button').forEach(
    (btn, i) =>
      (btn.onclick = () => {
        if (i === 2) camera.position.set(8, 5, 11)
        else if (i === 3) controls.rotateLeft(0.45)
        else
          camera.position.setLength(
            T.MathUtils.clamp(camera.position.length() * (i ? 1.2 : 0.83), 6, 30),
          )
        controls.update()
        draw()
      }),
  )
}
