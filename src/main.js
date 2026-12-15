import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp, layout } from './choreography.js'
import { recipe } from './recipe.js'
import { sounds } from './sound.js'

gsap.registerPlugin(ScrollTrigger)
recipe()

const canvas = document.querySelector('.scene')
const stage = document.querySelector('.stage')
const story = document.querySelector('.story')
const steps = [...document.querySelectorAll('nav button')]
const cue = document.querySelector('.cue')
const count = document.querySelector('.counter span')
const updateSound = sounds(document.querySelector('.sound'))
const setMeter = gsap.quickSetter('.counter i','scaleX')
const pointer = {x:0, y:0}
const progress = {p:0}
const points = [0,.528,.993]
const art = import.meta.glob('./art/*.webp',{eager:true,query:'?url',import:'default'})
const files = {}
for (const [file,url] of Object.entries(art)) {
  const name = file.split('/').pop().split('.')[0]
  if (!['breakfast','flakes'].includes(name)) files[name]=url
}

let renderer, w, h, active = true, reduced = false, go, step = -1, action = -1
let stamp, lastPaint = -1
const classes = ['.drop','.mix','.serve']
const next = [.31,.54,.817,.996,1]
const messages = ['Przewiń, żeby zmiksować','Zmiksuj','Przelej do szklanki','Podaj smoothie','Zobacz przepis']
const length = ()=>story.offsetHeight-stage.clientHeight
const moveX = gsap.quickTo(pointer,'x',{duration:1.04,ease:'power2.out'})
const moveY = gsap.quickTo(pointer,'y',{duration:1.04,ease:'power2.out'})

function navigate(to, focus) {
  go?.kill()
  const state = {value:window.scrollY}
  const duration = reduced ? 0 : Math.min(2.15,.42+Math.abs(to-state.value)/h*.305)
  go = gsap.to(state, {
    value:to, duration, ease:'power1.inOut',
    onUpdate:()=>window.scrollTo(0,state.value),
    onComplete:()=>{
      if (focus) document.querySelector(focus)?.focus({preventScroll:true})
    }
  })
}
function visitRecipe() { navigate(document.querySelector('#przepis').offsetTop,'#przepis') }
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (link.hash==='#przepis') visitRecipe()
    else navigate(0,'.masthead .logo')
  })
}
steps.forEach((button,i)=>button.addEventListener('click',()=>navigate(length()*points[i])))
cue.addEventListener('click',()=>action===4 ? visitRecipe() : navigate(length()*next[action]))
for (const name of ['wheel','touchstart','keydown','pointerdown']) {
  window.addEventListener(name,()=>go?.kill(),{passive:true})
}
stage.addEventListener('pointermove',e=>{
  if (reduced || e.pointerType!=='mouse') return
  moveX((e.clientX/w)*2-1)
  moveY((e.clientY/h)*2-1)
})
stage.addEventListener('pointerleave',()=>{ moveX(0); moveY(0) })

function size() {
  w = stage.clientWidth
  h = stage.clientHeight
  renderer?.resize(w,h)
  lastPaint = -1
}
size()
new ResizeObserver(size).observe(stage)
new IntersectionObserver(([entry])=>{
  active = entry.isIntersecting
  lastPaint = -1
  if (!active) updateSound({p:1,power:0,spin:0})
}).observe(stage)

