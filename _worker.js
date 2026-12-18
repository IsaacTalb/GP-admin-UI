const nextOwner="incoming-owner@example.invalid",oldOwner="previous-owner@example.invalid",adminHost="admin.example.invalid"
const uuid=()=>crypto.randomUUID(),json=JSON.stringify,enc=s=>new TextEncoder().encode(s)
const initial={featured:"winter",collections:[{id:"winter",name:"After Rain Winter",drop:0,tentative:"2027-01-15",photo:"/canva-0.jpg",description:"The next chapter of After Rain."},{id:"now",name:"Available now",photo:"/canva-0.jpg",drop:0,description:"Shop current pieces."}],products:[],staff:[],checkout:false,maintenance:false,qr:""}
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"strict-origin-when-cross-origin"}
function ok(data,cookie){return Response.json(data,{headers:cookie!==undefined?{...headers,"Set-Cookie":"__Host-wsc="+cookie+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+(cookie?28800:0)}:headers})}
function test(c,m="Check the required fields"){if(!c)throw Response.json({error:m},{status:400,headers})}
function str(x,n=150){test(typeof x==="string"&&x.trim()&&x.length<=n);return x.trim()}
function decode(s){return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),x=>x.charCodeAt(0))}
async function verify(jwt,client){
 const [h,p,s,...more]=str(jwt,5000).split("."),parse=x=>JSON.parse(new TextDecoder().decode(decode(x))),a=parse(h),b=parse(p)
 test(!more.length&&client.endsWith(".apps.googleusercontent.com")&&a.alg==="RS256"&&b.aud===client&&["https://accounts.google.com","accounts.google.com"].includes(b.iss)&&b.exp>Date.now()/1000&&b.iat<Date.now()/1000+90&&b.email_verified===true&&b.sub,"Invalid sign-in")
 const keys=(await (await fetch("https://www.googleapis.com/oauth2/v3/certs",{cf:{cacheTtl:1800,cacheEverything:true}})).json()).keys
 const k=keys.find(k=>k.kid===a.kid);test(k)
 const key=await crypto.subtle.importKey("jwk",k,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"])
 test(await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode(s),enc(h+"."+p)))
 return {email:str(b.email).toLowerCase(),sub:b.sub}
}
const opening=[{"sku":"WSC-LJK-BLU","name":"WSC Legacy Jakcet","category":"Jacket","colour":"Blue","stock":[0,0,0,0],"free":false},{"sku":"WSC-LJK-RED","name":"WSC Legacy Jakcet","category":"Jacket","colour":"Red","stock":[0,0,0,0],"free":false},{"sku":"WSC-Ch8-BRW","name":"WSC Chapter 8","category":"Tee","colour":"Brown","stock":[3,0,2,0],"free":false},{"sku":"WSC-Ch8-RED","name":"WSC Chapter 8","category":"Tee","colour":"Red","stock":[3,0,0,0],"free":false},{"sku":"WSC-PH-BLK","name":"WSC Python Hoodie","category":"Hoodie","colour":"Black","stock":[0,0,0,0],"free":false},{"sku":"WSC-RJ-BLK","name":"WSC Raining Jacket","category":"Jacket","colour":"Black","stock":[0,0,16,0],"free":false},{"sku":"WSC-LP-BLK","name":"WSC Raining Long Pant","category":"Long Pant","colour":"Black","stock":[0,1,1,0],"free":false},{"sku":"WSC-SP-BLK","name":"WSC Raining Short Pant","category":"Short Pant","colour":"Black","stock":[0,0,0,0],"free":false},{"sku":"WSC-SLP-BLK","name":"WSC Standard Long Pant","category":"Long Pant","colour":"Black","stock":[0,0,0,0],"free":false},{"sku":"WSC-WISP-BLK","name":"WSC WISP Tee","category":"Tee","colour":"Black","stock":[0,1,0,0],"free":false},{"sku":"WSC-WISP-GRY","name":"WSC WISP Tee","category":"Tee","colour":"Grey","stock":[0,0,0,0],"free":false},{"sku":"WSC-WISP-WHT","name":"WSC WISP Tee","category":"Tee","colour":"White","stock":[0,0,2,0],"free":false},{"sku":"WSC-ROOT-BRW","name":"WSC The Root","category":"Tee","colour":"Brown","stock":[0,0,0,0],"free":false},{"sku":"WSC-CLAS-BLK","name":"WSC Classic Tee","category":"Tee","colour":"Black","stock":[0,0,0,0],"free":false},{"sku":"WSC-2yr-WHT","name":"WSC 2yrs Anni Tee","category":"Tee","colour":"White","stock":[0,9,34,0],"free":false},{"sku":"WSC-2yr-BLK","name":"WSC 2yrs Anni Tee","category":"Tee","colour":"Black","stock":[0,3,24,0],"free":false},{"sku":"WSC-2yr-CRE","name":"WSC 2yrs Anni Tee","category":"Tee","colour":"Cream","stock":[0,0,12,0],"free":false},{"sku":"WSC-GAS-BLK","name":"WSC Gas Station","category":"Tee","colour":"Black","stock":[1,0,0,0],"free":false},{"sku":"WSC-1yr-CRE","name":"WSC 1yr Anni Tee","category":"Tee","colour":"Cream","stock":[3,2,4,0],"free":false},{"sku":"WSC-1yr-WHT","name":"WSC 1yr Anni Tee","category":"Tee","colour":"White","stock":[0,2,2,0],"free":false},{"sku":"WSC-W&C-BLK","name":"WSC Wood & Charcoal","category":"Tee","colour":"Black","stock":[0,0,0,0],"free":false},{"sku":"WSC-W&C-WHT","name":"WSC Wood & Charcoal","category":"Tee","colour":"White","stock":[0,0,0,0],"free":false},{"sku":"WSC-BRAV-GRE","name":"WSC Brave Culture","category":"Tee","colour":"Green","stock":[0,0,9,0],"free":false},{"sku":"WSC-BRAV-CRE","name":"WSC Brave Culture","category":"Tee","colour":"Cream","stock":[0,0,0,0],"free":false},{"sku":"WSC-BEEF-WHT","name":"WSC The Beef","category":"Tee","colour":"White","stock":[0,0,0,0],"free":false},{"sku":"WSC-NSP-BLK","name":"WSC Nylon Short Pant","category":"Short Pant","colour":"Black","stock":[0,0,0,0],"free":false},{"sku":"WSC-SS-WHT","name":"Standard Shirt","category":"Shirt","colour":"White","stock":[0,0,0,0],"free":false},{"sku":"WSC-SS-BLK","name":"Standard Shirt","category":"Shirt","colour":"Black","stock":[0,0,0,0],"free":false},{"sku":"WSC-LJKV2-BLU","name":"WSC Legacy Jakcet V2","category":"Jacket","colour":"Blue","stock":[0,0,0,0],"free":false},{"sku":"WSC-LJKV2-Red","name":"WSC Legacy Jakcet V2","category":"Jacket","colour":"Red","stock":[0,0,0,0],"free":false},{"sku":"WSC-SPV2-BLK","name":"Raining Short Pant V2","category":"Short Pant","colour":"Black","stock":[0,0,10,0],"free":false},{"sku":"WSC-ACT-BLK","name":"Archive","category":"Tee","colour":"Black","stock":[0,27,0,0],"free":false},{"sku":"WSC-ACT-WHT","name":"Archive","category":"Tee","colour":"White","stock":[0,24,1,0],"free":false},{"sku":"WSC-3YJ-GRN","name":"Jersey","category":"Tee","colour":"Green","stock":[0,0,0,0],"free":false},{"sku":"WSC-3YJ-BLU","name":"Jersey","category":"Tee","colour":"Blue","stock":[0,0,0,0],"free":false},{"sku":"WSC-3YJ-BLK","name":"Jersey","category":"Tee","colour":"Black","stock":[0,0,1,0],"free":false},{"sku":"WSC-RLPV2-BLK","name":"Raining Longpant V2","category":"Longpant","colour":"Black","stock":[1,0,0,0],"free":false},{"sku":"WSC-NYJK-BLK","name":"Nylon Jacket","category":"Jacket","colour":"Black","stock":[0,0,1,0],"free":false},{"sku":"WSC-NYJK-NVY","name":"Nylon Jacket","category":"Jacket","colour":"Navy","stock":[0,0,0,0],"free":false},{"sku":"WSC-NYLP-BLK","name":"Nylon Long Pant","category":"Long Pant","colour":"Black","stock":[0,3,3,0],"free":false},{"sku":"WSC-NYLP-NVY","name":"Nylon Long Pant","category":"Long Pant","colour":"Navy","stock":[0,25,15,0],"free":false},{"sku":"WSC-BRAVE-PINK","name":"WSC Brave Culture","category":"Tee","colour":"Pink","stock":[0,0,4,0],"free":false},{"sku":"WSC-STARS-BLK","name":"After Rain Tee","category":"Tee","colour":"Black","stock":[13,22,7,0],"free":false},{"sku":"WSC-STARS-BLU","name":"After Rain Tee","category":"Tee","colour":"Blue","stock":[15,29,8,0],"free":false},{"sku":"WSC-LGT-BLK","name":"Logo Tee","category":"Tee","colour":"Black","stock":[0,1,1,0],"free":false},{"sku":"WSC-LGT-BLU","name":"Logo Tee","category":"Tee","colour":"Blue","stock":[0,1,1,0],"free":false}]
initial.products=opening.map(({stock,...p},i)=>({...p,id:'wsc-'+i,price:0,collection:'now',draft:true,photos:[]}))
const masterPrices={"WSC-LJK-BLU":56000,"WSC-LJK-RED":56000,"WSC-Ch8-BRW":45000,"WSC-Ch8-RED":45000,"WSC-PH-BLK":89500,"WSC-RJ-BLK":58500,"WSC-LP-BLK":44500,"WSC-SP-BLK":28000,"WSC-SLP-BLK":62000,"WSC-WISP-BLK":60000,"WSC-WISP-GRY":60000,"WSC-WISP-WHT":60000,"WSC-ROOT-BRW":45000,"WSC-CLAS-BLK":45000,"WSC-2yr-WHT":58000,"WSC-2yr-BLK":58000,"WSC-2yr-CRE":58000,"WSC-GAS-BLK":45000,"WSC-1yr-CRE":45000,"WSC-1yr-WHT":45000,"WSC-W&C-BLK":44500,"WSC-W&C-WHT":44500,"WSC-BRAV-GRE":45000,"WSC-BRAV-CRE":45000,"WSC-BEEF-WHT":45000,"WSC-NSP-BLK":28000,"WSC-SS-WHT":58000,"WSC-SS-BLK":58000,"WSC-LJKV2-BLU":62000,"WSC-LJKV2-Red":62000,"WSC-SPV2-BLK":35000,"WSC-ACT-BLK":65000,"WSC-ACT-WHT":65000,"WSC-3YJ-GRN":75000,"WSC-3YJ-BLU":75000,"WSC-3YJ-BLK":75000,"WSC-RLPV2-BLK":52000,"WSC-NYJK-BLK":78000,"WSC-NYJK-NVY":78000,"WSC-NYLP-BLK":57000,"WSC-NYLP-NVY":57000,"WSC-BRAVE-PINK":45000,"WSC-STARS-BLK":78000,"WSC-STARS-BLU":78000}

