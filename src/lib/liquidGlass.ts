import {
  Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer,
} from 'three'
import { createHeroBackdrop } from './heroBackdrop'

// Coordinates are CSS pixels, with their origin at the top left of the frame.
const fragmentShader = `
uniform sampler2D backdrop;
uniform vec2 size, center, axis;
uniform float radius, energy;
varying vec2 screenUV;
void main() {
  vec2 p = vec2(screenUV.x, 1. - screenUV.y) * size;
  vec2 offset = p - center;
  vec2 across = vec2(-axis.y, axis.x);
  float stretch = 1. + .22 * energy;
  vec2 q = vec2(dot(offset, axis) / stretch, dot(offset, across) * stretch) / radius;
  float r = length(q);
  float aa = max(fwidth(r), .001);
  if (r > 1. + aa) discard;
  float surface = sqrt(max(0., 1. - r*r));
  // Magnify the interior and compress a thin band of the image at the bevel.
  float bend = (.20 + .19 * energy) * surface + .055 * exp(-pow((r-.945)/.036, 2.));
  vec2 samplePx = center + offset * (1. - bend);
  vec2 uv = vec2(samplePx.x / size.x, 1. - samplePx.y / size.y);
  vec3 color = texture2D(backdrop, uv).rgb;
  vec2 normal = normalize(offset + vec2(.0001));
  float light = dot(normal, normalize(vec2(-.62,-.78)));
  float rim = exp(-max(0.,1.-r)*radius/1.65);
  float glint = pow(abs(light), 5.);
  float bevel = exp(-max(0.,1.-r)*radius/9.);
  color = mix(color, vec3(.84,.93,.95), rim*(.16+.73*glint) + bevel*.11*glint);
  color += vec3(.011,.018,.019) * (.42 + .58 * surface);
  gl_FragColor = vec4(color, 1.-smoothstep(1.-aa,1.+aa,r));
}`

export function createLiquidGlass(frame: HTMLElement, host: HTMLDivElement) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!context) return null
  const backdrop = createHeroBackdrop(frame)
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  renderer.setClearColor(0, 0)
  const uniforms = {
    backdrop: { value: backdrop.texture }, size: { value: new Vector2() },
    center: { value: new Vector2() }, axis: { value: new Vector2(1, 0) },
    radius: { value: 1 }, energy: { value: 0 },
  }
  const material = new ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms, fragmentShader,
    vertexShader: `varying vec2 screenUV;
      void main() { screenUV = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  })
  const geometry = new PlaneGeometry(2, 2)
  const scene = new Scene()
  scene.add(new Mesh(geometry, material))
  const camera = new OrthographicCamera()
  host.append(canvas)

  return {
    resize(width: number, height: number, desktop: boolean) {
      const ratio = Math.min(devicePixelRatio, 1.5)
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      backdrop.resize(width, height, ratio)
      uniforms.size.value.set(width, height)
      uniforms.radius.value = Math.min(width * (desktop ? .19 : .24), height * .43)
    },
    draw(x: number, y: number, angle: number, energy: number, repaint: boolean) {
      if (repaint) backdrop.paint()
      uniforms.center.value.set(x, y)
      uniforms.axis.value.set(Math.cos(angle), Math.sin(angle))
      uniforms.energy.value = energy
      renderer.render(scene, camera)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      backdrop.texture.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
