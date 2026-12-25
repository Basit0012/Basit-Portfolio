import { BoxGeometry, Group, Mesh, PerspectiveCamera, PMREMGenerator, Scene, type Material, type Texture, type WebGLCubeRenderTarget, type WebGLRenderer } from 'three'

/** The part of three.js that draws each step. It isn't public, so its absence must be fine too. */
type Inside = { _cubeMapGenerator?: { render?: (target: WebGLCubeRenderTarget, level: number, material: Material) => void } }

/**
 * Turns a room of lamps into the reflections a 3D model shows.
 * Its programs take the browser about 0.4 s to build, and three.js would hold the page still for that.
 * So a first run only finds out which programs it needs, the browser builds them on the side, and then it runs for real.
 */
export async function reflections(gl: WebGLRenderer, room: Scene, blur: number): Promise<Texture> {
  const maker = new PMREMGenerator(gl)
  const steps = (maker as unknown as Inside)._cubeMapGenerator
  const render = steps?.render
  const view = new PerspectiveCamera()
  if (steps && render) {
    const needed = new Set<Material>()
    steps.render = (_, __, material) => void needed.add(material)
    // Rendering to a picture needs other programs than rendering to the page
    const nowhere = maker.fromScene(new Scene(), blur)
    steps.render = render
    const box = new BoxGeometry()
    const all = new Group()
    all.add(...[...needed].map((material) => new Mesh(box, material)))
    const before = gl.getRenderTarget()
    gl.setRenderTarget(nowhere)
    const built = Promise.all([gl.compileAsync(all, view), gl.compileAsync(room, view)])
    gl.setRenderTarget(before)
    await built
    nowhere.dispose()
    box.dispose()
  }
  const { texture } = maker.fromScene(room, blur)
  maker.dispose()
  return texture
}
