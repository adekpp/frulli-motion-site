// Small, self-contained Foley track. No audio context before a user gesture.
export function sounds(toggle) {
  let context, master, motor, liquid, machineTone
  let enabled = false
  let prev = 0

  function noise(band) {
    const data = context.createBuffer(1, context.sampleRate*2, context.sampleRate)
    const channel = data.getChannelData(0)
    for (let i=0; i<data.length; i++) channel[i] = Math.random()*2-1
    const source = context.createBufferSource()
    source.buffer = data
    source.loop = true
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = band
    const gain = context.createGain()
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(master)
    source.start()
    return gain
  }

  function note(hz, delay=0, drop=false) {
    const start = context.currentTime+delay
    const source = context.createOscillator()
    const gain = context.createGain()
    source.frequency.setValueAtTime(hz,start)
    source.frequency.exponentialRampToValueAtTime(hz*(drop?.36:1.75),start+.092)
    gain.gain.setValueAtTime(.0001,start)
    gain.gain.exponentialRampToValueAtTime(.115,start+.012)
    gain.gain.exponentialRampToValueAtTime(.0001,start+.218)
    source.connect(gain).connect(master)
    source.start(start)
    source.stop(start+.22)
  }

  async function activate() {
    if (!context) {
      context = new AudioContext()
      master = context.createGain()
      master.gain.value = .45
      master.connect(context.destination)
      motor = noise(970)
      liquid = noise(1780)
      machineTone = context.createOscillator()
      machineTone.type = 'triangle'
      machineTone.connect(motor)
      machineTone.start()
    }
    if (context.state!=='running') await context.resume()
    enabled = !enabled
    toggle.setAttribute('aria-pressed',String(enabled))
    toggle.querySelector('.sound-name span').textContent = enabled ? 'wł.' : 'wył.'
    if (enabled) {
      note(348)
      note(522,.08)
    } else await context.suspend()
  }
  if ('AudioContext' in window) toggle.addEventListener('click',activate)
  else toggle.hidden = true
  document.addEventListener('visibilitychange',()=>{
    if (!enabled) return
    if (document.hidden) context.suspend()
    else context.resume()
  })

  return ({p,power,spin})=>{
    if (enabled && !document.hidden) {
      const t = context.currentTime
      const moving = Math.abs(p-prev)>.00001
      if (moving) {
        const event = [.187,.234,.273,.302,.35,.404,.911].findIndex(x=> (prev<x)!==(p<x))
        if (event>=0) note([368,223,285,413,340,122,640][event],0,event<6)
      }
      machineTone.frequency.setTargetAtTime(82 + 62 * power + 6 * Math.sin(spin),t,.043)
      motor.gain.setTargetAtTime(moving ? power*.122 : 0,t,.064)
      liquid.gain.setTargetAtTime(moving && p>.766 && p<.89 ? .27 : 0,t,.046)
    }
    prev = p
  }
}
