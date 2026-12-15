export function recipe() {
  const section = document.querySelector('#przepis')
  const count = section.querySelector('output')
  const values = [...section.querySelectorAll('dd')]
  const [less,more] = section.querySelectorAll('.portions button')
  const copy = section.querySelector('.copy')
  const status = copy.querySelector('span')
  const method = section.querySelector('.recipe p')
  const single = method.textContent
  const quantities = values.map(el=>[Number(el.dataset.amount),el.textContent.split(' ')[1]])
  let servings = 1, timer
  function change(delta) {
    servings = Math.max(1, Math.min(8, servings+delta))
    less.disabled = servings===1
    more.disabled = servings===8
    count.value = servings + (servings===1 ? ' porcja' : servings<5 ? ' porcje' : ' porcji')
    method.textContent = servings===1 ? single :
      single.replace('pokrojonego banana','pokrojone banany').replace('do szklanki','do szklanek')
    values.forEach((v,i)=>{ v.textContent = quantities[i][0]*servings+' '+quantities[i][1] })
    status.textContent = 'Kopiuj przepis'
  }
  less.addEventListener('click',()=>change(-1))
  more.addEventListener('click',()=>change(1))
  section.querySelector('.print').addEventListener('click',()=>window.print())
  copy.addEventListener('click',async ()=>{
    const lines = values.map(v=>v.previousElementSibling.textContent+' — '+v.textContent)
    const text = ['Malinowe smoothie • frulli',count.value,'',...lines,'',method.textContent].join('\n')
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text)
      else {
        const temp = document.createElement('textarea')
        temp.value = text
        temp.style.cssText = 'position:fixed;left:-100vw;top:0'
        document.body.append(temp)
        temp.select()
        const copied = document.execCommand('copy')
        temp.remove()
        copy.focus({preventScroll:true})
        if (!copied) throw Error()
      }
      status.textContent = 'Skopiowano!'
    } catch {
      const selected = document.createRange()
      selected.setStartBefore(section.querySelector('h2'))
      selected.setEndAfter(method)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(selected)
      status.textContent = 'Skopiuj zaznaczenie'
    }
    clearTimeout(timer)
    timer = setTimeout(()=>{status.textContent='Kopiuj przepis'},2400)
  })
}
