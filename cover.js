// The first page is the book cover. Load the story only on opening or resuming.
;(()=>{
  const cover=document.querySelector('#cover')
  const label=cover.querySelector('.open-book')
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
      cover.removeEventListener('click',open)
    }catch{
      label.textContent='Check your connection · Retry'
    }finally{
      cover.disabled=false
      cover.removeAttribute('aria-busy')
    }
  }
  cover.addEventListener('click',open)
  try{if(JSON.parse(localStorage.getItem('hpmor.silver.v1'))?.started)open()}catch{}
  if('serviceWorker' in navigator){
    window.silverWorker=navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
      .then(()=>navigator.serviceWorker.ready).catch(()=>null)
  }
})()
