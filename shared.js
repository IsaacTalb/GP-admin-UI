async function api(path,b){
 const r=await fetch('/api/'+path,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{})
 const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d
}
window.addEventListener('unhandledrejection',e=>{alert(e.reason.message||'Connection failed. Try again.');document.querySelectorAll('[data-busy]').forEach(x=>x.disabled=false)})
function login(client){
 let el=document.getElementById('login')
 if(!client?.endsWith('.apps.googleusercontent.com')){el.textContent='Google sign-in is being set up.';return}
 function start(){google.accounts.id.initialize({client_id:client,callback:async({credential})=>{await api('login',{jwt:credential});location.reload()}});google.accounts.id.renderButton(el,{theme:'outline',size:'large'})}
 if(window.google?.accounts)start()
 else{let s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=start;s.onerror=()=>el.textContent='Google sign-in could not load. Refresh to try again.';document.head.append(s)}
}
async function upload(file,pub=false){
 if(!file?.size)return ''
 const img=await createImageBitmap(file),c=document.createElement('canvas'),ratio=Math.min(1,1500/Math.max(img.width,img.height))
 c.width=img.width*ratio;c.height=img.height*ratio
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
 let data=c.toDataURL('image/jpeg',.84);if(data.length>1200000)data=c.toDataURL('image/jpeg',.58)
 if(data.length>1200000)throw Error('Choose a smaller image')
 return (await api('upload',{img:data,public:pub})).path
}
async function logout(){await api('logout',{});location.reload()}
