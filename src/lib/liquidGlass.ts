import {
  Color, IcosahedronGeometry, Mesh, OrthographicCamera, Scene, ShaderMaterial,
  Vector3, WebGLRenderer,
} from 'three'

// Stretch and bend a closed surface. Sample its tangents so shared points keep
// smooth normals across the original icosahedron's triangle boundaries.
function surface(n: Vector3, out: Vector3) {
  const { x, y, z } = n
  const radius = 1 + .19 * Math.sin(3.1 * x + 2.7 * y - z)
    + .13 * Math.cos(3.7 * y + 2.4 * z) - .10 * Math.cos(4.1 * x - 2.3 * z)
  return out.set(
    x * radius * 1.24 + .24 * y * y - .15 * z,
    y * radius * .86 + .32 * Math.sin(2.5 * x) + .10 * z * x,
    z * radius * .76 + .18 * x * y,
  )
}

function makeGeometry() {
  const geometry = new IcosahedronGeometry(1, 24)
  const positions = geometry.getAttribute('position')
  const normals = geometry.getAttribute('normal')
  const n = new Vector3(), p = new Vector3(), u = new Vector3(), v = new Vector3()
  const sample = new Vector3()
  for (let i = 0; i < positions.count; i++) {
    n.fromBufferAttribute(positions, i).normalize()
    surface(n, p)
    u.set(0, 1, 0)
    if (Math.abs(n.y) > .9) u.set(1, 0, 0)
    u.cross(n).normalize()
    v.crossVectors(n, u)
    surface(sample.copy(n).addScaledVector(u, .001).normalize(), u).sub(p)
    surface(sample.copy(n).addScaledVector(v, .001).normalize(), v).sub(p)
    u.cross(v).normalize()
    positions.setXYZ(i, p.x, p.y, p.z)
    normals.setXYZ(i, u.x, u.y, u.z)
  }
  geometry.computeBoundingSphere()
  return geometry
}

const vertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;
void main() {
  vec4 p = modelViewMatrix * vec4(position, 1.);
  vPosition = p.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * p;
}`

// Analytic studio lighting keeps the reflection and refracted strips continuous
// as the object turns, without downloading an environment map.
const fragmentShader = `
varying vec3 vNormal;
varying vec3 vPosition;
uniform vec3 backdrop;
vec3 studio(vec3 dir) {
  float strip = smoothstep(.60, .85, dot(dir, normalize(vec3(-.8,.9,.24))));
  float edge = exp(-abs(dir.x + .46 * dir.y - .22) * 17.);
  float floorLight = smoothstep(.32,.75,-dir.y);
  return vec3(.022,.032,.04) + strip * vec3(.96,1.,1.)
    + edge * vec3(.76,.86,.87) + floorLight * vec3(.32,.39,.43);
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 eye = normalize(-vPosition);
  float facing = clamp(dot(n,eye),0.,1.);
  float fresnel = .045 + .955 * pow(1. - facing, 3.);
  vec3 through = refract(-eye, n, 1. / 1.48);
  vec3 reflected = studio(reflect(-eye, n));
  vec3 glass = mix(backdrop, studio(normalize(through + .46*n)), .54);
  glass += .18 * studio(reflect(through, normalize(n + vec3(.3,-.5,.1))));
  vec3 color = mix(glass, reflected, .26 + .74*fresnel) + .36*pow(1.-facing,5.);
  gl_FragColor = vec4(color, .78 + .22*fresnel);
  #include <colorspace_fragment>
}`

export function createLiquidGlass(host: HTMLDivElement) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) return null
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const geometry = makeGeometry()
  const material = new ShaderMaterial({
    transparent: true, vertexShader, fragmentShader,
    uniforms: { backdrop: { value: new Color('#151515') } },
  })
  const mesh = new Mesh(geometry, material)
  const scene = new Scene()
  scene.add(mesh)
  const camera = new OrthographicCamera(-2, 2, 2, -2, .1, 20)
  camera.position.z = 6
  host.append(canvas)

  return {
    resize() {
      const width = host.clientWidth, height = host.clientHeight
      if (!width || !height) return
      const half = 1.56
      camera.left = -half * width / height
      camera.right = -camera.left
      camera.top = half
      camera.bottom = -half
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.setSize(width, height, false)
    },
    draw(turn: number, scale: number, x: number, y: number) {
      mesh.position.set(.24 * x, -.18 * y, 0)
      mesh.rotation.set(.22 + y * .25, turn + x * .36, -.31 + x * .11)
      mesh.scale.setScalar(scale)
      renderer.render(scene, camera)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
