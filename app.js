const $ = (id) => document.getElementById(id);
const main = document.querySelector("main");
const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const money = (value) => value.toLocaleString("en-US") + " MMK";
const uid = () => crypto.randomUUID().slice(0, 8).toUpperCase();
const categoryFor=x=>({'Short Pant':'Shorts',Tee:'Tshirt','Long Pant':'Pant',Longpant:'Pant'})[x]||x
const categories = [
  "New Arrival",
  "Best Seller",
  "Tshirt",
  "Hoodie",
  "Pant",
  "Shorts",
  "Accessory",
  "Sweatshirt",
  "All",
];
const sizes=["Medium","Large","X Large"];
let db, state, clock, toastTimer;
const product = (id) => state.products.find((p) => p.id === id);
const collection = (id) => state.collections.find((c) => c.id === id);
const scheduled = c => Boolean(c.tentative) || c.drop > Date.now();
const upcoming = p => scheduled(collection(p.collection));
const sizeName = (p, i) => (p.stock.length === 1 ? "Free Size" : sizes[i]);
const full = (p) => p.name + " (" + p.colour + ")";
const saved = () => (state.fav);
const total = () =>
  state.cart.reduce((sum, line) => sum + product(line.id).price * line.qty, 0);
const available = (p, i) =>
  p.stock[i] -
  (state.cart.find((l) => l.id === p.id && l.size === i)?.qty || 0);
function toast(message) {
  $("toast").textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 2400);
}
function save(){try{localStorage.wsc=JSON.stringify({fav:state.fav,cart:state.cart})}catch{}header()}
function header() {
  $("bag").querySelector("sup").textContent =
    state.cart.reduce((sum, line) => sum + line.qty, 0) || "";
  $("bag").querySelector("span").textContent = money(total());
  $("saved").classList.toggle("active", location.hash === "#fav");
}
function menu(open) {
  $("nav").classList.toggle("open", open);
  $("burger").setAttribute("aria-expanded", open);
}
$("burger").onclick = () => menu(!$("nav").classList.contains("open"));
$("categories").innerHTML = categories
  .map((name, i) => '<a href="#shop/' + i + '">' + name + "</a>")
  .join("");
