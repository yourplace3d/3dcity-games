// Included only by an explicitly instrumented build. No identifiers or raw URLs.
(() => {
  const script = document.currentScript
  const page = script.dataset.page
  const key = '3da-guide-launch-v1'
  const endpoint = new URL('./count.php',script.src)
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
  const send = (page,event,source) => {
    fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
      cache:'no-store',keepalive:true,mode:'same-origin',redirect:'error',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({page,event,source})}).catch(()=>{})
  }
  if (page) {
    let source='other'
    try {
      const host=new URL(document.referrer).hostname
      if (/^(www\.)?google\.(com|de|com\.br|co\.uk|[a-z]{2})$/.test(host)) source='google'
    } catch { source='unknown' }
    let viewed=false
    const view=()=>{
      if (!viewed && document.visibilityState==='visible') {
        viewed=true
        send(page,'view',source)
      }
    }
    view()
    document.addEventListener('visibilitychange',view)
    window.addEventListener('pageshow',e=>{if(e.persisted){viewed=false;view()}})
    document.querySelector('.play').addEventListener('click',e=>{
      if(!e.isTrusted || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      try { sessionStorage.setItem(key,JSON.stringify({page,source,at:Date.now()})) } catch {}
      send(page,'launch',source)
    })
  } else {
    let pending
    try {
      pending=JSON.parse(sessionStorage.getItem(key))
      sessionStorage.removeItem(key)
    } catch { return }
    if (!pending || performance.getEntriesByType('navigation')[0]?.type!=='navigate') return
    window.addEventListener('3da:guide-start',({detail})=>{
      const path=detail.language+'/'+detail.city
      const age=Date.now()-pending.at
      if(path===pending.page && age>=0 && age<120000) send(path,'start',pending.source)
    },{once:true})
  }
})()
