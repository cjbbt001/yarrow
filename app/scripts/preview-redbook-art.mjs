import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const input = fileURLToPath(new URL('../test-results/tingyao-art/cards/', import.meta.url))
const album = fileURLToPath(new URL('../../../听爻-小红书部署/卦笺样张/图册/', import.meta.url))
const files = readdirSync(input).filter(file => /\.jpg$/i.test(file)).sort()
if (files.length !== 64) throw new Error(`卦笺应有 64 张，实际有 ${files.length} 张`)

function ordinal(n) {
  const digits = '一二三四五六七八九'
  const tens = Math.floor(n / 10)
  return (tens > 1 ? digits[tens - 1] : '') + (tens ? '十' : '') + (digits[n % 10 - 1] || '')
}

// Restrict the filename alphabet before embedding it in the static HTML.
const grid = files.map((file, i) => {
  const match = /^(\d{2})-([\u3400-\u9fff]+)\.jpg$/i.exec(file)
  if (!match || Number(match[1]) !== i + 1) throw new Error(`请核对卦笺编号和名称，${file}`)
  const [, number, name] = match
  // Edge ignores download for a neighboring file:// URL. Embed the original bytes
  // once so the viewer works standalone, including lossless save without a server.
  const jpeg = readFileSync(join(input,file)).toString('base64')
  return `<button class="print" data-id="${number}" data-order="${ordinal(i + 1)}" aria-label="第${ordinal(i+1)}卦 ${name}" aria-haspopup="dialog"><img width="1080" height="1440" loading="${i < 8 ? 'eager' : 'lazy'}" decoding="async" src="data:image/jpeg;base64,${jpeg}" alt="${name}"></button>`
}).join('\n')

mkdirSync(join(album,'cards'), { recursive: true })
for (const file of files) copyFileSync(join(input,file),join(album,'cards',file))