document.addEventListener("click", (e) => {
  if (!e.target.closest("header") || e.target.closest("a")) menu(false);
  if (e.target.closest("#categories a")) document.activeElement.blur();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
history.scrollRestoration = "manual";
let previous = location.hash,
  positions = Object.create(null);
window.onhashchange = () => {
  if(!state)return;
  positions[previous] = [
    scrollY,
    document.querySelector(".snap")?.scrollTop || 0,
  ];
  previous = location.hash;
  render();
  const [y, inside] = positions[previous] || [0, 0];
  scrollTo(0, y);
  if (document.querySelector(".snap"))
    document.querySelector(".snap").scrollTop = inside;
};
function like(p) {
  return `<button class="like" aria-label="Save ${esc(full(p))}" data-like="${p.id}" aria-pressed="${saved().includes(p.id)}"><svg><use href="#heart"/></svg></button>`;
}
function grid(products) {
  return (
    '<div class="grid">' +
    products
      .map((p) => {
        const price = upcoming(p)
          ? "Coming Soon"
          : p.stock.some(Boolean)
            ? money(p.price)
            : '<span class="red">Sold Out</span>';
        return `<article class="tile"><a href="#product/${p.id}"><div class="pictures"><img decoding="async" loading="lazy" src="${p.photos[0]}" alt="${esc(full(p))}">${p.photos[1] ? '<img loading="lazy" decoding="async" fetchpriority="low" src="'+esc(p.photos[1])+'" alt="">' : ''}</div><div class="caption">${esc(p.name)}<br>${price}</div></a>${like(p)}</article>`;
      })
      .join("") +
    "</div>"
  );
}
function campaign(c, home = false) {
  return `<div class="hero"><img ${home ? 'fetchpriority="high"' : 'loading="lazy"'} src="${c.photo}" alt="${esc(c.name)}">${home ? '<div id="clock"></div>' : ""}<a class="link" href="#collection/${c.id}">${home ? (scheduled(c) ? "Explore" : "Shop Now") : esc(c.name) + " - View Products"}</a></div>`;
}
function tick() {
  const changed=false;
  if (changed) save();
  if (clock && clock <= Date.now()) {
    if (/^#(staff|checkout|profile|track)/.test(location.hash)) { clock = Infinity; return; }
    render();
    return;
  }
  if (!$("clock")) return;
  if (collection(state.featured).tentative) {
    if($("clock").textContent==="Coming Soon")return;
    $("clock").textContent = "Coming Soon";
    return;
  }
  let seconds = Math.ceil(
    (collection(state.featured).drop - Date.now()) / 1000,
  );
  if (seconds <= 0) {
    $("clock").remove();
    return;
  }
  $("clock").innerHTML = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map(
      (x, i) =>
        "<span>" +
        String(x).padStart(2, "0") +
        "<small>" +
        ["DAYS", "HOURS", "MINUTES", "SECONDS"][i] +
        "</small></span>",
    )
    .join(":");
}
function render() {
  header();
  menu(false);
  $("drawer").close();
  let [page, id] = location.hash.slice(1).split("/");
  clock = Math.min(
    ...state.collections.map((c) => c.drop).filter((d) => d > Date.now()),
  );
  const list = state.products.filter((p) => !p.draft);
  switch (page) {
    case "shop": {
      const cat = categories[id] || "All";
      const matches = list.filter(
        (p) =>
          cat === "All" ||
          cat === categoryFor(p.category) ||
          (cat === "Best Seller" && p.best) ||
          (cat === "New Arrival" && p.collection === state.featured),
      );
      main.innerHTML = matches.length
        ? grid(matches)
        : '<p class="end">No pieces available here yet. <a href="#campaigns">Explore collections</a></p>';
      break;
    }
    case "fav":
      main.innerHTML = grid(list.filter((p) => saved().includes(p.id))) || "";
      if (!main.querySelector(".tile"))
        main.innerHTML =
          '<div class="end">No saved pieces yet. <a href="#shop">Shop</a></div>';
      break;
    case "about":
      main.innerHTML = `<div class="about">About Wild Soul Club©<br>Bold Print, Street Identity<p>Wild Soul Club was founded in Myanmar in February 2022 by Alyx Hlaing and Austin. From the start, we focused on making quality streetwear at a price people could afford.</p><p>Over time, a distinct WSC style took shape. Bold graphics became our signature, paired with clean silhouettes and a sport influence. Today, Alyx Hlaing leads the brand’s creative direction, bringing that identity to each new collection.</p><p>Tap Explore to discover Wild Soul Club’s collections.</p><a class="btn black" href="#campaigns">Explore</a></div>`;
      break;
    case "campaigns":
      main.innerHTML =
        '<div class="snap">' +
        state.collections.filter(c=>c.id!=="now"||list.some(p=>p.collection==="now")).map((c) => campaign(c)).join("") +
        "</div>";
      break;
    case "collection": {
      const c = collection(id) || collection(state.featured);
      main.innerHTML =
        grid(list.filter((p) => p.collection === c.id)) +
        `<div class="end"><img src="wsc-mark.webp" alt="WSC"><p>${esc(c.name)}</p><p>${esc(c.description)}</p>Wild Soul Club© — Bold Print, Street Identity.</div>`;
      break;
    }
    case "product":
      if (product(id) && !product(id).draft) detail(product(id));
      else main.innerHTML = '<a href="#shop">View shop</a>';
      break;
    case "checkout":
      checkout();
      break;
    case "profile":
      profile();
      break;
    case "track":
      profile();
      break;
    default:
      main.innerHTML =
        campaign(collection(state.featured), true) +
        grid(list) +
        '<div class="end">Bold Print, Street Identity<br><a href="#about">About us</a> · <a href="/privacy.html">Privacy</a></div>';
      tick();
  }
}
main.addEventListener("click", (event) => {
  const button = event.target.closest("[data-like]");
  if (!button) return;
  const id = button.dataset.like,
    list = saved(),
    i = list.indexOf(id);
  if (i < 0) list.push(id);
  else list.splice(i, 1);
  save();
  button.setAttribute("aria-pressed", i < 0);
  if (location.hash === "#fav") render();
});
function stepper(n = 1) {
  return `<span class="qty"><button type="button" aria-label="Decrease">−</button><span>${n}</span><button type="button" aria-label="Increase">+</button></span>`;
}
function sizeTable(rows){
 if(!rows)return ''
 return '<div class="measure"><table aria-label="Size chart">'+rows.map((r,i)=>'<tr>'+r.map((x,j)=>{const tag=i&&j?'td':'th';return '<'+tag+(tag==='th'?' scope="'+(i?'row':'col')+'"':'')+'>'+esc(x)+'</'+tag+'>'}).join('')+'</tr>').join('')+'</table></div>'
}
function detail(p) {
  let size = null,
    qty = 1;
  const photos = p.photos;
  main.innerHTML = `<div class="detail"><div class="gallery">${photos.map((photo, i) => `<div class="${i && !p.photos[1] ? "crop" : ""}"><img ${i ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'} class="${photo === "ref0.jpg" ? "model" : ""}" src="${photo}" alt="${esc(full(p))} · ${i + 1}"></div>`).join("")}</div>
 <div class="info"><div class="row"><h1>${esc(full(p))}</h1>${like(p)}</div><div id="price"></div>
 <div class="tabs" id="sizes">${p.stock.map((_, i) => `<button class="btn" aria-pressed="false">${sizeName(p, i)}</button>`).join("")}</div>
 ${stepper()}<div id="action"></div>
 <details><summary>Product Details</summary><p>${esc(p.details || p.name + " · " + p.colour)}</p></details>
 <details><summary>Size Chart</summary>${sizeTable(p.grid)}${p.grid&&(!p.chart||p.chart==='Contact us for sizing')?'':('<p>'+esc(p.chart||(p.stock.length===1?'Free Size':'Contact us for sizing'))+'</p>')}</details>
 <details><summary>Shipping</summary><p>Pay the delivery fee directly to the courier on arrival. Where offered, COD is available in Yangon and Mandalay with a 10,000 MMK deposit per order.</p></details></div></div>`;
  const step = main.querySelector(".qty");
  if(photos.length===1)main.querySelector(".gallery").style.gridTemplateColumns="1fr"
  Array.from($("sizes").children).forEach((b,i)=>{if(!upcoming(p)&&!p.stock[i]){b.style.textDecoration="line-through";b.setAttribute('aria-label',sizeName(p,i)+' sold out, notify me')}})
  function update() {
    const soon = upcoming(p),
      out = size === null ? !p.stock.some(Boolean) : !p.stock[size];
    $("price").textContent = soon
      ? "Coming Soon"
      : out
        ? "Sold Out"
        : money(p.price);
    $("price").classList.toggle("red", out && !soon);
    step.hidden = soon || out;
    step.children[1].textContent = qty;
    step.firstChild.disabled = qty === 1;
    step.lastChild.disabled = size === null || qty >= available(p, size);
    $("action").innerHTML =
      '<button class="btn black wide" id="buy">' +
      (soon || out ? "Notify Me" : "Add to Cart") +
      "</button>";
    $("buy").onclick = () => {
      if (size === null) return toast("Choose a size first");
      if(soon || out){
        if(!state.user){location.hash="profile";return}
        api('wait',{id:p.id,size}).then(()=>toast("Added to waiting list"))
        return
      }
      if (qty > available(p, size)) return toast("No more units available");
      const line = state.cart.find((l) => l.id === p.id && l.size === size);
      if (line) line.qty += qty;
      else state.cart.push({ id: p.id, size, qty });
      save();
      qty = 1;
      update();
      toast("Added to cart");
    };
  }
  Array.from($("sizes").children).forEach(
    (button, i) =>
      (button.onclick = () => {
        size = i;
        qty = 1;
        for (const b of $("sizes").children)
          b.setAttribute("aria-pressed", b === button);
        update();
      }),
  );
  step.firstChild.onclick = () => {
    qty--;
    update();
  };
  step.lastChild.onclick = () => {
    qty++;
    update();
  };
  update();
}
const drawer = $("drawer");
$("bag").onclick = () => {
  menu(false);
  if(!state)return;
  drawCart();
  drawer.showModal();
};
function drawCart() {
  drawer.innerHTML = `<div class="row"><strong>Shopping cart</strong><button id="close">× Close</button></div><div class="lines">${
    state.cart
      .map((l) => {
        const p = product(l.id);
        return `<div class="line"><img src="${p.photos[0]}" alt=""><div><strong>${esc(full(p))}</strong><p>${sizeName(p, l.size)} · ${money(p.price)}</p>${stepper(l.qty)}</div><button aria-label="Remove">×</button></div>`;
      })
      .join("") || "Your cart is empty."
  }</div><div><h3 class="row">Subtotal <span>${money(total())}</span></h3><button class="btn black wide" id="checkout" ${state.cart.length ? "" : "disabled"}>Checkout</button></div>`;
  $("close").onclick = () => drawer.close();
  $("checkout").onclick = () => {
    drawer.close();
    if (location.hash === "#checkout") render();
    else location.hash = "checkout";
  };
  drawer.querySelectorAll(".line").forEach((row, i) => {
    const l = state.cart[i],
      p = product(l.id);
    const [minus, plus, remove] = row.querySelectorAll("button");
    minus.disabled = l.qty <= 1;
    plus.disabled = available(p, l.size) <= 0;
    function change(delta) {
      if (delta) l.qty += delta;
      else state.cart.splice(i, 1);
      save();
      drawCart();
      if (location.hash === "#checkout") checkout();
    }
    minus.onclick = () => change(-1);
    plus.onclick = () => change(1);
    remove.onclick = () => change(0);
  });
}
function profile(){
 main.innerHTML='<section class="panel"><h1>My account</h1>'+(state.user?'<p>'+esc(state.user.email)+'</p><button class="btn" id="exit">Sign out</button><h2>Orders</h2>'+state.orders.map(o=>'<article><strong>'+esc(o.id)+' · '+esc(o.stage)+'</strong><p>'+money(o.total)+'</p>'+o.lines.map(l=>esc(l.name+' / '+l.colour+' / '+l.size+' × '+l.qty)).join('<br>')+(o.receipt?'<p><a download="receipt.jpg" href="'+o.receipt+'">Delivery receipt · '+esc(o.tracking)+'</a></p>':'')+(o.stage==='Review'?'<p>Stock unavailable. Your payment is under review. Please contact us.</p>':'')+'</article>').join(''):'<p>Sign in to register or check your orders.</p><div id="login"></div>')+'<p><a href="mailto:wildsoulclubofficial@gmail.com">Contact us</a> · <a href="/privacy.html">Privacy</a></p></section>'
 if(!state.user)login(state.client);else $('exit').onclick=logout
}
let checkSeq=0
async function checkout(){
 const seq=++checkSeq
 if(!state.user)return profile()
 main.innerHTML='<p class="end">Checking stock…</p>'
 let fresh
 try{fresh=await api('state')}catch{
 if(seq===checkSeq&&location.hash==='#checkout')main.innerHTML='<p class="end">Could not check stock. Please refresh before paying.</p>'
 return}
 if(seq!==checkSeq||location.hash!=='#checkout')return
 if(fresh.maintenance||state.cart.some(l=>{const p=fresh.products.find(x=>x.id===l.id);return !p||p.price!==product(l.id)?.price||scheduled(fresh.collections.find(x=>x.id===p.collection))||p.stock[l.size]<l.qty})){
 main.innerHTML='<p class="end">Availability or pricing changed. Please refresh and review your bag before paying. <a href="/">Back to store</a></p>';return}
 Object.assign(state,fresh)
 if(!state.user)return profile()
 if(state.cart.some(l=>product(l.id).stock[l.size]<l.qty)){main.innerHTML='<div class="end">Stock changed. Please update your bag.</div>';return}
 if(!state.checkout||!state.cart.length){main.innerHTML='<div class="end">Checkout is temporarily closed. <a href="mailto:wildsoulclubofficial@gmail.com">Contact WSC</a></div>';return}
 const cod=total()>10000&&state.cart.every(l=>product(l.id).cod)
 main.innerHTML='<form class="panel" id="pay"><h1>Checkout</h1><div>'+state.cart.map(l=>esc(full(product(l.id)))+' · '+sizeName(product(l.id),l.size)+' × '+l.qty).join('<br>')+'</div><p>Subtotal · '+money(total())+'</p><label>Full name<input name="customer" required></label><label>Phone<input type="tel" name="phone" required></label><label>City<select name="city"><option>Yangon</option><option>Mandalay</option><option>Other</option></select></label><label>Address including city and township<textarea required name="address"></textarea></label><label>Payment<select name="payment"><option value="Transfer">Full payment</option>'+(cod?'<option value="COD">COD · 10,000 MMK deposit</option>':'')+'</select></label><div id="due"></div><p>Pay delivery fees to the courier. Stock is confirmed at submission. If unavailable, we will review your transfer for a refund or exchange.</p><img width="230" src="'+state.qr+'" alt="Payment QR"><a download="WSC-MMQR" href="' +state.qr+ '">Save QR</a><label>Payment receipt<input type="file" name="slip" accept="image/*" required></label><button class="btn black">Submit order</button></form>'
 const f=$('pay'),ref=crypto.randomUUID()
 f.onchange=()=>{const m=f.elements.payment;if(cod){m.options[1].disabled=f.city.value==='Other';if(m.options[1].disabled)m.value='Transfer'}
 $('due').textContent=m.value==='COD'?'Transfer 10,000 MMK now · '+money(total()-10000)+' on delivery':'Transfer '+money(total())+' now'}
 f.onchange()
 f.onsubmit=async e=>{e.preventDefault();e.submitter.dataset.busy=1;e.submitter.disabled=true;const b=Object.fromEntries(new FormData(f));b.slip=await upload(b.slip);const result=await api('order',{...b,total:total(),lines:state.cart,ref});state.cart=[];save();main.innerHTML='<section class="panel"><h1>Order received</h1><strong>'+esc(result.id)+'</strong><p>Your payment is awaiting review. Please do not transfer again.</p><a href="#profile" id="myorders">Check order status</a></section>';$('myorders').onclick=e=>{e.preventDefault();history.replaceState(null,'','/#profile');location.reload()};scrollTo(0,0);const freshOrders=await api('state').catch(()=>null);if(freshOrders?.orders)state.orders=freshOrders.orders}
}
async function init(){
 const data=await api('state')
 if(data.maintenance){main.innerHTML='<div class="end">Wild Soul Club · We’ll be back soon.</div>';document.querySelector("header").hidden=true;return}
 let savedData={}
 try{savedData=JSON.parse(localStorage.wsc||'{}')||{}}catch{}
 state={...data,cart:Array.isArray(savedData.cart)?savedData.cart:[],fav:Array.isArray(savedData.fav)?savedData.fav:[]}
 for(const cat of new Set(data.products.map(x=>categoryFor(x.category))))if(cat&&cat!=='Tee'&&!categories.includes(cat))categories.splice(categories.length-1,0,cat)
 $('categories').innerHTML=categories.map((cat,i)=>'<a href="#shop/'+i+'">'+esc(cat)+'</a>').join('')
 state.cart=state.cart.filter(l=>l&&product(l.id)&&!upcoming(product(l.id))&&Number.isInteger(l.size)&&Number.isSafeInteger(l.qty)&&l.qty>0&&product(l.id).stock[l.size]>=l.qty)
 render();setInterval(tick,1000)
}
init().catch(()=>main.innerHTML='<p class="end">The shop is temporarily unavailable. Please refresh.</p>')
