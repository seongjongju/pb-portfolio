import {
  BufferAttribute,
  BufferGeometry,
  Camera,
  CanvasTexture,
  DataTexture,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  Points,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three'
import { paintSurface } from './pageBackdrop'

const field = `
uniform float progress;
uniform sampler2D grain;
uniform vec2 viewport;
float noise(vec2 p) {return texture2D(grain, p/256.).r-.5;}
float erosion(vec2 uv) {
  vec2 p=(uv-.5)*viewport/min(viewport.x,viewport.y);
  float radius=length(p)/length(viewport/min(viewport.x,viewport.y)*.5);
  float n=noise(p*5.)*.11+noise(p*13.)*.075+noise(p*36.)*.05+
          noise(p*92.)*.034+noise(p*320.)*.032;
  return clamp(radius+n,.002,.98);
}`

const fragment =
  field +
  `
uniform sampler2D surface;
uniform float backgroundOnly;
varying vec2 coord;
void main(){
  float edge=erosion(coord)-progress;
  if(edge<-.002)discard;
  gl_FragColor=vec4(mix(texture2D(surface,coord).rgb,vec3(0.),backgroundOnly),smoothstep(-.002,.002,edge));
}`

const particleVertex =
  field +
  `
uniform float density;
attribute vec3 seed;
varying vec2 origin;
varying vec4 drift;
void main(){
  origin=position.xy;
  float age=(progress-erosion(origin))/(.085+.12*seed.x);
  if(age<0.||age>=1.){gl_Position=vec4(2.,2.,0.,1.);gl_PointSize=1.;return;}
  float dust=step(.28,seed.y);
  float span=mix(5.+seed.y*38.,1.+seed.z*2.4,dust);
  vec2 radialVector=(origin-.5)*viewport;
  vec2 radial=radialVector/max(length(radialVector),.0001);
  float distance=age*(.55+.45*age)*(.13+.54*seed.x);
  float curl=sin(age*5.+origin.x*16.+seed.z*2.)*age;
  vec2 tangent=vec2(-radial.y,radial.x);
  vec2 shift=(radial*distance+tangent*curl*(.025+.04*seed.z))*min(viewport.x,viewport.y)/viewport;
  float angle=seed.z*6.28+(seed.y-.5)*age*9.;
  drift=vec4(angle,span,(1.-age*age)*(.5+.5*seed.z),dust);
  gl_Position=vec4((origin+shift)*2.-1.,0.,1.);
  gl_PointSize=max(1.,density*span*(1.-.92*age));
}`

const particleFragment = `
uniform sampler2D surface;
uniform vec2 viewport;
varying vec2 origin;
varying vec4 drift;
void main(){
  vec2 point=gl_PointCoord-.5;
  float c=cos(drift.x),s=sin(drift.x);
  vec2 p=mat2(c,-s,s,c)*point;
  float shape=mix(max(abs(p.x+.24*p.y),abs(p.y*1.55+.8*p.x*p.x)),length(p),drift.w);
  float alpha=(1.-smoothstep(.31,.48,shape))*drift.z;
  gl_FragColor=vec4(texture2D(surface,origin+p*drift.y/viewport).rgb,alpha);
}`

export function createWind(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  const bitmap = document.createElement('canvas')
  const ctx = bitmap.getContext('2d')
  if (!gl || !ctx) return
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true })
  const camera = new Camera()
  const scene = new Scene()
  let state = 1327
  const random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
  const grain = new DataTexture(
    Uint8Array.from({ length: 256 * 256 }, () => random() * 256),
    256,
    256,
    RedFormat,
  )
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.minFilter = grain.magFilter = LinearFilter
  grain.needsUpdate = true
  const surface = new CanvasTexture(bitmap)
  surface.generateMipmaps = false
  surface.minFilter = LinearFilter
  const uniforms = {
    grain: { value: grain },
    surface: { value: surface },
    backgroundOnly: { value: 0 },
    progress: { value: 0 },
    viewport: { value: new Vector2() },
    density: { value: 1 },
  }
  const shared = { uniforms, transparent: true, depthWrite: false, depthTest: false }
  const plane = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      ...shared,
      vertexShader: 'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position,1.);}',
      fragmentShader: fragment,
    }),
  )
  const count = 56000
  const geometry = new BufferGeometry()
  for (const attr of ['position', 'seed']) {
    geometry.setAttribute(attr, new BufferAttribute(Float32Array.from({ length: count * 3 }, random), 3))
  }
  const particles = new Points(
    geometry,
    new ShaderMaterial({ ...shared, vertexShader: particleVertex, fragmentShader: particleFragment }),
  )
  particles.renderOrder = 1
  particles.frustumCulled = plane.frustumCulled = false
  scene.add(plane, particles)
  let source: HTMLElement | undefined
  return {
    invalidate() {
      source = undefined
    },
    draw(element: HTMLElement, progress: number, small: boolean) {
      const width = canvas.clientWidth,
        height = canvas.clientHeight
      if (!width || !height || gl.isContextLost()) return false
      const ratio = Math.min(devicePixelRatio, small ? 1 : 1.5, 4096 / Math.max(width, height))
      if (
        source !== element ||
        width !== uniforms.viewport.value.x ||
        height !== uniforms.viewport.value.y ||
        ratio !== uniforms.density.value
      ) {
        source = element
        if (bitmap.width !== Math.round(width * ratio) || bitmap.height !== Math.round(height * ratio))
          surface.dispose()
        renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false)
        bitmap.width = canvas.width
        bitmap.height = canvas.height
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
        paintSurface(ctx, element, new DOMRect(0, 0, width, height))
        surface.needsUpdate = true
        uniforms.viewport.value.set(width, height)
        uniforms.density.value = ratio
        geometry.setDrawRange(0, small ? count / 2 : count)
      }
      uniforms.progress.value = progress
      uniforms.backgroundOnly.value = element.id === 'about' ? 1 : 0
      renderer.render(scene, camera)
      return true
    },
    dispose() {
      plane.geometry.dispose()
      plane.material.dispose()
      geometry.dispose()
      particles.material.dispose()
      surface.dispose()
      grain.dispose()
      renderer.dispose()
    },
  }
}
