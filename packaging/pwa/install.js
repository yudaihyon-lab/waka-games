// Installed WebViews already contain the entire game.
if ("serviceWorker" in navigator && location.hostname!=="appassets.androidplatform.net" && (location.protocol==="https:" || location.hostname==="localhost")) {
 const badge=document.createElement('div');
 badge.setAttribute('role','status');
 badge.style.cssText='position:fixed;bottom:4%;left:50%;transform:translateX(-50%);background:#181325ee;color:#fff2cc;padding:6px 12px;border-radius:12px;z-index:99999;pointer-events:none;white-space:nowrap;font:13px sans-serif';
 document.body.append(badge);
 const message=text=>{badge.textContent=text;setTimeout(()=>badge.remove(),5500)};
 navigator.serviceWorker.register('../sw.js').then(reg=>{
   if(reg.active){badge.remove();return}
   badge.textContent='オフライン用に保存中…';
   const job=reg.installing;
   job?.addEventListener('statechange',()=>{
     if(job.state==='redundant')message('保存できませんでした。オンラインで遊べます');
   });
   navigator.serviceWorker.ready.then(()=>message('オフラインで遊べます'));
 }).catch(()=>message('オフライン保存は利用できません'));
}
