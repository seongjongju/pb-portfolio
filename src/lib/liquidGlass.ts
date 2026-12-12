import {
  Box3,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { createHeroBackdrop } from './heroBackdrop'

// Bake the existing radial surface and its gradient once. The same vertices
// now also give us an exact reference width for the small lens.
function createLensGeometry() {
  const geometry = new SphereGeometry(1, 96, 64)
  const { normal, position } = geometry.attributes
  const n = new Vector3(),
    gradient = new Vector3()
  for (let i = 0; i < position.count; i++) {
    n.fromBufferAttribute(normal, i)
    const { x, y, z } = n
    const radius = 1 + 0.18 * (x * x - y * y) * y + 0.16 * x * z
    position.setXYZ(i, x * radius, y * radius, z * radius)
    gradient.set(0.36 * x * y + 0.16 * z, 0.18 * (x * x - 3 * y * y), 0.16 * x)
    n.multiplyScalar(radius + n.dot(gradient)).sub(gradient)
    normal.setXYZ(i, n.x, n.y, n.z)
  }
  return geometry
}

const vertexShader = `
varying vec2 screenUV;
varying vec3 viewNormal;
void main() {
  viewNormal = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  screenUV = gl_Position.xy / gl_Position.w * .5 + .5;
}`

const fragmentShader = `
uniform sampler2D backdrop;
uniform vec2 lensUV, textureOrigin, textureScale;
varying vec2 screenUV;
varying vec3 viewNormal;
void main() {
  vec3 n = normalize(viewNormal);
  float facing = clamp(n.z, 0., 1.);
  vec2 refracted = refract(vec3(0., 0., -1.), n, 1. / 1.45).xy;
  vec2 sampleUV = screenUV + refracted * lensUV * (.28 + .74*facing);
  vec4 sampleColor = texture2D(backdrop, (sampleUV - textureOrigin) * textureScale);
  if (sampleColor.a < .5) discard;
  vec3 color = sampleColor.rgb;
  float rim = pow(1. - facing, 3.);
  vec3 reflected = reflect(vec3(0., 0., -1.), n);
  float highlight = pow(max(0., dot(reflected, normalize(vec3(-.5, .8, .35)))), 14.);
  color = mix(color, vec3(.84,.93,.95), .025 + .68*rim + .20*highlight);
  gl_FragColor = vec4(color, 1.);
}`

interface LensPose {
  x: number
  y: number
  radius: number
  bodyBlend: number
  turn: number
  velocityX: number
  velocityY: number
}

export function createLiquidGlass(
  main: HTMLElement,
  frame: HTMLElement,
  host: HTMLDivElement,
  invalidate: () => void,
) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) return null
  const backdrop = createHeroBackdrop(main, frame, invalidate)
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  renderer.setClearColor(0, 0)
  const uniforms = {
    backdrop: { value: backdrop.texture },
    lensUV: { value: new Vector2() },
    textureOrigin: { value: new Vector2() },
    textureScale: { value: new Vector2() },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
  })
  const geometry = createLensGeometry()
  const scene = new Scene()
  const lens = new Mesh(geometry, material)
  const bodyTurn = 1.2
  lens.rotation.set(-0.16, bodyTurn, 0.16 - 0.24 * bodyTurn)
  lens.scale.set(1.1, 0.93, 0.82)
  const bodyWidth = new Box3().setFromObject(lens, true).getSize(new Vector3()).x
  scene.add(lens)
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
  camera.position.z = 3
  let width = 1,
    height = 1,
    density = 1
  let tile = new DOMRect()
  host.append(canvas)

  return {
    resize(viewWidth: number, viewHeight: number) {
      width = Math.max(1, viewWidth)
      height = Math.max(1, viewHeight)
      density = Math.min(devicePixelRatio, 1.5)
      renderer.setPixelRatio(density)
      renderer.setSize(width, height, false)
      tile = new DOMRect()
      camera.right = width / height
      camera.left = -camera.right
      camera.updateProjectionMatrix()
    },
    draw({ x, y, radius, bodyBlend, turn, velocityX, velocityY }: LensPose, repaint: boolean) {
      const cssRadius = radius * (1 + (2 / bodyWidth - 1) * bodyBlend)
      // Cache a padded sample around a small lens. Pointer movement within it
      // only changes the mesh, while scrolling invalidates the underlying DOM.
      const tileWidth = cssRadius <= 80 ? Math.min(width, 320) : width
      const tileHeight = cssRadius <= 80 ? Math.min(height, 320) : height
      const pad = cssRadius * 1.55
      if (
        tile.width !== tileWidth ||
        tile.height !== tileHeight ||
        Math.max(0, x - pad) < tile.left ||
        Math.min(width, x + pad) > tile.right ||
        Math.max(0, y - pad) < tile.top ||
        Math.min(height, y + pad) > tile.bottom
      ) {
        const left = Math.round(Math.max(0, Math.min(width - tileWidth, x - tileWidth / 2)))
        const top = Math.round(Math.max(0, Math.min(height - tileHeight, y - tileHeight / 2)))
        tile = new DOMRect(left, top, tileWidth, tileHeight)
        repaint = true
      }
      if (repaint) backdrop.paint(tile, density)
      uniforms.textureOrigin.value.set(tile.left / width, 1 - tile.bottom / height)
      uniforms.textureScale.value.set(width / tile.width, height / tile.height)
      const worldRadius = (2 * cssRadius) / height
      const angle = turn + (bodyTurn - turn) * bodyBlend
      lens.position.set(((x / width) * 2 - 1) * camera.right, 1 - (y / height) * 2, 0)
      lens.rotation.set(-0.16 + velocityY * 0.24, angle + velocityX * 0.32, 0.16 - 0.24 * angle)
      lens.scale.set(worldRadius * 1.1, worldRadius * 0.93, worldRadius * 0.82)
      uniforms.lensUV.value.set(worldRadius / (2 * camera.right), worldRadius / 2)
      renderer.render(scene, camera)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      backdrop.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
