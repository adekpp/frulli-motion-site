// Canvas fallback shares the WebGL scene's motion and projection.
import { ingredients, position, phase, mix, range } from './choreography.js'

export async function makeFallback(canvas, files) {
  const ctx = canvas.getContext('2d')
  const pieces = ingredients().sort((a,b)=>a.depth-b.depth)
  const art = {}
  await Promise.all(Object.entries(files).map(async ([name,url])=>{
    const img = new Image()
    img.src=url
    await img.decode()
    art[name] = img
  }))
  const jar = document.createElement('canvas')
  jar.width=1040
  jar.height=856
  const glass = jar.getContext('2d')
  glass.drawImage(art.machine,0,0,1040,1560)
  glass.globalCompositeOperation = 'destination-out'
  function inside(g) {
    g.beginPath()
    g.moveTo(151,115)
    g.lineTo(369,115)
    g.lineTo(341,405)
    g.lineTo(179,405)
    g.closePath()
  }
  glass.scale(2,2)
  inside(glass)
  glass.globalAlpha = .79
  glass.fill()
  const tinted = (f,mode) => {
    ctx.save()
    ctx.translate(f.lipX,f.lipY)
    ctx.rotate(-f.angle)
    ctx.scale(f.sp,f.sp)
    ctx.translate(-134,-116)
    if (mode==='photo') ctx.drawImage(jar,0,0,520,428)
    else {
      inside(ctx)
      ctx.clip()
      ctx.translate(260,109)
      ctx.rotate(f.angle)
      const gradient=ctx.createLinearGradient(-115,0,115,0)
      const strength = f.blend
      gradient.addColorStop(0,'#ffdde4')
      gradient.addColorStop(.4,'rgb(255,'+mix(236,132,strength)+','+mix(204,166,strength)+')')
      gradient.addColorStop(1,'rgb(216,'+mix(198,88,strength)+','+mix(150,129,strength)+')')
      ctx.fillStyle = gradient
      const level = Math.max(236-158*strength,102*Math.sin(f.angle))
      ctx.globalAlpha=(mode==='front'?.13+.87*strength:1)*(1-f.pour**6)
      ctx.beginPath()
      ctx.moveTo(-350,level)
      for (let x=-350;x<=350;x+=5) ctx.lineTo(x,level+(.0027*(-x*x)+12*Math.sin(f.spin+x/22))*f.power)
      ctx.lineTo(350,400)
      ctx.lineTo(-350,400)
      ctx.fill()
    }
    ctx.restore()
  }
  function draw(f,pointer) {
    const {w,h,p,s,cx,baseY,top,drinkS,drinkBottom,drinkX} = f
    ctx.clearRect(0,0,w,h)
    if (p>.03 && p<.94) tinted(f,'back')
    for (const piece of pieces) {
      const v = position(piece,f,pointer)
      if (!v) continue
      ctx.save()
      ctx.translate(v.x,v.y)
      ctx.rotate(v.rotation)
      ctx.globalAlpha=v.opacity
      if (v.blur>1) ctx.filter='blur('+v.blur+'px)'
      ctx.drawImage(art[piece.name],-v.d/2,-v.d/2,v.d,v.d)
      ctx.restore()
    }
    if (p>.03 && p<.94) {
      tinted(f,'front')
      tinted(f,'photo')
      ctx.drawImage(art.machine,0,823,1000,677,cx-260*s,baseY+319*s,520*s,352*s)
      if (f.lid>0) {
        ctx.save()
        ctx.translate(cx,top-(1-f.lid)*(top+100*s))
        ctx.scale(s,s)
        const red = ctx.createLinearGradient(-120,0,120,0)
        red.addColorStop(0,'#921322')
        red.addColorStop(.25,'#ea4349')
        red.addColorStop(1,'#78091c')
        ctx.fillStyle=red
        ctx.beginPath()
        ctx.roundRect(-123,-23,246,33,13)
        ctx.fill()
        ctx.fillStyle='silver'
        ctx.fillRect(-120,4,240,5)
        ctx.fillRect(-37,-34,74,12)
        ctx.restore()
      }
    }
    if (p>.692) {
      ctx.save()
      ctx.translate(drinkX,drinkBottom)
      ctx.scale(drinkS,drinkS)
      const rim = -392
      ctx.fillStyle='rgba(255,255,255,.35)'
      ctx.strokeStyle='#fffb'
      ctx.lineWidth=3
      ctx.beginPath()
      ctx.moveTo(-115,rim)
      ctx.lineTo(-83,-12)
      ctx.quadraticCurveTo(0,12,83,-12)
      ctx.lineTo(115,rim)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(0,rim,115,24,0,0,Math.PI*2)
      ctx.stroke()
      ctx.beginPath()
      ctx.rect(-210,-12-369*f.fill-192*phase(p,.881,.913),420,650)
      ctx.clip()
      ctx.drawImage(art.smoothie,-210,-590,420,630)
      ctx.restore()
      if (p>.761 && p<.887) {
        const a = range(p,.863,.887)**2, b = range(p,.761,.786)**2
        ctx.strokeStyle='#ed829a'
        ctx.lineWidth=s*(23-16*a)
        ctx.lineCap='round'
        ctx.beginPath()
        for(let i=0;i<=24;i++) {
          const t = mix(a,b,i/24)
          ctx.lineTo(mix(f.lipX,drinkX,Math.sqrt(t)),mix(f.lipY,f.liquidY+10*s,t))
        }
        ctx.stroke()
      }
    }
  }
  return {
    resize(w,h) {
      const dpr = Math.min(devicePixelRatio,1.5)
      canvas.width = w*dpr
      canvas.height = h*dpr
      ctx.setTransform(dpr,0,0,dpr,0,0)
    },
    draw, dispose() {}
  }
}
