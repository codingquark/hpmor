// The first page is the book cover. Load the story only on opening or resuming.
;(()=>{
  const cover=document.querySelector('#cover')
  const label=cover.querySelector('.open-book')
  const hint=cover.querySelector('#cover-hint')
  let returning=false
  try{returning=!!JSON.parse(localStorage.getItem('hpmor.silver.v1'))?.started}catch{}
  if(!returning){
    hint.hidden=false
    cover.setAttribute('aria-describedby','edition-intro cover-hint')
  }
  const loaded=new Map()
  function load(path){
    if(!loaded.has(path))loaded.set(path,new Promise((ok,fail)=>{
      const script=document.createElement('script')
      script.src=path
      script.onload=ok
      script.onerror=()=>{loaded.delete(path);script.remove();fail(Error(path))}
      document.head.append(script)
    }))
    return loaded.get(path)
  }
  async function open(){
    if(cover.disabled)return
    cover.disabled=true
    cover.setAttribute('aria-busy','true')
    label.textContent='Opening…'
    try{
      await Promise.all([load('book.js'),load('three.min.js')])
      await load('reader.js')
      await window.silverReady
      hint.remove()
      cover.setAttribute('aria-describedby','edition-intro')
      cover.removeEventListener('click',open)
    }catch{
      label.textContent='Check your connection · Retry'
    }finally{
      cover.disabled=false
      cover.removeAttribute('aria-busy')
    }
  }
  cover.addEventListener('click',open)
  if(returning)open()
  if('serviceWorker' in navigator){
    window.silverWorker=navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
      .then(()=>navigator.serviceWorker.ready).catch(()=>null)
  }
})()
