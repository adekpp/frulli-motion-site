import {
  Scene, OrthographicCamera, WebGLRenderer, Mesh, Group, TextureLoader,
  ShaderMaterial, PlaneGeometry, Vector2, Vector3, LatheGeometry, TubeGeometry,
  LineCurve3, DoubleSide,
} from 'three'
import { phase, range, mix, ingredients, position } from './choreography.js'
import * as fx from './materials.js'

// Model the front surfaces so the pieces have volume as they tumble.
// The UV map and silhouette are taken from the original food photography.
function relief(type) {
  const steps = type==='oat' ? 6 : 22
  const geometry = new PlaneGeometry(1,1,steps,steps)
  const verts = geometry.attributes.position
  for (let j=0; j<verts.count; j++) {
    const x = verts.getX(j), y = verts.getY(j)
    const radial = Math.max(0,1-4*(x*x+y*y))
    let z = .35*Math.sqrt(radial)
    if (type==='leaf') z = .48*(x+y)*(x-y)+.045*Math.abs(x-y)
    if (type==='oat') z = .05*Math.sin(6*x) + y*y*.3
    if (['slice','coin','banana'].includes(type)) z = .16*Math.min(1,radial*3.6)
    verts.setZ(j,z)
  }
  return geometry
}

function layer(geometry, fragmentShader, params, order, options={}) {
  const uniforms = Object.fromEntries(Object.entries(params).map(([name,value])=>[name,{value}]))
  const material = new ShaderMaterial({
    vertexShader:fx.vertex, fragmentShader, uniforms, transparent:true,
    depthWrite:false, depthTest:false, ...options,
  })
  const obj = new Mesh(geometry, material)
  obj.renderOrder = order
  obj.frustumCulled = false
  return obj
}

function lid() {
  const group = new Group()
  const lathe = (points, chrome) => {
    const profile = points.map(([r,y])=>new Vector2(r,y))
    const geometry = new LatheGeometry(profile,64)
    const part = layer(geometry,fx.enamel,{trim:+chrome},80,{depthTest:true,depthWrite:true})
    group.add(part)
  }
  lathe([[0,-8],[107,-8],[117,-6],[122,-3],[123,5],[122,11],[116,16],
         [100,22],[55,27],[0,28]],false)
  lathe([[122,-4],[124,-2],[124,4],[122,6]],true)
  lathe([[0,27],[38,27],[41,29],[41,35],[35,43],[0,44]],true)
  group.rotation.x=.112
  return group
}

// One continuous, tapered column. Moving the two ends of the interval
// independently makes the last drop reach the glass after the pitcher stops.
function pourGeometry() {
  const segments = 36, around = 12
  const tube = new TubeGeometry(new LineCurve3(new Vector3(0,0,0),new Vector3(0,-1,0)), segments,1,around,false)
  const mesh = layer(tube,fx.stream,{phase:0},47,{side:DoubleSide,forceSinglePass:true})
  const vertices = tube.attributes.position
  mesh.update = f => {
    const { p,lipX,lipY,drinkX,liquidY,sp } = f
    const start = range(p,.863,.887)**2, end = range(p,.761,.786)**2
    mesh.visible = end>start && start<1
    if (!mesh.visible) return
    for (let j=0; j<=segments; j++) {
      const t = mix(start,end,j/segments)
      const x = mix(lipX+sp*8, drinkX, Math.sqrt(t))
      const y = mix(lipY-5*sp,liquidY+3*sp,t)
      const r = sp*(11+7*Math.pow(1-t,6)+Math.sin(t*23-p*513)*1.3) *
        (1-phase(p,.845,.877)*.81) * (.36+.64*phase(p,.761,.778))
      for (let k=0;k<=around;k++) {
        const a = k/around*Math.PI*2
        vertices.setXYZ(j*(around+1)+k, x+r*Math.sin(a), -y, r*Math.cos(a))
      }
    }
    vertices.needsUpdate = true
    tube.computeVertexNormals()
    mesh.material.uniforms.phase.value = p*6
  }
  return mesh
}