// Keep the stage sticky in CSS so browser navigation, touch and keyboard use
// the native scroll position. GSAP controls both the camera time and copy.
const media = gsap.matchMedia()
media.add({reduced:'(prefers-reduced-motion: reduce)',motion:'(prefers-reduced-motion: no-preference)'}, context=>{
  reduced = context.conditions.reduced
  step = action = lastPaint = -1
  stamp = null
  gsap.set('.intro',{autoAlpha:1})
  gsap.set(classes,{autoAlpha:0})
  const storyTime = gsap.timeline({
    defaults:{ease:'none'},
    scrollTrigger:{
      trigger:story,start:'top top',end:()=>'+='+length(),
      scrub:reduced ? true : .39, invalidateOnRefresh:true,
    }
  })
  storyTime.to(progress,{p:1,duration:1},0)
  if (!reduced) {
    storyTime.to('.annotations, .stars',{autoAlpha:0,duration:.056},.005)
      .to('.display',{yPercent:-107,scale:.82,autoAlpha:0,duration:.104,ease:'power1.in'},.01)
      .to('.light',{opacity:1,duration:.21},.036)
      .to('.light',{opacity:0,duration:.31},.364)
      .to('.cue',{autoAlpha:0,duration:.032},.051)
      .to('.cue',{autoAlpha:1,duration:.024},.244)
      .to('.cue',{autoAlpha:0,duration:.02},.664)
      .to('.cue',{autoAlpha:1,duration:.03},.765)
      .fromTo(stage,{'--veil':0},{'--veil':1,duration:.06},.05)
      .to(stage,{'--veil':0,duration:.025},.406)
      .to(stage,{'--veil':1,duration:.027},.643)
      .to(stage,{'--veil':0,duration:.028},.915)
    const show = (name,enter,exit)=>{
      const el = document.querySelector(name)
      storyTime.fromTo(el,{autoAlpha:0,yPercent:5},{autoAlpha:1,yPercent:0,duration:.057,ease:'power2.out'},enter)
      if (exit) storyTime.to(el,{autoAlpha:0,yPercent:-5,duration:.048,ease:'power1.in'},exit)
    }
    show('.drop',.175,.354)
    show('.mix',.409,.635)
    show('.serve',.905)
    storyTime.to('.burst',{opacity:1,scale:1.1,duration:.05},.425)
      .to('.burst',{opacity:0,scale:.8,duration:.04},.625)
      .to('.burst',{opacity:1,scale:1,duration:.044},.927)
    gsap.from('.display span',{yPercent:8,scale:.96,stagger:.07,duration:.76,ease:'power3.out'})
    gsap.from('.swash,.accent',{scale:.01,transformOrigin:'left center',delay:.33,duration:.54,ease:'back.out(1.45)'})
    gsap.to('.scroll-arrow .icon',{y:3,repeat:-1,yoyo:true,ease:'sine.inOut',duration:.89})
  }
})

function controls(p) {
  const chapter = p<.176 ? 0 : p<.779 ? 1 : 2
  const upcoming = p<.17 ? 0 : p<.425 ? 1 : p<.721 ? 2 : p<.916 ? 3 : 4
  if (step!==chapter) {
    step = chapter
    steps.forEach((el,i)=>i===step ? el.setAttribute('aria-current','step') : el.removeAttribute('aria-current'))
    count.textContent='0'+(step+1)
  }
  if (action!==upcoming) {
    action = upcoming
    cue.firstElementChild.textContent = messages[action]
    stage.dataset.action = action
    if (reduced) {
      gsap.set('.intro',{autoAlpha:action===0 ? 1 : 0})
      classes.forEach((c,i)=>gsap.set(c,{autoAlpha:(action===i+1 || (action===4 && i===2)) ? 1 : 0}))
    }
  }
  setMeter(1/3+clamp(p/.97)*2/3)
}

function paint(time) {
  const p = progress.p
  if (p!==stamp) {
    controls(p)
    stamp = p
  }
  if (!active || !renderer || document.hidden) return
  const playhead = reduced ? [0,.395,.551,1,1][action] : p
  if (lastPaint===playhead && (reduced || time-lastTime < .031)) return
  lastPaint = playhead
  lastTime = time
  const frame = layout(w,h,playhead, reduced ? 0 : time,reduced)
  renderer.draw(frame,pointer)
  updateSound(frame)
}

let lastTime = 0
gsap.ticker.add(paint)
document.fonts.ready.then(()=>ScrollTrigger.refresh())

async function init() {
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
  if (gl) {
    const {makeStage} = await import('./stage.js')
    renderer = await makeStage(canvas,files,gl)
  } else {
    const {makeFallback} = await import('./fallback.js')
    renderer = await makeFallback(canvas,files)
  }
  size()
  if (!reduced && progress.p<.01) gsap.from(canvas,{opacity:.2,duration:.38,ease:'power2.out'})
}
init()
if (import.meta.hot) {
  import.meta.hot.dispose(()=>{
    gsap.ticker.remove(paint)
    media.revert()
    renderer?.dispose()
  })
}