const html = String.raw`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>听爻 · 六十四卦笺</title>
<style>
:root{
  --ink:#183e33; --gold:#ab8846; --line:#b99f664c;
  --serif:"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif;
  --safe:env(safe-area-inset-bottom,0px);
}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{
  margin:0; min-height:100vh; color:var(--ink); font:16px var(--serif);
  background:#eeeadd;
  background-image:radial-gradient(ellipse at 16% -8%,#fffef7 0,transparent 60%),radial-gradient(ellipse at 100% 40%,#d7e0cf75,transparent 53%);
  background-attachment:fixed;
}
button,input,a{color:inherit;font:inherit;background:none;border:0;margin:0;padding:0}
button,a{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
a{text-decoration:none}
button:focus-visible,a:focus-visible{outline:2px solid var(--gold);outline-offset:4px}
svg{display:block;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;width:21px;height:21px}
main{width:90%;max-width:1420px;margin:auto;padding:calc(38px + env(safe-area-inset-top,0px)) 0 64px}
header,h1,.search,.tools,.paging,.save,.close,.nav,#reset{display:flex;align-items:center}
header{justify-content:space-between;padding:0 3px 26px;border-bottom:1px solid var(--line);gap:20px}
h1{font-size:clamp(25px,2.1vw,33px);font-weight:600;letter-spacing:.13em;line-height:1.4;margin:0;white-space:nowrap}
.brand{font-size:.8em;letter-spacing:.15em;display:flex;align-items:center;gap:13px}
.coin{font-size:.8em;display:grid;place-items:center;border:1px solid var(--gold);border-radius:50%;box-shadow:0 0 0 3px #fbfaf1,0 0 0 4px #b9995faf;width:1.28em;height:1.28em;margin-right:.56em}
.coin:before{content:"";width:.35em;height:.35em;border:1.5px solid var(--gold)}
.brand:after{content:"";height:1.03em;width:1px;background:#aa8b51a8;margin:0 .36em 0 .05em}
.search{width:clamp(236px,23vw,312px);padding:0 0 0 16px;background:#fffdf796;border-radius:25px;border:1px solid #7772493d;box-shadow:0 2px 8px #3a382609,inset 0 1px #fff;transition:box-shadow .15s}
.search:focus-within{box-shadow:0 0 0 3px #3567511e;border-color:#47665597}
.search svg{color:#466656;flex:none;width:19px}
input{font:15px -apple-system,system-ui,sans-serif;padding:0 9px;flex:1;min-width:0;outline:none;height:44px}
input::placeholder{color:#697369}
input::-webkit-search-cancel-button{display:none}
#reset{justify-content:center;width:44px;height:44px;border-radius:50%}
#grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(22px,2.7vw,48px) clamp(18px,2.25vw,38px);margin-top:32px}
.print{display:block;width:100%;background:#fbf5e9;box-shadow:0 1px 2px #4b392428,0 5px 10px -4px #36291119,0 12px 30px -14px #5e452937;transition:box-shadow .26s,transform .26s}
.print img{display:block;width:100%;height:auto;aspect-ratio:3/4}
@media(hover:hover){
  .print:hover{transform:translateY(-4px);box-shadow:0 1px 3px #4e351b29,0 18px 32px -9px #4c351c42}
  .nav:hover,.close:hover,.save:hover{background:#f9efdb2b}
}
.print:active,.nav:active,.save:active,.close:active{transform:scale(.97)}
#empty{text-align:center;margin:14vh auto;font-size:19px}
#empty button{display:block;border-radius:24px;font:15px system-ui,sans-serif;padding:10px 20px;background:#fffdf794;border:1px solid var(--line);margin:22px auto}
@media(max-width:1010px){#grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:710px){
  main{width:92%;padding-top:calc(26px + env(safe-area-inset-top,0px))}
  header{flex-direction:column;gap:20px;border:0;padding-bottom:0}
  h1{font-size:24px}
  .search{width:100%}
  input{height:42px;font-size:16px}
  #grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 15px;margin-top:22px}
}
dialog{
  width:100%;max-width:none; height:100vh;height:100dvh;max-height:none;
  border:none;margin:0;padding:env(safe-area-inset-top,0px) 0 var(--safe);
  color:#f7eedb; background:radial-gradient(ellipse at center,#30483ed9,#0b211beF 76%); overflow:hidden;
}
dialog::backdrop{background:#091b16a6;backdrop-filter:blur(10px)}
dialog[open]{display:grid;grid-template-rows:72px minmax(0,1fr) 76px}
.tools,.paging{justify-content:center;gap:20px}
.tools{position:relative}
.nav,.close,.save{border-radius:60px;justify-content:center;border:1px solid #d8cdb069;background:#fcf1d309;height:44px;transition:background .2s}
.nav,.close{width:44px}
.close{position:absolute;right:clamp(14px,4vw,68px)}
.save{gap:9px;font-size:16px;letter-spacing:.05em;padding:0 19px}
#sheet{position:relative;display:flex;align-items:center;justify-content:center;min-height:0;touch-action:pan-y pinch-zoom}
#large{display:block;max-width:calc(100% - 162px);max-height:100%;width:auto;height:auto;box-shadow:0 15px 48px #04131175;user-select:none;-webkit-user-select:none}
#caption{margin:0;font:500 20px var(--serif);letter-spacing:.12em}
#counter{font:16px Georgia,serif;text-align:center;letter-spacing:.11em;font-variant-numeric:tabular-nums;min-width:82px;color:#e2c998}
@media(min-width:760px){
  .nav{position:absolute;top:50%;width:52px;height:52px;margin-top:-26px}
  #prev{left:clamp(10px,50vw - 37.5vh - 30px,30vw)}
  #next{right:clamp(10px,50vw - 37.5vh - 30px,30vw)}
}
@media(max-width:759px){
  #large{max-width:calc(100% - 24px)}
  dialog[open]{grid-template-rows:66px minmax(0,1fr) 76px}
  #caption{font-size:19px}
  .save{position:absolute;right:17px;top:calc(12px + env(safe-area-inset-top,0px));font-size:15px;height:42px;padding:0 13px}
  .close{left:14px}
}
@media(max-height:475px){
  dialog[open]{grid-template-rows:1fr}
  .tools,.paging{position:absolute;top:0;bottom:0;flex-direction:column;z-index:1;width:90px}
  .tools{left:4px}
  .paging{right:4px}
  .close,.nav,.save{position:static;margin:0;width:44px;height:44px}
  .save span,#caption{display:none}
  #large{max-width:calc(100% - 196px);max-height:calc(100% - 24px)}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
<main>
<header>
  <h1><span class="coin" aria-hidden="true"></span><span class="brand">听爻</span>六十四卦笺</h1>
  <div class="search">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/></svg>
    <input id="query" autocomplete="off" type="search" placeholder="搜卦名或序号" aria-label="搜卦名或序号">
    <button id="reset" aria-label="清空搜索" hidden><svg viewBox="0 0 24 24"><path d="M6 6 18 18M6 18 18 6"/></svg></button>
  </div>
</header>
<section id="grid" aria-label="卦笺">${grid}</section>
<div hidden id="empty" role="status">没找到这张卦笺<button id="all">查看全部</button></div>
</main>
<dialog aria-labelledby="caption">
  <div class="tools">
    <h2 id="caption" aria-live="polite"></h2>
    <button class="close" aria-label="关闭" autofocus><svg viewBox="0 0 24 24"><path d="M5 5 19 19M5 19 19 5"/></svg></button>
  </div>
  <div id="sheet"><img id="large" alt="" draggable="false"></div>
  <div class="paging">
    <button id="prev" class="nav" aria-label="上一张"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
    <span id="counter"></span>
    <button id="next" class="nav" aria-label="下一张"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
    <a class="save" aria-label="保存卦笺" download><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span>保存</span></a>
  </div>
</dialog>
<script>
const $ = selector => document.querySelector(selector)
const query = $('#query')
const cards = Array.from(document.querySelectorAll('.print'))
const modal = $('dialog')
const image = $('#large')
let visible = cards
let position = 0
let touch = null

function search() {
  const word = query.value.normalize('NFKC').replace(/\s/g,'').replace(/^第|卦$/g,'')
  visible = cards.filter(card => {
    const matches = !word || card.querySelector('img').alt.includes(word)
      || word === card.dataset.order || (/^\d+$/.test(word) && Number(card.dataset.id) === Number(word))
    card.hidden = !matches
    return matches
  })
  $('#empty').hidden = visible.length !== 0
  $('#reset').hidden = !query.value
}
function reset() {
  query.value = ''
  search()
  query.focus()
}
query.addEventListener('input',search)
query.addEventListener('keydown',event=>{
  if(event.key==='Enter' && !event.isComposing && visible.length){
    query.blur()
    visible[0].click()
  }
})
$('#reset').onclick = reset
$('#all').onclick = reset
search()

function show(i) {
  position = (i + visible.length) % visible.length
  const current = visible[position]
  const card = current.querySelector('img')
  image.src = card.src
  image.alt = card.alt
  $('#caption').textContent = card.alt
  $('#counter').textContent = current.dataset.id + '  /  64'
  $('.save').href = card.src
  $('.save').download = current.dataset.id + '-' + card.alt + '.jpg'
  $('#prev').hidden = $('#next').hidden = visible.length === 1
}
cards.forEach(card => card.onclick = () => {
  show(visible.indexOf(card))
  document.documentElement.style.overflow = 'hidden'
  modal.showModal()
})
modal.addEventListener('close',()=>{
  document.documentElement.style.overflow = ''
  touch = null
})
modal.addEventListener('click',event=>{
  if(event.target===modal || event.target===$('#sheet') || event.target===$('.tools') || event.target===$('.paging'))
    modal.close()
})
$('.close').onclick = () => modal.close()
$('#prev').onclick = () => show(position - 1)
$('#next').onclick = () => show(position + 1)
document.addEventListener('keydown',event=>{
  if(event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return
  if(modal.open) {
    if(event.key==='ArrowLeft' || event.key==='ArrowRight'){
      event.preventDefault()
      show(position + (event.key==='ArrowLeft' ? -1 : 1))
    }
  } else if(event.key==='/' && document.activeElement!==query){
    event.preventDefault()
    query.focus()
  }
})
const sheet = $('#sheet')
sheet.addEventListener('touchstart',event=>{
  touch = event.touches.length===1 ? event.touches[0] : null
},{passive:true})
sheet.addEventListener('touchcancel',()=>{touch=null})
sheet.addEventListener('touchend',event=>{
  if(!touch || window.visualViewport?.scale > 1.05) return
  const dx = event.changedTouches[0].clientX - touch.clientX
  const dy = event.changedTouches[0].clientY - touch.clientY
  if(Math.abs(dx) > 40 && Math.abs(dx) > 1.4*Math.abs(dy)) show(position + (dx < 0 ? 1 : -1))
  touch = null
},{passive:true})
</script>
</html>
`
writeFileSync(join(album, 'index.html'), html, 'utf8')
console.log(`已生成 ${files.length} 张卦笺的本地图册  ${join(album,'index.html')}`)
