const $=s=>document.querySelector(s),m=$('main'),nav=$('nav'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),money=n=>n.toLocaleString()+' Ks'
let d,page='Home',boss,sales,keeper
const btn=(name,key,primary=false)=>'<button type="button" data-go="'+esc(key)+'" class="'+(primary?'primary':'')+'">'+esc(name)+'</button>'
const field=(name,label,v='',type='text',attrs='required')=>'<label>'+label+'<input '+attrs+' type="'+type+'" name="'+name+'" value="'+esc(v)+'"></label>'
const check=(n,t,v)=>field(n,t,'yes','checkbox',v?'checked':'')
const opts=(n,t,a,v)=>'<label>'+t+'<select name="'+n+'">'+a.map(x=>{let [k,l]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></label>'
const photo=(n,t,attrs='')=>field(n,t,'','file',attrs+' accept="image/*"')
const form=(s,label,fn)=>{m.insertAdjacentHTML('beforeend','<form>'+s+'<button class="primary">'+label+'</button></form>');$('form').onsubmit=async e=>{e.preventDefault();e.submitter.disabled=true;e.submitter.dataset.busy=1;await fn(Object.fromEntries(new FormData(e.target)),e.target)}}
async function send(action,b,to){await api(action,{...b,rev:d.rev});await load(to);if(action==='product'){m.insertAdjacentHTML('afterbegin','<section role="status">'+(b.publish?'Published · <a target="_blank" rel="noopener" href="https://www.wildsoulclub.com/#product/'+encodeURIComponent(b.id)+'">View product ↗</a>':'Draft saved · Only visible to staff')+'</section>')}}
async function load(to=page){
 d=await api('state');boss=d.role==='Owner';sales=boss||d.role==='Admin'||d.role==='Sales';keeper=boss||d.role==='Stock Keeper'
 if(!d.role){nav.style.display='none';m.innerHTML='<h1>Staff sign in</h1><section>Use your authorised Google account.<div id="login"></div></section>';login(d.client);return}
 $('#who').textContent=d.role+' · '+d.user.email;nav.hidden=false;nav.style.display='flex';show(to)
}
$('#refresh').onclick=()=>load()
document.onclick=e=>{let k=e.target.closest('[data-go]')?.dataset.go;if(k)show(k)}
const ready=o=>['Credit','COD','Cashdown','Payment Approved','Consignment'].includes(o.stage)
function show(to){
 page=to;scrollTo(0,0)
 let [tab,id]=to.split('/')
 nav.innerHTML=['Home','Orders',...(sales?['POS']:[]),...(boss?['Products','Settings']:[]),'Profile'].map(t=>btn(t,t).replace('class=""','class="'+(t===tab?'active':'')+'"')).join('')
 m.innerHTML='<h1>'+esc(tab)+'</h1>'
 const rows=a=>a.map(o=>'<article><div><b>'+esc(o.customer)+'</b><small>'+esc(o.id)+' · '+esc(o.channel)+'</small>'+(sales?money(o.total):o.collect?'COD · '+money(o.collect):'')+'</div>'+btn(o.stage,'Orders/'+o.id)+'</article>').join('')||'No orders yet.'
 if(tab==='Home')m.innerHTML+=(boss?'<section><b>'+ (d.sync?.synced?'Last stock sync · '+new Date(d.sync.synced).toLocaleString():'Opening stock only · Google Sheets hasn’t synced yet.')+'</b><small>'+d.products.filter(p=>!p.draft).length+' published · '+d.products.length+' SKUs · Checkout '+(!d.checkout?'off':Date.now()-d.sync?.synced<1200000?'on':'paused')+'</small>'+btn('Manage products','Products')+btn('Store settings','Settings')+'</section>':'')+'<section><strong>'+d.orders.filter(o=>ready(o)&&!o.pickup).length+' ready to ship</strong>'+rows(d.orders.filter(o=>ready(o)&&!o.pickup))+'</section>'+(sales?'<section><strong>Pending payments</strong>'+rows(d.orders.filter(o=>['Pending','Payment Pending','Review'].includes(o.stage)))+'</section>':'')
 if(tab==='Profile'){m.innerHTML+='<section>'+esc(d.user.email)+'<button id="exit">Sign out</button></section>';$('#exit').onclick=logout}
 if(tab==='Orders'&&!id){
 m.innerHTML+='<section><input id="search" placeholder="Name, order ID, phone or tracking"><div id="orders">'+rows(d.orders)+'</div></section>'
 $('#search').oninput=e=>$('#orders').innerHTML=rows(d.orders.filter(o=>[o.id,o.customer,o.phone,o.tracking,o.stage].join(' ').toLowerCase().includes(e.target.value.toLowerCase())))
 }
 if(tab==='Orders'&&id){
 const o=d.orders.find(o=>o.id===id);if(!o)return show('Orders')
 m.innerHTML+='<section><b>'+esc(o.customer)+' · '+esc(o.phone)+'</b>'+esc(o.address+', '+o.city)+'<small>'+esc(o.id+' · '+o.stage+' · '+o.payment+(o.type?' · '+o.type:''))+'</small>'+o.lines.map(l=>esc(l.name+' / '+l.colour+' / '+l.size+' × '+l.qty)).join('<br>')+(sales?('<b>'+money(o.total)+'</b>'+(o.payment==='COD'?(o.deposit?'Verify deposit · '+money(o.deposit)+' / ':'')+'Collect on delivery · '+money(o.total-o.deposit):'')):(o.collect?'<b>Collect on delivery · '+money(o.collect)+'</b>':''))+(o.slip?'<a target="_blank" href="'+o.slip+'">View payment slip</a>':'')+(o.receipt?'<a download="receipt.jpg" href="'+o.receipt+'">Save receipt · '+esc(o.tracking)+'</a>':'')+esc(o.reason)+'</section>'
 const move=(stage,b={})=>send('stage',{id,stage,...b},'Orders')
 if(sales&&['Pending','Payment Pending','Review'].includes(o.stage)){
 m.innerHTML+=(o.stage!=='Review'?'<button class="primary" id="approve">Payment approved</button>':'Stock unavailable · Review payment before refunding')
 if($('#approve'))$('#approve').onclick=()=>confirm('Payment verified?')&&move('Payment Approved')
 form(field('reason','Reason'),'Cancel order',b=>move(o.channel==='Web'?'Rejected':'Cancelled',b))}
 if(ready(o)&&o.pickup&&sales){m.innerHTML+='<button id="pick">Mark as picked up</button>';$('#pick').onclick=()=>confirm('Handed to customer?')&&move('Picked Up')}
 if(ready(o)&&!o.pickup&&keeper)form(field('tracking','Tracking number or gate reference')+check('gate','Bus gate')+field('gatePhone','Gate phone','','tel','')+photo('receipt','Delivery receipt','required'),'Mark as shipped',async b=>move('Shipped',{...b,receipt:await upload(b.receipt)}))
 }
 if(tab==='Products'&&!id){
 m.innerHTML+='<section>'+btn('+ Add product','Choose',true)+'<input type="search" id="filter" placeholder="Search product, colour or SKU">'+d.products.map(p=>'<article class="sku">'+(p.photos.length?'<img loading="lazy" decoding="async" src="'+p.photos[0]+'">':'')+'<div><strong>'+esc(p.name)+'</strong><small>'+esc(p.sku)+' · '+esc(p.colour)+' · '+p.stock.map((n,i)=>(p.free?'Free':['M','L','XL'][i])+' '+n).join(' / ')+'</small></div>'+btn(p.draft?'Draft':'Published','Products/'+p.id)+'</article>').join('')+'</section>'}
 if($('#filter'))$('#filter').oninput=e=>document.querySelectorAll('.sku').forEach(x=>x.style.display=x.textContent.toLowerCase().includes(e.target.value.toLowerCase())?'':'none')
 if(tab==='Choose')m.innerHTML+='<section>Choose an unpublished SKU from Stock Summary.<input type="search" id="picksku" placeholder="Search name, colour or SKU">'+d.products.filter(p=>p.draft).sort((a,b)=>Number(b.stock.some(Boolean))-Number(a.stock.some(Boolean))).map(p=>btn(p.name+' · '+p.colour+' · '+p.sku+' · '+p.stock.reduce((x,y)=>x+y,0)+' in stock','Products/'+p.id)).join('')+'</section>'
 if($('#picksku'))$('#picksku').oninput=e=>m.querySelectorAll('[data-go]').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()))
 if(tab==='Products'&&id){const p=d.products.find(x=>x.id===id)
 m.innerHTML+='<section>'+esc(p.stock.map((n,i)=>(p.free?'Free':['M','L','XL'][i])+' · '+n).join('   /   '))+'<small>Available stock from Operations · Check price before publishing</small></section>'
 form('<b>'+esc(p.sku)+' · '+esc(p.colour)+'</b>'+field('name','Product name',p.name)+field('category','Category',p.category)+field('price','Original price (MMK)',p.price||p.posPrice||'','number','required min="1"')+check('saleEnabled','Discount · website only',!!p.salePrice)+'<div id="saleBox">'+field('salePrice','Sale price (MMK)',p.salePrice||'','number','min="1"')+'</div>'+opts('collection','Collection',d.collections.map(x=>[x.id,x.name]),p.collection)+field('details','Details',p.details,'text','')+'<div id=measure></div>'+field('chart','Size note (optional)',p.chart==='Contact us for sizing'?'':p.chart,'text','')+'<div id="preview">'+p.photos.map(path=>'<img src="'+esc(path)+'">').join('')+'</div>'+photo('photos',p.photos.length?'Replace photos · up to 6':'Add photos · up to 6','multiple')+check('cod','Allow COD',p.cod)+check('best','Best seller',p.best)+check('publish','Publish on website',!p.draft),'Save product',async(b,f)=>send('product',{...b,id,price:+b.price,saleEnabled:!!b.saleEnabled,salePrice:+b.salePrice,grid:chartData(),photos:await Promise.all([...f.photos.files].map(x=>upload(x,true)))},'Products'))
 const chartData=editChart(p.grid,p.category)
 const sf=$('form').elements
 const refreshSale=()=>{const on=sf.saleEnabled.checked;$('#saleBox').hidden=!on;sf.salePrice.disabled=!on;sf.salePrice.required=on;sf.salePrice.max=String(+sf.price.value-1)}
 sf.saleEnabled.onchange=sf.price.oninput=refreshSale;refreshSale()
 const input=$('input[name=photos]')
 input.onchange=()=>{const a=[...input.files];if(a.length>6){input.value='';alert('Choose up to 6 photos');return}
 $('#preview').replaceChildren(...a.map(f=>{const im=new Image();im.src=URL.createObjectURL(f);im.onload=()=>URL.revokeObjectURL(im.src);return im}))}
 }
 if(tab==='Settings'){
 m.innerHTML+='<section>'+btn('Staff access','Team')+btn('Google Sheets sync','Connect')+btn('Waiting list','Waiting')+d.collections.map(x=>btn(x.name,'Collection/'+x.id)).join('')+btn('+ Add collection','Collection/new')+'</section>'
 form(photo('qr','Payment QR · only upload a public receiving QR')+(d.qr?'<img width="160" src="'+d.qr+'"><small>Check the recipient in your payment app before enabling checkout.</small>':'')+check('maintenance','Maintenance mode',d.maintenance)+check('checkout','Enable checkout',d.checkout),'Save settings',async b=>send('settings',{...b,qr:await upload(b.qr,true)},'Home'))}
 if(tab==='Waiting')m.innerHTML+='<section>'+ (d.waitlist.map(x=>'<article>'+esc(x.sku)+' · '+esc(d.products.find(p=>p.sku===x.sku)?.free?'Free':['M','L','XL'][Number(x.size)])+' · '+x.n+' requests</article>').join('')||'No requests yet.')+'</section>'
 if(tab==='Connect'){
 m.innerHTML+='<section><b>Operation Database 1.0</b>'+ (d.sync?.synced?'Last sync · '+new Date(d.sync.synced).toLocaleString():'No confirmed sync')+'<p>Stock and new orders sync every five minutes. Online checkout pauses if stock is more than 20 minutes out of date.</p></section>'
 }
 if(tab==='Team'){m.innerHTML+='<section>'+d.staff.map(x=>esc(x.email+' · '+x.role)).join('<br>')+'</section>';form(field('email','Gmail','','email')+opts('role','Role',['Admin','Stock Keeper','Sales','Remove']),'Update access',b=>send('team',b,'Team'))}
 if(tab==='Collection'){let a=d.collections.find(x=>x.id===id)||{},v=a.drop?new Date(a.drop+23400000).toISOString():''
 form(field('name','Name',a.name)+field('description','Description',a.description)+photo('photo','Campaign photo')+field('date','Planned date',v.slice(0,10)||a.tentative,'date','')+field('time','Yangon time · leave blank for coming soon',v.slice(11,16),'time','')+field('position','Display order',d.collections.indexOf(a)<0?d.collections.length+1:d.collections.indexOf(a)+1,'number','min="1"')+check('featured','Feature on homepage',a.id===d.featured),'Save collection',async b=>send('campaign',{...b,id,position:+b.position,photo:await upload(b.photo,true)},'Settings'))}
 if(tab==='POS')pos()
}
function pos(){
 const choices=d.products.filter(p=>p.posPrice).flatMap(p=>p.stock.map((n,i)=>({id:p.id,size:i,n,price:p.posPrice,label:p.sku+' · '+(p.free?'Free':['M','L','XL'][i])+' · '+n+' left'}))).filter(x=>x.n)
 if(!choices.length){m.innerHTML+='<section>Check prices in SKU & Staff Master and sync first.</section>';return}
 const ref=crypto.randomUUID()
 form(field('customer','Customer or store')+field('phone','Phone','','tel')+field('city','City')+field('address','Address or pickup point')+check('pickup','Store pickup')+check('wholesale','Wholesale')+field('discount','Discount %',0,'number','min="0" max="99"')+opts('shift','Shift',['Day Shift','Night Shift'])+opts('payment','Payment',['Transfer','Cashdown','Credit','Consignment','COD'])+'<div id="lines"></div><button id="add" type="button">+ Add item</button><b id="total"></b>','Create order',async b=>send('order',{...b,lines:read(),total:sum(),ref},'Orders'))
 const read=()=>[...document.querySelectorAll('#lines article')].map(a=>({...choices[a.querySelector('select').value],qty:+a.querySelector('input').value}))
 const sum=()=>Math.round(read().reduce((n,l)=>n+l.qty*l.price,0)*(100-+$('form').discount.value)/100)
 const update=()=>$('#total').textContent=money(sum())
 $('#add').onclick=()=>{$('#lines').insertAdjacentHTML('beforeend','<article>'+opts('item','SKU',choices.map((x,i)=>[i,x.label]))+field('qty','Qty',1,'number','required min="1"')+'<button type="button">Remove</button></article>');$('#lines article:last-child button').onclick=e=>{e.target.parentNode.remove();update()};update()}
 $('form').oninput=update;$('#add').click()
}
setInterval(()=>{if(d?.role&&document.visibilityState==='visible'&&['Home','Orders'].includes(page)){const target=page;if($('#search')?.value||document.activeElement?.tagName==='INPUT')return;api('state').then(next=>{if(next.role===d.role&&page===target&&!$('#search')?.value&&document.activeElement?.tagName!=='INPUT'){const y=scrollY;d=next;show(target);scrollTo(0,y)}}).catch(()=>{})}},60000)
load().catch(()=>m.textContent='Connection unavailable. Tap refresh to retry.')

