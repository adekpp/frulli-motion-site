// All positions here use CSS pixels and a top-left origin. Keeping the motion a
// function of scroll lets the same trajectories play backwards without a cache.
export const mix = (a, b, t) => a + (b - a) * t
export const clamp = v => Math.max(0, Math.min(1, v))
export const range = (p, a, b) => clamp((p - a) / (b - a))
export const ease = t => t * t * (3 - 2 * t)
export const phase = (p, a, b) => ease(range(p, a, b))
const { sin, cos, PI, min } = Math
const rad = PI / 180
const random = i => (Math.sin(i * 83.788 + 3.14) * 29815.71 % 1 + 1) % 1

// Each tuple is a separate piece of fruit. Coordinates in the two layouts
// describe its suspended pose before the fall. The last column is its depth.
const fruit = [
  // texture    wide x,y,width,angle      portrait x,y,width,angle   depth
  ['leaf',     .09, .253,.097, -72,       .108,.182,.17, -76,       -.3],
  ['ruby',     .126,.376,.168, -17,       .18, .252,.324,-16,       .26],
  ['coin',     .872,.347,.173,  14,       .83, .25, .317, 12,       .14],
  ['berry',    .606,.181,.077, -54,       .577,.64, .108, 61,      -.56],
  ['rasp',     .794,.721,.143,  43,       .80, .672,.282, 38,       .24],
  ['leaf',     .883,.66, .122,  21,       .927,.621,.188, 19,      -.24],
  ['berry',    .962,.559,.086,  21,       1.06,.511,.172, 14,      -.55],
  ['slice',    .005,.668,.158, -26,      -.055,.591,.242,-12,       .9],
  ['leaf',     .406,.182,.06,   78,       .493,.119,.102, 80,      -.19],
  ['leaf',     .354,.735,.07, -122,       .12, .796,.115,-122,      .01],
  ['banana',   .63, .885,.083, -31,       1.05,.835,.193,-23,      -.41],
  ['ruby',     .247,1.08,.203,  80,      -.09, .888,.222, 86,       1.1],
  ['leaf',    1.017,.143,.112, -98,       1.2, .134,.12, -95,       .95],
  ['leaf',     .683,.764,.043,  43,       .884,.815,.066, 42,      -.85],
]

// A loose handful of flakes, with a few pieces closer to the lens.
const loose = [
  [.05,.16, 25], [.291,.22,22], [.199,.139,15], [.208,.49,18],
  [.07,.508,32], [.038,.538,14], [.39,.814,20], [.529,.159,17],
  [.492,.213,10], [.675,.227,30], [.712,.15,18], [.928,.19,20],
  [.842,.523,28], [.875,.544,13], [.719,.696,24], [.904,.783,38],
  [.907,.839,18], [.69,.873,28], [.577,.695,15], [.421,.89,15],
  [.262,.708,12], [.029,.294,14], [.986,.749,28], [.924,.714,14],
]

export function ingredients() {
  const items = fruit.map(([name, x, y, d, angle, mx, my, md, ma, depth]) =>
    ({ name, x, y, d, angle, mx, my, md, ma, depth }))
  loose.forEach(([x, y, size], i) => {
    const mx = x < .33 || x > .68 ? x : random(i+1)
    const my = y < .46 ? .12 + y * .50 : .57 + (y - .46) * .58
    items.push({ name:'oat', x, y, d:size / 1100, angle:i * 68,
      mx, my, md:size / 690, ma:i * 61, depth:random(i+53)*1.6-.82 })
  })
  for (let i=0; i<29; i++) {
    const a = i * 2.4, r = Math.pow(i/29, .72)
    const dx = r*cos(a), dy = r*sin(a)
    const size = (.024 + random(i+10)*.029)*(1-r*.37)
    items.push({name:'oat', x:.165+dx*.078, y:.695+dy*.094, d:size, angle:i*59,
      mx:.224+dx*.161, my:.661+dy*.052, md:size*1.95, ma:i*83, depth:random(i+88)*1.2-.4})
  }
  // Additional fruit enters from above to fill the pitcher.
  for (let i=0; i<9; i++) {
    const x = .18+random(i)*.64
    items.push({ name:['coin','ruby','banana','rasp','berry'][i%5], x, y:-.26, d:.10,
      angle:i*113, mx:x, my:-.2, md:.18, ma:i*136, depth:-.1, extra:true })
  }
  items.forEach((v, i)=>{
    const isOat = v.name==='oat', leaf = v.name==='leaf'
    v.id=i
    v.delay = .042 + .18 * random(i+36) + (v.extra ? .04 : 0)
    if (i===1 || i===2 || i===4) v.delay = [0,.068,.11,0,.187][i]
    if (i>=38 && i<67) v.delay = .135 + random(i)*.063
    v.rx = random(i+542)*2-1
    v.ry = random(i+225)*2-1
    v.body = (isOat ? 18 : leaf ? 49 : v.name==='ruby' || v.name==='berry' || v.name==='rasp' ? 65 : 75) * (.83 + random(i+185)*.29)
    v.slotX = (i%2===0 ? -1 : 1) * (18 + random(i+518)*30)
    v.slotY = 262 - (v.delay-.04)*530 + v.ry*19
    if (isOat) v.slotX *= 1.4
    v.spin = (random(i+81) - .5) * (isOat ? 13 : 7)
    v.blur = Math.max(0,v.depth-.55)*13 + Math.max(0,-v.depth-.38)*4
    v.end = !v.extra && i<38 && i!==12 && i!==13 && i!==11 && i!==10
  })
  return items
}