function createMixer(scene, images) {
  const plane = new PlaneGeometry(520,780)
  const jar = layer(plane,fx.appliance,{photo:images.machine,turn:0,pitcher:true},70)
  const motor = layer(plane,fx.appliance,{photo:images.machine,turn:0,pitcher:false},71)
  const cap = lid()
  const fluid = {spin:0,power:0,fill:0,tilt:0,drain:0,front:0}
  const volume = new PlaneGeometry(250,310)
  const milk = layer(volume, fx.mixture,fluid,4)
  const vortex = layer(volume, fx.mixture,{...fluid,front:1},56)
  // The left pouring lip is the pivot of the entire vessel.
  const vessel = new Group()
  jar.position.set(126, -274, 0)
  for (const surface of [milk,vortex]) surface.position.set(126,-148,0)
  vessel.add(jar,milk,vortex)
  const stream = pourGeometry()
  const glass = layer(new PlaneGeometry(420,630), fx.tumbler,
    {photo:images.smoothie,amount:0,garnish:0,time:0},42)
  const shade = layer(new PlaneGeometry(1,1),fx.shadow,{intensity:0},1)
  scene.add(vessel,motor,cap,stream,glass,shade)

  return f => {
    const { p,s,h,sp,top,cx,lipX,lipY,baseY,drinkBottom,drinkX,drinkS } = f
    motor.visible = p>.03 && baseY+318*s<h
    vessel.visible = p>.03 && p<.94
    cap.visible = f.lid>.005
    if (motor.visible) {
      motor.position.set(cx,-baseY-281*s,0)
      motor.scale.setScalar(s)
      motor.material.uniforms.turn.value = (phase(p,.403,.449)-phase(p,.631,.659))*2.2
    }
    if (vessel.visible) {
      vessel.position.set(lipX,-lipY,0)
      vessel.scale.setScalar(sp)
      vessel.rotation.z = f.angle
      for (const mesh of [milk,vortex]) {
        const u = mesh.material.uniforms
        u.spin.value = f.spin
        u.fill.value = f.blend
        u.power.value = f.power
        u.tilt.value = f.angle
        u.drain.value = f.pour
      }
      vortex.visible = p<.62
    }
    if (cap.visible) {
      const bounce = Math.sin(Math.PI*range(p,.413,.427))*8*s
      cap.scale.setScalar(s)
      cap.position.set(cx+(1-f.lid)*h*.038, -top+(1-f.lid)*(top+74*s)+bounce,0)
      cap.rotation.z = (1-f.lid)*-.41
    }
    stream.update(f)
    glass.visible = p>.693
    if (glass.visible) {
      glass.scale.setScalar(drinkS)
      glass.position.set(drinkX,-drinkBottom+275*drinkS,0)
      const u = glass.material.uniforms
      u.amount.value = f.fill
      u.garnish.value = phase(p,.884,.922)
      u.time.value = f.time
    }
    const poured = p>.715
    const floor = poured ? drinkBottom : baseY+614*s
    const width = poured ? drinkS*341 : s*475
    shade.visible = p>.1 && floor<h
    shade.position.set(poured ? drinkX : cx, -floor+1, 0)
    shade.scale.set(width,width*.155,1)
    shade.material.uniforms.intensity.value = .29
  }
}

export async function makeStage(canvas, files, context) {
  const renderer = new WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'high-performance'})
  const scene = new Scene()
  const camera = new OrthographicCamera(0,1,0,-1,1,4000)
  camera.position.z = 2000
  const loader = new TextureLoader()
  const images = {}
  await Promise.all(Object.entries(files).map(async ([name,url])=>{
    const texture = await loader.loadAsync(url)
    images[name] = texture
  }))
  const surfaces = {}
  const shadowPlane = new PlaneGeometry(1,1)
  const pieces = ingredients().map(info => {
    const geometry = surfaces[info.name] ??= relief(info.name)
    const mesh = layer(geometry,fx.produce,{ photo:images[info.name],focus:0,opacity:1 },15)
    scene.add(mesh)
    let shadow
    if (info.id < 11) {
      shadow = layer(shadowPlane,fx.shadow,{intensity:.12},2)
      scene.add(shadow)
    }
    return { mesh,info,shadow }
  })
  const drawMachine = createMixer(scene,images)
  return {
    resize(w,h) {
      renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(4_000_000/(w*h))))
      renderer.setSize(w,h,false)
      camera.right = w
      camera.bottom = -h
      camera.updateProjectionMatrix()
    },
    draw(frame,pointer) {
      drawMachine(frame)
      for (const {mesh,info,shadow} of pieces) {
        const v = position(info,frame,pointer)
        mesh.visible = Boolean(v)
        if (shadow) {
          shadow.visible = Boolean(v) && (frame.p<.235 || frame.p>.87)
          if (shadow.visible) {
            shadow.position.set(v.x+v.d*.08,-v.y-v.d*.22,0)
            shadow.scale.set(v.d*1.77,v.d*1.49,1)
            shadow.material.uniforms.intensity.value = .15 * (1-phase(frame.p,.045,.235)+frame.reveal)
          }
        }
        if (!v) continue
        mesh.position.set(v.x,-v.y,v.depth*100)
        mesh.scale.setScalar(v.d)
        mesh.rotation.set(v.tilt, v.tilt*.72, -v.rotation,'ZXY')
        mesh.renderOrder = 20 + v.depth*13
        const u = mesh.material.uniforms
        u.opacity.value = v.opacity
        u.focus.value = Math.log2(Math.max(1,v.blur*renderer.getPixelRatio()))
      }
      renderer.render(scene,camera)
    },
    dispose() {
      Object.values(images).forEach(texture=>texture.dispose())
      scene.traverse(obj => {
        obj.geometry?.dispose()
        obj.material?.dispose()
      })
      renderer.dispose()
    },
  }
}