const balances=opening.flatMap(p=>p.stock.map((n,i)=>[p.sku,['M','L','XL','Free'][i],n]))
const ddl=[
"CREATE TABLE IF NOT EXISTS ws_link(id INTEGER PRIMARY KEY,hash TEXT,version INTEGER DEFAULT 0,synced INTEGER)",
"CREATE TABLE IF NOT EXISTS ws_synced(id TEXT PRIMARY KEY,stage TEXT)",

"CREATE TABLE IF NOT EXISTS ws_config(id INTEGER PRIMARY KEY,rev INTEGER,data TEXT)",
"CREATE TABLE IF NOT EXISTS ws_users(sub TEXT PRIMARY KEY,email TEXT,joined INTEGER)",
"CREATE TABLE IF NOT EXISTS ws_sessions(id TEXT PRIMARY KEY,sub TEXT,host TEXT,until INTEGER)",
"CREATE TABLE IF NOT EXISTS ws_orders(id TEXT PRIMARY KEY,ref TEXT UNIQUE,creator TEXT,stage TEXT,until INTEGER,created INTEGER,body TEXT)",
"CREATE TABLE IF NOT EXISTS ws_stock(sku TEXT,size TEXT,qty INTEGER CHECK(qty>=0),PRIMARY KEY(sku,size))",
"CREATE TABLE IF NOT EXISTS ws_lines(id TEXT,sku TEXT,size TEXT,n INTEGER CHECK(n>0),PRIMARY KEY(id,sku,size),FOREIGN KEY(sku,size) REFERENCES ws_stock(sku,size))",
"CREATE TABLE IF NOT EXISTS ws_media(id TEXT PRIMARY KEY,sub TEXT,public INTEGER,img BLOB)",
"CREATE TABLE IF NOT EXISTS ws_sales(id TEXT PRIMARY KEY,sold INTEGER)",
"CREATE TABLE IF NOT EXISTS ws_wait(sub TEXT,sku TEXT,size TEXT,PRIMARY KEY(sub,sku,size))",
"CREATE TABLE IF NOT EXISTS ws_seen(sku TEXT,size TEXT,n INTEGER,version INTEGER,observed INTEGER,PRIMARY KEY(sku,size))",
"CREATE INDEX IF NOT EXISTS ws_qty_idx ON ws_lines(sku,size)",
"CREATE INDEX IF NOT EXISTS ws_exp_idx ON ws_orders(stage,until)",
"CREATE INDEX IF NOT EXISTS ws_my_idx ON ws_orders(creator,created)",
"CREATE INDEX IF NOT EXISTS ws_media_idx ON ws_media(sub)",
"CREATE TRIGGER IF NOT EXISTS ws_new AFTER INSERT ON ws_orders BEGIN UPDATE ws_link SET version=version+1; END",
"CREATE TRIGGER IF NOT EXISTS ws_changed AFTER UPDATE ON ws_orders BEGIN UPDATE ws_link SET version=version+1; END",
"CREATE VIEW IF NOT EXISTS ws_free AS SELECT s.*,qty-coalesce((SELECT SUM(n) FROM ws_lines l JOIN ws_orders o ON o.id=l.id WHERE l.sku=s.sku AND l.size=s.size AND stage NOT IN ('Cancelled','Expired','Review','Rejected')),0) AS free FROM ws_stock s",
"CREATE TRIGGER IF NOT EXISTS ws_check BEFORE INSERT ON ws_lines WHEN (SELECT stage FROM ws_orders WHERE id=NEW.id)!='Review' BEGIN SELECT RAISE(ABORT,'stock short') WHERE NEW.n>coalesce((SELECT free FROM ws_free WHERE sku=NEW.sku AND size=NEW.size),0); END",
"CREATE TRIGGER IF NOT EXISTS ws_post AFTER UPDATE OF stage ON ws_orders WHEN NEW.stage IN ('Shipped','Picked Up') BEGIN INSERT INTO ws_sales VALUES(NEW.id,unixepoch()); END"
]
let ready
async function api(r,e,u,admin){
 test(e.DB,"Database connection pending")
 const client=e.GOOGLE_CLIENT_ID||"",db=e.DB,q=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql),all=async(...a)=>(await q(...a).all()).results
 if(!ready)ready=db.batch([...ddl.map(s=>q(s)),q("INSERT OR IGNORE INTO ws_link(id,hash) VALUES(1,?)","cf43c0814d9f2b8498770aaf512eafae0b6c796dfe6c2fab384578aa8e429696"),q("INSERT OR IGNORE INTO ws_stock SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]') FROM json_each(?) WHERE NOT EXISTS(SELECT 1 FROM ws_config)",json(balances)),q("INSERT OR IGNORE INTO ws_config VALUES(1,0,?)",json(initial))]).catch(err=>{ready=null;throw err})
 await ready
 const action=u.pathname.slice(5),now=Date.now(),sid=r.headers.get("Cookie")?.match(/(?:^|; *)__Host-wsc=([a-f0-9-]+)/)?.[1]||""
 const post=r.method==="POST"
 const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc(s))),n=>n.toString(16).padStart(2,'0')).join("")
 if(admin&&action==='bridge'&&post){
 const auth=r.headers.get('Authorization')||''
 test(auth.length>60&&await q("SELECT id FROM ws_link WHERE id=1 AND hash=?",await digest(auth)).first(),"Not authorised")
 const message=await r.json()
 await q("UPDATE ws_orders SET stage='Expired' WHERE stage='Pending' AND until<=?",now).run()
 const version=await q("SELECT version FROM ws_link WHERE id=1").first()
 if(!message.ack){
 const entries=await all("SELECT o.* FROM ws_orders o LEFT JOIN ws_synced s ON o.id=s.id WHERE s.stage IS NULL OR s.stage<>o.stage ORDER BY o.created LIMIT 25")
 return ok({...version,orders:entries.map(x=>{const {staff,phone,city,address,slip,...data}=JSON.parse(x.body);return {...data,created:x.created,until:x.until,stage:x.stage,id:x.id}})})
 }
 const actions=message.ack.map(([id,stage])=>q("INSERT OR REPLACE INTO ws_synced SELECT id,stage FROM ws_orders WHERE id=? AND stage=?",id,stage))
 test(message.rows.length>0&&message.rows.length<1000)
 const keys=new Set(),counts=[]
 for(const [key,...ns] of message.rows){
 test(key&&!keys.has(key)&&ns.length===4&&ns.every(n=>Number.isSafeInteger(n)&&n>=0));keys.add(key)
 ns.forEach((n,i)=>counts.push([key,["M","L","XL","Free"][i],n]))
 }
 if(message.master){
 const cfg=await q("SELECT * FROM ws_config WHERE id=1").first(),c=JSON.parse(cfg.data),prices={},known=new Set(c.products.map(p=>p.sku.toUpperCase()))
 let changed=false
 for(const [sku,name,category,colour,price] of message.master){
 if(!keys.has(sku.toUpperCase()))continue
 if(Number.isSafeInteger(price)&&price>0)prices[sku]=price
 if(!known.has(sku.toUpperCase())&&name&&category&&colour){
 known.add(sku.toUpperCase());changed=true
 const levels=message.rows.find(row=>row[0]===sku.toUpperCase()).slice(1)
 c.products.push({id:uuid(),sku:str(sku),name:str(name),category:str(category),colour:str(colour),price:0,free:!!levels[3]&&!levels.slice(0,3).some(Boolean),collection:"now",draft:true,photos:[]})
 actions.push(q("INSERT OR IGNORE INTO ws_stock SELECT ?,json_extract(value,'$[1]'),json_extract(value,'$[2]') FROM json_each(?) WHERE json_extract(value,'$[0]')=?",sku,json(counts),sku.toUpperCase()))
 }
 }
 if(changed||json(prices)!==json(c.posPrices||masterPrices)){
 c.posPrices=prices;actions.push(q("UPDATE ws_config SET data=?,rev=rev+1 WHERE id=1 AND rev=?",json(c),cfg.rev))
 }
 }
 const guard="(SELECT version FROM ws_link WHERE id=1)=? AND NOT EXISTS(SELECT 1 FROM ws_orders o LEFT JOIN ws_synced s ON o.id=s.id WHERE s.stage IS NULL OR s.stage<>o.stage)"
 actions.push(q("WITH input AS (SELECT json_extract(value,'$[0]') k,json_extract(value,'$[1]') size,json_extract(value,'$[2]') n FROM json_each(?)) UPDATE ws_stock AS s SET qty=s.qty+input.n-f.free FROM input JOIN ws_free f ON upper(f.sku)=input.k AND f.size=input.size WHERE s.sku=f.sku AND s.size=f.size AND (input.n<f.free OR (input.n>f.free AND (NOT EXISTS(SELECT 1 FROM ws_lines WHERE sku=f.sku AND size=f.size) OR (EXISTS(SELECT 1 FROM ws_seen t WHERE t.sku=input.k AND t.size=input.size AND t.n=input.n AND t.version=(SELECT version FROM ws_link WHERE id=1) AND t.observed BETWEEN ? AND ?) AND NOT EXISTS(SELECT 1 FROM ws_lines l JOIN ws_orders o ON o.id=l.id WHERE l.sku=f.sku AND l.size=f.size AND o.stage NOT IN ('Expired','Cancelled','Rejected','Review','Picked Up','Shipped')))))) AND "+guard,json(counts),now-900000,now-120000,message.version))
 actions.push(q("INSERT OR REPLACE INTO ws_seen SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),?,? FROM json_each(?) WHERE "+guard,message.version,now,json(counts),message.version))
 actions.push(q("UPDATE ws_link SET synced=? WHERE id=1 AND "+guard,now,message.version))
 await db.batch(actions);return ok({})
 }
 test(post?r.headers.get("Origin")===u.origin&&r.headers.get("Content-Type")==="application/json":r.method==="GET"&&["state","image"].includes(action),"Invalid request")
 if(action==="logout"){await q("DELETE FROM ws_sessions WHERE id=?",sid).run();return ok({},'')}
 const cfg=await q("SELECT * FROM ws_config WHERE id=1").first(),c=JSON.parse(cfg.data)
 c.qr=c.qr||"/mmqr.webp"
 const owner=c.ownerMoved?nextOwner:oldOwner
 const roleFor=user=>!admin||!user?"":user.email===(c.ownerMoved?nextOwner:oldOwner)?"Owner":c.staff.find(x=>x.email===user.email)?.role||""
 const user=sid?await q("SELECT sub,email FROM ws_users JOIN ws_sessions USING(sub) WHERE id=? AND host=? AND until>?",sid,u.hostname,now).first():null
 if(admin&&action==="state"&&user?.email===nextOwner&&!c.ownerMoved){
 c.ownerMoved=true;c.staff=c.staff.filter(x=>![oldOwner,nextOwner].includes(x.email));c.staff.push({email:oldOwner,role:"Admin"})
 const moved=await q("UPDATE ws_config SET data=?,rev=rev+1 WHERE id=1 AND rev=?",json(c),cfg.rev).run()
 test(moved.meta.changes,"Refresh to complete owner sign-in");cfg.rev++
 }
 const role=roleFor(user),boss=role==="Owner",sale=boss||role==="Admin"||role==="Sales",keep=boss||role==="Stock Keeper"
 if(action==="image"){
 const m=await q("SELECT * FROM ws_media WHERE id=?",u.searchParams.get("id")||"").first()
 test(m&&(m.public||user&&(!admin||role)&&(sale||user.sub===m.sub||await q("SELECT id FROM ws_orders WHERE (creator=? OR ?=1) AND json_extract(body,'$.receipt')=?",user.sub,+keep,u.pathname+u.search).first())),"Image unavailable")
 return new Response(new Uint8Array(m.img),{headers:{...headers,"Content-Type":"image/jpeg","Cross-Origin-Resource-Policy":"same-origin","Cache-Control":m.public?"public,max-age=86400":"private,no-store"}})
 }
 if(action==="state"&&admin&&!role)return ok({client,user,role})
 if(action==="state"&&c.maintenance&&user?.email!==owner&&!admin)return ok({maintenance:true,client})
 if(post)test(Number(r.headers.get("content-length"))<1400000)
 const b=post?await r.json():{}
 if(action==="login"){
 const who=await verify(b.jwt,client);test(!admin||roleFor(who)||who.email===nextOwner,"Ask the owner for staff access.")
 const id=uuid()
 await db.batch([q("INSERT INTO ws_users VALUES(?,?,?) ON CONFLICT(sub) DO UPDATE SET email=excluded.email",who.sub,who.email,now),q("DELETE FROM ws_sessions WHERE until<? OR id=?",now,sid),q("INSERT INTO ws_sessions VALUES(?,?,?,?)",id,who.sub,u.hostname,now+28800000)])
 return ok({},id)
 }
 if(admin)test(role,"Staff access required")
 if(action!=="state")test(user&&(!c.maintenance||admin),"Please sign in")
 if(action==="upload"){
 test(!b.public||boss);test(b.img?.startsWith("data:image/jpeg;base64,"))
 test(b.public||role||c.checkout);test((await q("SELECT count(*) AS n FROM ws_media WHERE sub=?",user.sub).first()).n<(role?5000:60),"Upload limit reached");const bytes=decode(b.img.split(",")[1]);test(bytes.length<950000&&bytes[0]===255&&bytes[1]===216)
 const id=uuid();await q("INSERT INTO ws_media VALUES(?,?,?,?)",id,user.sub,+!!b.public,bytes.buffer).run()
 return ok({path:"/api/image?id="+id})
 }
 const media=async(path,pub)=>{test(typeof path==="string"&&/^\/api\/image\?id=[a-f0-9-]{36}$/.test(path)&&await q("SELECT id FROM ws_media WHERE id=? AND public=? AND sub=?",path.split("=")[1],+pub,user.sub).first(),"Upload the photo first");return path}
 const save=async()=>{test(b.rev===cfg.rev,"Refresh and try again");const a=await q("UPDATE ws_config SET data=?,rev=rev+1 WHERE id=1 AND rev=?",json(c),cfg.rev).run();test(a.meta.changes,"Refresh and try again");return ok({})}
 if(["settings","team","product","campaign","stock"].includes(action)){
 test(boss,"Owner access required")
 if(action==="settings"){if(b.checkout)test((await q("SELECT synced FROM ws_link").first())?.synced>now-1200000,"Connect Google Sheets first");if(b.qr)c.qr=await media(b.qr,true);c.maintenance=!!b.maintenance;c.checkout=!!b.checkout;test(!c.checkout||c.qr,"Add a payment QR first")}
 if(action==="team"){const email=str(b.email).toLowerCase();test(/^[a-z0-9.+_-]+@gmail\.com$/.test(email)&&email!==owner&&email!==nextOwner);c.staff=c.staff.filter(x=>x.email!==email);if(["Admin","Sales","Stock Keeper"].includes(b.role))c.staff.push({email,role:b.role})}
 if(action==="campaign"){
 let a=c.collections.find(x=>x.id===b.id)
 if(!a){a={id:uuid()};c.collections.push(a)}
 a.name=str(b.name);a.description=str(b.description,2000);a.drop=b.date&&b.time?Date.parse(b.date+"T"+b.time+":00+06:30"):0
 test(Number.isFinite(a.drop));a.tentative=b.date&&!b.time?str(b.date,10):""
 if(b.photo)a.photo=await media(b.photo,true);test(a.photo,"Choose a campaign photo")
 if(Number.isInteger(b.position)){c.collections=c.collections.filter(x=>x.id!==a.id);c.collections.splice(Math.max(0,b.position-1),0,a)}
 if(b.featured){c.featured=a.id;c.collections=[a,...c.collections.filter(x=>x.id!==a.id)]}
 }
 if(action==="product"){
 const p=c.products.find(x=>x.id===b.id);test(p&&c.collections.some(x=>x.id===b.collection))
 if(b.photos?.length){test(b.photos.length<=6);p.photos=await Promise.all(b.photos.map(x=>media(x.replace(/&v=8$/,''),true)))}
 if(b.saleEnabled!==undefined){
 const sale=b.saleEnabled?b.salePrice:null
 test(!b.saleEnabled||(Number.isSafeInteger(sale)&&sale>0&&sale<b.price),"Sale price must be lower than original price")
 p.salePrice=sale
 }
 if(p.salePrice)test(p.salePrice<b.price,"Check the discount price")
 if(b.grid!==undefined){
 const g=b.grid
 test(g===null||(Array.isArray(g)&&g.length>=2&&g.length<=40&&Array.isArray(g[0])&&g[0].length>=2&&g[0].length<=16&&g.every(r=>Array.isArray(r)&&r.length===g[0].length&&r.every(v=>typeof v==="string"&&v.length<=90))),"Check the size chart")
 p.grid=g
 }
 Object.assign(p,{name:str(b.name),price:b.price,collection:b.collection,category:str(b.category),draft:!b.publish,cod:!!b.cod,best:!!b.best,details:str(b.details||b.name,2000),chart:str(b.chart||"Contact us for sizing",1500)})
 test(Number.isSafeInteger(p.price)&&p.price>0&&p.price<1e9&&(p.draft||p.photos.length),"Set a price and photo")
 }
 return save()
 }
 const expire=()=>q("UPDATE ws_orders SET stage='Expired' WHERE stage='Pending' AND until<=?",now)
 if(action==="order"||action==="state"&&await q("SELECT id FROM ws_orders WHERE stage='Pending' AND until<=? LIMIT 1",now).first())await expire().run()
 const stock=await all("SELECT * FROM ws_free")
 const products=c.products.filter(p=>admin||!p.draft).map(p=>({...p,price:admin?p.price:(p.salePrice||p.price),salePrice:admin?p.salePrice:undefined,photos:p.photos.map(path=>path+'&v=8'),posPrice:sale?(c.posPrices||masterPrices)[p.sku]:undefined,stock:(p.free?["Free"]:["M","L","XL"]).map(size=>stock.find(x=>x.sku===p.sku&&x.size===size)?.free||0)}))
 if(action==="state"){
 const health=await q("SELECT synced FROM ws_link").first()
 const active=!!health?.synced&&now-health.synced<1200000
 const orders=user?await all("SELECT * FROM ws_orders "+(sale?"":keep?"WHERE stage IN ('Payment Approved','COD','Credit','Consignment','Cashdown') AND coalesce(json_extract(body,'$.pickup'),0)=0":"WHERE creator=?")+" ORDER BY created DESC LIMIT 200",...(!role?[user.sub]:[])):[]
 return ok({...c,ownerMoved:undefined,qr:role==="Stock Keeper"?undefined:c.qr,waitlist:boss?await all("SELECT sku,size,count(*) AS n FROM ws_wait GROUP BY sku,size"):undefined,posPrices:undefined,maintenance:admin?c.maintenance:false,checkout:admin?c.checkout:c.checkout&&active,sync:boss?health:null,products:role==="Stock Keeper"?[]:products,staff:boss?c.staff:undefined,client,user,role,rev:cfg.rev,orders:orders.map(o=>{let data=JSON.parse(o.body);if(role==="Stock Keeper"){
 const {customer,phone,address,city,payment,channel,lines}=data
 return {id:o.id,stage:o.stage,customer,phone,address,city,payment,channel,lines:lines.map(({sku,name,colour,size,qty})=>({sku,name,colour,size,qty})),collect:payment==="COD"?data.total-(data.deposit||0):0}
 }if(!sale){delete data.slip;delete data.staff;delete data.approver}return {...data,id:o.id,created:o.created,stage:o.stage,until:o.until}})})
 }
 if(action==="wait"){let p=products.find(p=>p.id===b.id);test(p&&Number.isInteger(b.size)&&p.stock[b.size]!=null);await q("INSERT OR IGNORE INTO ws_wait VALUES(?,?,?)",user.sub,p.sku,b.size).run();return ok({})}
 if(action==="order"){
 test(admin?sale:c.checkout&&c.qr,"Checkout is closed")
 test((await q("SELECT synced FROM ws_link").first())?.synced>now-1200000,"Waiting for a fresh stock sync. Please contact WSC.")
 test(Array.isArray(b.lines)&&b.lines.length&&b.lines.length<=30)
 let sum=0,short=false
 const lines=b.lines.map(l=>{
 const p=products.find(p=>p.id===l.id),a=c.collections.find(a=>a.id===p?.collection)
 const price=admin?p?.posPrice:p?.price;test(p&&price&&a&&(admin||!a.tentative&&a.drop<=now)&&Number.isInteger(l.qty)&&l.qty>0&&l.qty<=999&&Number.isInteger(l.size)&&p.stock[l.size]!=null,"Item unavailable")
 if(l.qty>p.stock[l.size])short=true
 if(b.payment==="COD"&&!admin)test(p.cod,"COD unavailable")
 sum+=l.qty*price;return {sku:p.sku,name:p.name,colour:p.colour,size:p.free?"Free":["M","L","XL"][l.size],qty:l.qty,price}
 })
 test(new Set(lines.map(l=>l.sku+'|'+l.size)).size===lines.length,"Merge duplicate sizes into one line")
 const discount=admin?Number(b.discount||0):0;test(discount>=0&&discount<100)
 sum=Math.round(sum*(100-discount)/100);test(sum>0&&sum===b.total,"Prices changed. Refresh your cart.")
 const customer=str(b.customer),phone=str(b.phone,32),city=str(b.city),address=str(b.address,600),payment=str(b.payment),pickup=admin&&!!b.pickup
 test(admin?["Transfer","Credit","Consignment","COD","Cashdown"].includes(payment):payment==="Transfer"||payment==="COD"&&["Yangon","Mandalay"].includes(city)&&sum>10000,"Payment method unavailable")
 const slip=admin?null:await media(b.slip,false)
 const body={shift:admin&&b.shift==="Night Shift"?"Night Shift":"Day Shift",approved:admin&&payment!=="Transfer"?now:null,customer,phone,city,address,payment,pickup,slip,lines,total:sum,discount,staff:admin?user.email:"Website",channel:admin?"POS":"Web",deposit:!admin&&payment==="COD"?10000:0,type:admin&&b.wholesale?"Wholesale":"Retail"}
 const id=(sum/1000)+"K-"+new Date(now+23400000).toISOString().slice(11,19).replaceAll(":","")+"-"+String(crypto.getRandomValues(new Uint32Array(1))[0]%1000).padStart(3,"0")
 const ref=user.sub+":"+str(b.ref,60)
 const existing=await q("SELECT id FROM ws_orders WHERE ref=?",ref).first();if(existing)return ok(existing)
 const add=async stage=>db.batch([q("INSERT INTO ws_orders VALUES(?,?,?,?,?,?,?)",id,ref,user.sub,stage,stage==="Pending"?now+172800000:null,now,json(body)),...lines.map(l=>q("INSERT INTO ws_lines VALUES(?,?,?,?)",id,l.sku,l.size,l.qty))])
 try{await add(admin?(payment==="Transfer"?"Pending":payment):short?"Review":"Payment Pending")}catch(err){if(!String(err).includes("stock short"))throw err;test(!admin,"Insufficient stock");await add("Review")}
 return ok({id})
 }
 if(action==="stage"){
 const o=await q("SELECT * FROM ws_orders WHERE id=?",str(b.id)).first();test(o)
 const d=JSON.parse(o.body),stage=b.stage
 if(["Payment Pending","Pending","Review"].includes(o.stage)){
 test(sale&&["Cancelled","Payment Approved","Rejected"].includes(stage))
 if(stage==="Payment Approved"){test(o.stage!=="Review"&&(!o.until||o.until>now));d.approver=user.email;d.approved=now}
 else d.reason=str(b.reason,500)
 }else{
 test(["Payment Approved","Credit","Consignment","COD","Cashdown"].includes(o.stage))
 if(stage==="Picked Up")test(sale&&d.pickup)
 else{test(keep&&!d.pickup&&stage==="Shipped");d.tracking=str(b.tracking);d.receipt=await media(b.receipt,false);if(b.gate)d.gatePhone=str(b.gatePhone,35)}
 d.completed=now
 }
 const a=await q("UPDATE ws_orders SET stage=?,body=? WHERE id=? AND stage=?",stage,json(d),o.id,o.stage).run();test(a.meta.changes,"Order changed, refresh");return ok({})
 }
 test(false)
}
export default {async fetch(r,e){
 const u=new URL(r.url),admin=u.hostname===adminHost
 if(u.hostname==="wildsoulclub.com"){u.hostname="www.wildsoulclub.com";return Response.redirect(u.href,302)}
 if(u.pathname.includes("_worker"))return new Response(null,{status:404});if(u.pathname.startsWith("/api/")){
 try{test(admin||u.hostname==="www.wildsoulclub.com","Use the official domain");return await api(r,e,u,admin)}catch(err){if(err instanceof Response)return err;return Response.json({error:"Could not complete request. Refresh to check status."},{status:503,headers})}
 }
 if(u.pathname==="/"&&admin)u.pathname="/admin"
 const a=await e.ASSETS.fetch(new Request(u,r));const res=new Response(a.body,a)
 if(res.headers.get("Content-Type")?.includes("text/html")){res.headers.set("Cache-Control","no-cache");res.headers.set("Content-Security-Policy","default-src 'self'; script-src 'self' https://accounts.google.com; style-src 'self' 'unsafe-inline' https://accounts.google.com; img-src 'self' data: blob: https://*.googleusercontent.com; connect-src 'self' https://accounts.google.com; frame-src https://accounts.google.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")}
 res.headers.set("X-Frame-Options","DENY");res.headers.set("X-Content-Type-Options","nosniff");res.headers.set("Referrer-Policy","strict-origin-when-cross-origin")
 return res
}}