export function layout(w, h, p, time, still) {
  const mobile = w <= h
  const unit = min(mobile ? w : w/1.6, h)
  const full = min(h * (mobile ? .518 : .653), w*(mobile ? 1.19 : .54))
  const lift = phase(p,.671,.752), tilt = phase(p,.702,.772)
  const pour = phase(p,.769,.881), away = phase(p,.875,.94)
  const reveal = phase(p,.87,.96)
  const blend = phase(p,.43,.594)
  const power = phase(p,.419,.483) * (1-phase(p,.60,.67))
  const spin = 43 * phase(p,.423,.671) + .62 * time
  const s = full / 630
  const shake = still ? 0 : power * unit * .0028
  const cx = w*.5 + shake*sin(p*1600 + time*51)
  const top = mix(h*1.14, h*(mobile?.299:.246), phase(p,.032,.257))
    + shake*cos(p*2550+time*68)
  const angle = tilt * .699 + pour*.968 + .43*away
  const sp = mix(s,min(.535*h/630,w/662),lift)
  const lipX = mix(cx-126*s, w*(mobile?.403:.465), lift) + away*w*.54
  const lipY = mix(top+7*s,h*(mobile?.405:.445),lift) - h*.38*away - sin(lift*PI)*h*.105
  const baseY = top + phase(p,.674,.77)*h*.795
  const drinkS = mix(min(h*.000943,w*.0022), min(h*(mobile?.00096:.00121),w*.0032),reveal)
  const drinkX = w * mix(mobile?.363:.433,.5,reveal)
  const drinkBottom = h * (1.60 - (mobile?.768:.706) * phase(p,.695,.774) - reveal*(mobile?.027:.037))
  const fill = phase(p,.78,.882)
  const liquidY = drinkBottom - drinkS * (39 + fill*342)
  const lid = phase(p,.332,.413) * (1-phase(p,.653,.707))
  return { w, h, p, time, mobile, unit, still, cx, top, s, sp, baseY, lipX, lipY, angle, tilt, away,
    lid, lift, blend, power, spin, pour, reveal, drinkS, drinkX, drinkBottom, fill, liquidY }
}

export function position(item, frame, pointer) {
  const { w,h,mobile,p,time,unit,s,cx,top,power,spin,still } = frame
  const { id:i, delay, depth } = item
  const end = p>.76
  if ((end && (!item.end || p<.855)) || (!end && (p>.619 || (item.extra && p<delay)))) return
  const returning = end ? phase(p,.855+.03*(i%4)/4,.977) : 0
  const fall = end ? 0 : range(p, delay, delay+.157)
  const toMouth = phase(fall,0,.649)
  const inside = phase(fall,.61,1)
  const loose = 1 - toMouth
  const size = min(w, h*(mobile?.604:1.75))
  let d = (mobile ? item.md : item.d) * size
  let x = w * (mobile ? item.mx : item.x)
  let y = h * (mobile ? item.my : item.y)
  const a = (mobile ? item.ma : item.angle)*rad
  const t = still ? 0 : time
  const drift = still ? 0 : (1 + depth*.52)
  const sway = t*(.66 + (i%5)*.064) + i*4.85
  x += unit * drift * (sin(sway)*.005+pointer.x*(depth+.34)*.017)
  y += unit * drift * (cos(sway*.84)*.009+pointer.y*(depth+.34)*.017)
  if (end) {
    // Let the garnish spring out from behind the glass on the last beat.
    const sign = x < w*.5 ? -1 : 1
    if (mobile) {
      x = w * (.5+sign*(.292+.202*random(i+56)))
      y = h * (.30+random(i+51)*.48) + sin(sway*.84)*drift*4
      d *= .51
    } else {
      x += sign*.032*w
      y = y < .48*h ? y*.61+.062*h : h-(h-y)*.77
      d *= .69
    }
    const arc = !mobile && y>h*.5 ? .155 : -.15
    return { x:mix(w*.5,x,returning),y:mix(h*.52,y,returning) + sin(PI*returning)*unit*arc,
      d:d*returning, rotation:a+(1-returning)*item.spin+.09*sin(sway)*drift, tilt:.14*cos(sway),
      depth, blur:item.blur, opacity:returning }
  }

  const pre = phase(p, .005, delay+.04)
  const arc = sin(PI*toMouth)
  const swirl = spin + i*2.39
  const pulp = phase(p,.473,.585+item.rx*.033)
  const rotate = phase(p,.423,.485)
  const slot = mix(item.slotX, cos(swirl)*(46+item.ry*14), rotate)
  const level = mix(item.slotY, 190+sin(swirl*.64)*52 + item.ry*18, rotate)
  const bounce = sin(range(p,delay+.157,delay+.193)*PI) * (1-rotate)
  const mouthX = cx + s*(slot+item.rx*(1-inside)*15)
  const mouthY = top + s*(mix(-44,level,inside)-bounce*13)
  x = mix(x + (x-w*.5)*pre*.05, mouthX, toMouth) + item.rx*arc*unit*.12
  y = mix(y - pre*unit*.061, mouthY, toMouth) - arc*unit*(item.extra?.02:.225)
  d = mix(d*(1+pre*.05),item.body*s,toMouth) * (1-pulp) * (1+rotate*.16*sin(swirl))
  if (d<.5) return
  return { x,y,d,depth:mix(depth, .10*sin(swirl),inside),
    rotation: a + drift*.065*sin(sway) + item.spin*ease(fall) + rotate*spin*.32,
    tilt: .105*sin(sway)*drift + .48*arc*item.ry + power*.53*sin(swirl),
    blur: item.blur*loose + power*.67, opacity:1-pulp*.45 }
}
