const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const groups = Object.fromEntries(['workflow','slides'].map(key => [key, all('[data-group="'+key+'"]')]))
const selected = {workflow:0, slides:0}
const steps = all('.step')
const number = i => String(i+1).padStart(2,'0')

function language(english) {
  document.documentElement.lang = english ? 'en' : 'zh-CN'
  all('[data-en]').forEach(el => {
    el.dataset.zh ??= el.innerHTML
    el.innerHTML = english ? el.dataset.en : el.dataset.zh
  })
  all('[data-label]').forEach(el => {
    el.dataset.original ??= el.getAttribute('aria-label')
    el.setAttribute('aria-label', english ? el.dataset.label : el.dataset.original)
  })
  all('.language').forEach(el => {
    el.textContent = english ? '中文' : 'EN'
    el.setAttribute('aria-label', english ? '切换到中文' : 'Switch to English')
  })
  all('[data-port]').forEach(link => {
    link.href = 'https://hellolinxi.com/' + (english ? '' : 'zh/') + link.dataset.port
  })
  one('#resume').href = 'https://hellolinxi.com/assets/resume/' + (english ? 'LinxiLi_Resume.pdf' : '李林溪_简历.pdf')
  one('#next').href = 'https://hellolinxi.com/' + (english ? '' : 'zh/') + '#work:~:text=' +
    encodeURIComponent(english ? 'Self-Service Kiosk & Home Appliance Interfaces' : '自助终端与小家电操作界面设计')
  document.title = one('h1').textContent + ' · LINXI'
}
language(!location.pathname.startsWith('/zh/'))
all('.language').forEach(button => button.onclick = () => {
  const before = button.getBoundingClientRect().top
  const english = document.documentElement.lang !== 'en'
  language(english)
  const url = new URL(location.href)
  url.pathname = english ? '/hospital-systems/' : '/zh/hospital-systems/'
  history.replaceState(null,'',url)
  window.scrollBy(0,button.getBoundingClientRect().top-before)
})

function choose(group,index) {
  const list = groups[group]
  const i = selected[group] = (index + list.length) % list.length
  list.forEach((element,n) => element.hidden = n !== i)
  if(group === 'workflow') steps.forEach((step,n) => step.setAttribute('aria-pressed',i===n))
  if(group === 'slides') one('#count').textContent = number(i)
}
const move = (group,delta) => choose(group,selected[group]+delta)
steps.forEach((el,i) => el.onclick = () => choose('workflow',i))
all('[data-move]').forEach(el => el.onclick = () => move('slides',Number(el.dataset.move)))
function arrows(event,group) {
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return
  event.preventDefault()
  const delta = event.key === 'ArrowLeft' ? -1 : 1
  choose(group,event.key === 'Home' ? 0 : event.key === 'End' ? -1 : selected[group]+delta)
  if(steps.includes(event.target)) steps[selected.workflow].focus({preventScroll:true})
}
one('#workflow').onkeydown = event => arrows(event,'workflow')
one('.research').onkeydown = event => arrows(event,'slides')

function swipe(element,action) {
  let start
  element.addEventListener('touchstart',e=>{
    start = e.touches.length === 1 ? e.touches[0] : null
  },{passive:true})
  element.addEventListener('touchend',e=>{
    if(!start || e.touches.length) return
    const dx = e.changedTouches[0].clientX - start.clientX
    const dy = e.changedTouches[0].clientY - start.clientY
    if(Math.abs(dx)>38 && Math.abs(dx)>Math.abs(dy)*1.4) {
      action(dx<0?1:-1)
    }
    start = null
  },{passive:true})
}
all('[data-swipe]').forEach(el=>swipe(el,d=>move(el.dataset.swipe,d)))
