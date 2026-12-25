// Monitor retro en 3D. El efecto (capas, medidas y cámara) está adaptado de
// henryjeff/portfolio-website (MIT), ver public/monitor/LICENSE.txt.
// La pantalla no es un iframe: es un elemento de la página colocado con CSS3D
// detrás de un canvas WebGL que tiene un "agujero" en ese lugar.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { CSS3DObject, CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js'

const ASSETS = '/monitor/'
const SCREEN = { w: 1280, h: 1024 }
const POSITION = new THREE.Vector3(0, 950, 255)
const TILT = THREE.MathUtils.degToRad(-3)
const LAYERS = { innerShadow: 20, video1: 40, video2: 60, smudge: 96 } // distancia delante de la pantalla
const DIM = 0.7
const EYE = 1300 // altura de la cámara en la vista de escritorio
const LOOK_AT = 220 // altura a la que mira
// suma luz sin tocar la transparencia del canvas: si no, las capas apagan la pantalla
const LIGHT = {
  blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
}

// ── Cámara ──
const ENTER = { duration: 2000, ease: (t) => 1 - (1 - t) ** 5 }
const LEAVE = { duration: 1000, ease: (t) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2) }

export async function createMonitor(container, screen) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const textureLoader = new THREE.TextureLoader()
  const texture = async (file, extra = {}) =>
    Object.assign(await textureLoader.loadAsync(ASSETS + file), { colorSpace: THREE.SRGBColorSpace, ...extra })
  const [gltf, baked, smudge, shadow] = await Promise.all([
    new GLTFLoader().loadAsync(`${ASSETS}computer_setup.glb`),
    texture('baked_computer.jpg', { flipY: false }),
    texture('smudges.jpg'),
    texture('shadow-compressed.png'),
  ])

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.domElement.className = 'monitor-gl'
  const cssRenderer = new CSS3DRenderer()
  cssRenderer.domElement.className = 'monitor-css'
  cssRenderer.domElement.style.overflow = 'clip' // al enfocar un icono no debe desplazarse

  const scene = new THREE.Scene()
  const cssScene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 10, 900000)

  // ── La computadora (luz ya horneada en la textura) ──
  const bakedMaterial = new THREE.MeshBasicMaterial({ map: baked })
  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      child.scale.setScalar(900)
      child.material = bakedMaterial
    }
  })
  scene.add(gltf.scene)

  // ── La pantalla y sus capas ──
  const place = (object, forward = 0) => {
    object.position.set(POSITION.x, POSITION.y, POSITION.z + forward)
    object.rotation.x = TILT
    return object
  }
  const plane = (material) => new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), material)

  // agujero: escribe transparencia en el canvas para que se vea el elemento de atrás
  scene.add(place(plane(new THREE.MeshBasicMaterial({
    color: 0x000000, opacity: 0, transparent: true, blending: THREE.NoBlending, side: THREE.DoubleSide,
  }))))

  const layer = (map, forward, opacity, blend = LIGHT) => {
    const material = new THREE.MeshBasicMaterial({ map, opacity, ...blend, transparent: true, side: THREE.DoubleSide })
    scene.add(place(plane(material), forward))
  }
  layer(shadow, LAYERS.innerShadow, 1, { blending: THREE.NormalBlending })
  layer(smudge, LAYERS.smudge, 0.12)

  const videos = calm ? [] : [['static-a.mp4', LAYERS.video1, 0.5], ['static-b.mp4', LAYERS.video2, 0.1]].map(
    ([file, forward, opacity]) => {
      const video = Object.assign(document.createElement('video'), {
        src: ASSETS + file, muted: true, loop: true, playsInline: true,
      })
      layer(Object.assign(new THREE.VideoTexture(video), { colorSpace: THREE.SRGBColorSpace }), forward, opacity)
      return video
    },
  )

  // paredes del hueco entre la pantalla y las capas
  const wall = new THREE.MeshBasicMaterial({ color: 0x48493f, side: THREE.DoubleSide })
  const depth = LAYERS.smudge
  for (const [w, h, x, y, rx, ry] of [
    [depth, SCREEN.h, -SCREEN.w / 2, 0, 0, Math.PI / 2],
    [depth, SCREEN.h, SCREEN.w / 2, 0, 0, Math.PI / 2],
    [SCREEN.w, depth, 0, SCREEN.h / 2, Math.PI / 2, 0],
    [SCREEN.w, depth, 0, -SCREEN.h / 2, Math.PI / 2, 0],
  ]) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wall)
    mesh.position.set(POSITION.x + x, POSITION.y + y, POSITION.z + depth / 2)
    mesh.rotation.set(rx, ry, 0)
    scene.add(mesh)
  }

  // oscurece la pantalla al verla de lado o de lejos
  const dimmer = new THREE.MeshBasicMaterial({
    color: 0x000000, transparent: true, side: THREE.DoubleSide, opacity: 0, depthWrite: false,
  })
  scene.add(place(plane(dimmer), depth - 5))

  cssScene.add(place(new CSS3DObject(screen)))
  container.append(cssRenderer.domElement, renderer.domElement)

  // ── Cámara: "escritorio" con paralaje, o acercada al pasar por la pantalla ──
  let width = 0
  let height = 0
  const mouse = { x: 0, y: 0 } // relativo al centro
  const desk = { position: new THREE.Vector3(), focus: new THREE.Vector3() }
  const monitor = { position: new THREE.Vector3(0, 950, 2000), focus: new THREE.Vector3(0, 950, 0) }
  const position = new THREE.Vector3()
  const focus = new THREE.Vector3()
  const from = { position: new THREE.Vector3(), focus: new THREE.Vector3() }
  let target = desk
  let started = -Infinity
  let timing = LEAVE

  function go(next, nextTiming) {
    if (target === next) return
    from.position.copy(position)
    from.focus.copy(focus)
    target = next
    timing = nextTiming
    started = performance.now()
  }

  function frameCamera() {
    const aspect = height / width
    monitor.position.z = 2000 + aspect * 1200 - 600
    // paralaje suave: aquí no hay habitación alrededor, con más se sale del encuadre
    desk.focus.x += (mouse.x * 0.25 - desk.focus.x) * 0.05
    desk.focus.y += (LOOK_AT - mouse.y * 0.25 - desk.focus.y) * 0.05
    desk.position.x += (mouse.x * 0.6 - desk.position.x) * 0.025
    desk.position.y += (EYE - mouse.y * 0.6 - desk.position.y) * 0.025
    desk.position.z = 5900 + aspect * 3000 - 1800 // un poco atrás: deja sitio abajo

    const t = Math.min(1, (performance.now() - started) / timing.duration)
    position.lerpVectors(from.position, target.position, timing.ease(t))
    focus.lerpVectors(from.focus, target.focus, timing.ease(t))
    camera.position.copy(position)
    camera.lookAt(focus)
  }

  const view = new THREE.Vector3()
  function render() {
    frameCamera()
    const facing = view.copy(camera.position).sub(POSITION).normalize().z
    const distance = camera.position.distanceTo(POSITION)
    dimmer.opacity = THREE.MathUtils.clamp((1 - 10000 / distance) * DIM + (1 - facing) * DIM, 0, 1)
    renderer.render(scene, camera)
    cssRenderer.render(cssScene, camera)
  }

  // ── Eventos ──
  const listeners = new AbortController()
  const on = (element, type, handler) => element.addEventListener(type, handler, { signal: listeners.signal })
  on(screen, 'pointerenter', () => go(monitor, ENTER))
  on(screen, 'pointerleave', () => go(desk, LEAVE))
  on(screen, 'focusin', () => go(monitor, ENTER))
  // al cerrar una ventana el foco se pierde un instante: con el puntero encima no hay que alejarse
  on(screen, 'focusout', (event) => screen.matches(':hover') || screen.contains(event.relatedTarget) || go(desk, LEAVE))
  if (!calm) {
    on(container, 'pointermove', (event) => {
      const box = container.getBoundingClientRect()
      mouse.x = event.clientX - box.left - box.width / 2
      mouse.y = event.clientY - box.top - box.height / 2
    })
  }

  const resize = new ResizeObserver(() => {
    width = container.clientWidth
    height = container.clientHeight
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
    cssRenderer.setSize(width, height)
  })
  resize.observe(container)

  width = container.clientWidth || 1
  height = container.clientHeight || 1
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
  cssRenderer.setSize(width, height)
  desk.position.set(0, EYE, 5900 + (height / width) * 3000 - 1800)
  desk.focus.set(0, LOOK_AT, 0)
  position.copy(desk.position)
  focus.copy(desk.focus)

  // fuera de la vista no se dibuja ni se reproducen los videos
  const visibility = new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry.isIntersecting ? render : null)
    for (const video of videos) entry.isIntersecting ? video.play().catch(() => {}) : video.pause()
  })
  visibility.observe(container)

  return {
    dispose() {
      listeners.abort()
      resize.disconnect()
      visibility.disconnect()
      renderer.setAnimationLoop(null)
      for (const video of videos) video.pause()
      renderer.dispose()
      renderer.domElement.remove()
      cssRenderer.domElement.remove()
    },
  }
}