function editChart(saved,category){
 const box=$('#measure')
 let grid=saved?.map(r=>r.slice())||[['Size',/pant|short|trouser/i.test(category)?'Waist':'Chest','Length'],['M','',''],['L','',''],['XL','','']]
 box.innerHTML='<strong>Size chart</strong><small>Select a cell to edit or paste from Excel. Add units to column headings.</small><div class="chartTools">'+['+ Row','+ Column','Delete row','Delete column','Clear chart'].map(t=>'<button type="button">'+t+'</button>').join('')+'</div><div class="gridScroll"></div>'
 const pane=box.lastElementChild
 let row=1,col=1
 function draw(){
 pane.innerHTML='<table>'+grid.map((line,i)=>'<tr>'+line.map((v,j)=>'<td><input aria-label="Row '+(i+1)+' column '+(j+1)+'" maxlength="90" value="'+esc(v)+'"></td>').join('')+'</tr>').join('')+'</table>'
 }
 const locate=e=>{col=e.target.closest('td').cellIndex;row=e.target.closest('tr').rowIndex}
 pane.addEventListener('focusin',locate)
 pane.oninput=e=>{locate(e);grid[row][col]=e.target.value}
 pane.onpaste=e=>{
 locate(e)
 const text=e.clipboardData.getData('text/plain').replaceAll('\r','').replace(/\n+$/,'')
 if(!/[\t\n]/.test(text))return
 e.preventDefault()
 const cells=text.split('\n').map(x=>x.split('\t'))
 if(cells.length+row>40||cells.some(x=>x.length+col>16||x.some(y=>y.length>90)))return alert('Maximum 40 rows, 16 columns and 90 characters per cell.')
 const width=Math.max(grid[0].length,...cells.map(x=>x.length+col))
 while(grid.length<row+cells.length)grid.push([])
 grid.forEach(x=>{while(x.length<width)x.push('')})
 cells.forEach((line,i)=>line.forEach((v,j)=>grid[row+i][col+j]=v.trim()))
 draw()
 }
 box.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
 if(k===0&&grid.length<40)grid.push(grid[0].map(()=>''))
 if(k===1&&grid[0].length<16)grid.forEach(r=>r.push(''))
 if(k===2&&grid.length>2&&confirm('Delete row '+(row+1)+'?'))grid.splice(row,1)
 if(k===3&&grid[0].length>2&&confirm('Delete column '+(col+1)+'?'))grid.forEach(r=>r.splice(col,1))
 if(k===4&&confirm('Clear this size chart?'))grid=[['',''],['','']]
 row=Math.min(row,grid.length-1);col=Math.min(col,grid[0].length-1);draw()
 })
 draw()
 return ()=>grid.slice(1).some(r=>r.slice(1).some(x=>x.trim()))?grid.map(r=>r.map(x=>x.trim())):null
}
