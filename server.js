/** T DROV Corporation — search API foundation (Node.js 20+) */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);
const { Pool } = require('pg');
const ROOT = __dirname;
// Tiny .env reader (no third-party dependency).
try { for (const line of fs.readFileSync(path.join(ROOT,'.env'),'utf8').split(/\r?\n/)) { const m=line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/); if(m && !process.env[m[1]]) process.env[m[1]]=m[2].replace(/^['"]|['"]$/g,''); } } catch {}
const PORT = Number(process.env.PORT || 3000);
const TOKEN = process.env.MELI_ACCESS_TOKEN || '';
const SERPAPI_KEY = process.env.SERPAPI_API_KEY || '';
const pool = process.env.DATABASE_URL ? new Pool({connectionString:process.env.DATABASE_URL, ssl:process.env.DATABASE_URL.includes('localhost')?false:{rejectUnauthorized:false}, max:5, idleTimeoutMillis:30000, connectionTimeoutMillis:10000}) : null;
let dbReady = false;
async function initDatabase(){ if(!pool) return; await pool.query(`CREATE TABLE IF NOT EXISTS users(id BIGSERIAL PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,password_hash TEXT NOT NULL,password_salt TEXT NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()); CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires_at TIMESTAMPTZ NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()); CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at); CREATE TABLE IF NOT EXISTS favorites(user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,product_id TEXT NOT NULL,product JSONB NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),PRIMARY KEY(user_id,product_id)); CREATE TABLE IF NOT EXISTS search_history(id BIGSERIAL PRIMARY KEY,user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,query TEXT NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()); CREATE INDEX IF NOT EXISTS history_user_idx ON search_history(user_id,created_at DESC); CREATE TABLE IF NOT EXISTS price_alerts(id BIGSERIAL PRIMARY KEY,user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,product_id TEXT NOT NULL,product_name TEXT NOT NULL,target_price NUMERIC(14,2) NOT NULL,currency TEXT NOT NULL,source_url TEXT NOT NULL DEFAULT '',active BOOLEAN NOT NULL DEFAULT TRUE,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());`); dbReady=true; }
function dbStatus(){return Boolean(pool&&dbReady)}
function cookieMap(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=').map(decodeURIComponent)).filter(x=>x.length===2));}
function tokenHash(t){return crypto.createHash('sha256').update(t).digest('hex')}
function setSessionCookie(res,token){res.setHeader('Set-Cookie',`tdrov_session=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`)}
function clearSessionCookie(res){res.setHeader('Set-Cookie','tdrov_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0')}
async function currentUser(req){if(!dbStatus())return null;const t=cookieMap(req).tdrov_session;if(!t)return null;const r=await pool.query('SELECT u.id,u.email,u.name FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW()',[tokenHash(t)]);return r.rows[0]||null}
async function readBody(req){return await new Promise((resolve,reject)=>{let raw='';req.on('data',c=>{raw+=c;if(raw.length>100000){reject(new Error('Request too large'));req.destroy();}});req.on('end',()=>{try{resolve(raw?JSON.parse(raw):{})}catch{reject(new Error('Invalid JSON'))}});req.on('error',reject)})}
function requireDb(res){if(!dbStatus()){send(res,503,{error:pool?'La base de datos todavía se está inicializando. Intentá nuevamente.':'Falta configurar DATABASE_URL en Render para habilitar cuentas y datos persistentes.'});return false}return true}
async function requireUser(req,res){const u=await currentUser(req);if(!u)send(res,401,{error:'Iniciá sesión para continuar.'});return u;}
const GOOGLE_MARKETS = new Set(['ar','us','gb','de','fr','es','it','br','mx','ca','au','jp','in','nl','se','ch','pl','kr','sg']);
const MARKET_CURRENCY = {ar:'ARS',us:'USD',gb:'GBP',de:'EUR',fr:'EUR',es:'EUR',it:'EUR',br:'BRL',mx:'MXN',ca:'CAD',au:'AUD',jp:'JPY',in:'INR',nl:'EUR',se:'SEK',ch:'CHF',pl:'PLN',kr:'KRW',sg:'SGD'};
const MARKET_NAME = {ar:'Argentina',us:'United States',gb:'United Kingdom',de:'Germany',fr:'France',es:'Spain',it:'Italy',br:'Brazil',mx:'Mexico',ca:'Canada',au:'Australia',jp:'Japan',in:'India',nl:'Netherlands',se:'Sweden',ch:'Switzerland',pl:'Poland',kr:'South Korea',sg:'Singapore'};
let rateCache = { at: 0, data: null };
const SITES = new Set(['MLA','MLB','MLM','MLC','MCO','MLU','MPE','MEC','MLV']);
const SITE_NAMES = {MLA:'Argentina',MLB:'Brasil',MLM:'México',MLC:'Chile',MCO:'Colombia',MLU:'Uruguay',MPE:'Perú',MEC:'Ecuador',MLV:'Venezuela'};
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.webp':'image/webp'};
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));}
function normalize(item,site){return {id:`meli-${item.id}`,live:true,source:'Mercado Libre',sourceId:item.id,name:item.title||'Product',description:item.title||'',image:(item.thumbnail||'').replace(/^http:\/\//,'https://'),price:Number(item.price)||0,currency:item.currency_id||'—',site,market: SITE_NAMES[site]||site,category:item.category_id||'Other',type:`MERCADO LIBRE / ${site}`,tag:item.shipping?.free_shipping?'FREE SHIPPING':'LIVE LISTING',seller:item.seller?.nickname||'Seller information unavailable',condition:item.condition||'unknown',permalink:item.permalink||'',available:item.available_quantity??null,markets:[],keywords:''};}
async function searchMercadoLibre(q,site,limit){const url=new URL(`https://api.mercadolibre.com/sites/${site}/search`);url.searchParams.set('q',q);url.searchParams.set('limit',String(limit));const headers={'Accept':'application/json'};if(TOKEN)headers.Authorization=`Bearer ${TOKEN}`;const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);try{const response=await fetch(url,{headers,signal:controller.signal});if(!response.ok){const detail=response.status===401||response.status===403?'La fuente requiere autorización o la aplicación no tiene permisos. Configurá MELI_ACCESS_TOKEN según las condiciones de Mercado Libre.':`Mercado Libre respondió HTTP ${response.status}.`;const err=new Error(detail);err.status=502;throw err;}const data=await response.json();return {items:(data.results||[]).map(x=>normalize(x,site)),paging:data.paging||{},source:'Mercado Libre',site,updatedAt:new Date().toISOString(),live:true};}finally{clearTimeout(timer);}}

function safeHttpUrl(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.toString():'';}catch{return ''}}
function normalizeShopping(item,gl,index){
 const price=Number(item.extracted_price)||0;
 const link=safeHttpUrl(item.link)||safeHttpUrl(item.product_link)||'';
 const image=safeHttpUrl(item.thumbnail)||safeHttpUrl(item.serpapi_thumbnail)||'';
 return {id:`google-shopping-${item.product_id||index}-${gl}`,live:true,source:'Google Shopping',sourceId:item.product_id||'',name:item.title||'Product listing',description:[item.snippet,item.delivery].filter(Boolean).join(' · '),image,price,currency:MARKET_CURRENCY[gl]||'USD',site:gl.toUpperCase(),market:MARKET_NAME[gl]||gl.toUpperCase(),category:'Other',type:`GOOGLE SHOPPING / ${(item.source||'RETAILER').toUpperCase()}`,tag:'LIVE SHOPPING RESULT',seller:item.source||'Retailer',condition:item.second_hand_condition||'Not specified',permalink:link,available:null,markets:[],keywords:'',rating:Number(item.rating)||null,reviews:Number(item.reviews)||null,priceText:item.price||'',shipping:item.delivery||'',shippingPrice:Number(item.shipping_extracted)||null,totalPrice:Number(item.extracted_total)||null,installment:item.installment||'',oldPrice:item.extracted_old_price||item.old_price||null,productId:item.product_id||'',multipleSources:Array.isArray(item.multiple_sources)?item.multiple_sources:[],attributes:Array.isArray(item.product_attributes)?item.product_attributes:[]};
}
async function searchGoogleShopping(q,gl){
 if(!SERPAPI_KEY) {const e=new Error('Falta configurar SERPAPI_API_KEY en Render. La búsqueda internacional todavía no está conectada.');e.status=503;throw e;}
 const u=new URL('https://serpapi.com/search.json');u.searchParams.set('engine','google_shopping');u.searchParams.set('q',q);u.searchParams.set('gl',gl);u.searchParams.set('hl',({ar:'es',br:'pt',es:'es',mx:'es',fr:'fr',de:'de',it:'it',nl:'nl',se:'sv',ch:'de',pl:'pl',kr:'ko',jp:'ja',in:'en',gb:'en',us:'en',ca:'en',au:'en',sg:'en'})[gl]||'en');u.searchParams.set('api_key',SERPAPI_KEY);
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),18000);
 try{const r=await fetch(u,{headers:{Accept:'application/json'},signal:controller.signal});const raw=await r.json().catch(()=>({}));if(!r.ok||raw.error){const e=new Error(raw.error||`Proveedor de búsqueda respondió HTTP ${r.status}.`);e.status=r.status===429?429:502;throw e;}const rows=Array.isArray(raw.shopping_results)?raw.shopping_results:[];return {items:rows.map((x,i)=>normalizeShopping(x,gl,i)).filter(x=>x.name&&x.price>0),searchInformation:raw.search_metadata||{},source:'Google Shopping',market:MARKET_NAME[gl]||gl,live:true};}finally{clearTimeout(timer);}
}

const server=http.createServer(async(req,res)=>{const url=new URL(req.url,'http://localhost');
 if(req.method==='GET'&&url.pathname==='/api/health')return send(res,200,{ok:true,service:'T DROV Global Product Search',version:'1.9.0',database:dbStatus()?'connected':(pool?'initializing':'needs_database_url'),providers:[{id:'google-shopping',status:SERPAPI_KEY?'configured':'needs_api_key',keyConfigured:Boolean(SERPAPI_KEY)},{id:'mercadolibre',status:TOKEN?'configured':'optional_not_configured',tokenConfigured:Boolean(TOKEN)},{id:'exchange-rates',status:'on_demand'},{id:'ebay',status:'future_integration'},{id:'amazon',status:'future_integration'}]});
 if(url.pathname.startsWith('/api/auth/') || url.pathname.startsWith('/api/account/')){
  if(!requireDb(res))return;
  try{
   if(req.method==='POST'&&url.pathname==='/api/auth/register'){
    const b=await readBody(req),email=String(b.email||'').trim().toLowerCase(),name=String(b.name||'').trim().slice(0,60),password=String(b.password||'');
    if(!/^\S+@\S+\.\S+$/.test(email)||email.length>180)return send(res,400,{error:'Ingresá un email válido.'});if(name.length<2)return send(res,400,{error:'El nombre debe tener al menos 2 caracteres.'});if(password.length<10||password.length>128)return send(res,400,{error:'La contraseña debe tener entre 10 y 128 caracteres.'});
    const salt=crypto.randomBytes(16).toString('hex'),hash=(await scrypt(password,salt,64)).toString('hex');let u;try{const r=await pool.query('INSERT INTO users(email,name,password_hash,password_salt) VALUES($1,$2,$3,$4) RETURNING id,email,name',[email,name,hash,salt]);u=r.rows[0]}catch(e){if(e.code==='23505')return send(res,409,{error:'Ese email ya tiene una cuenta. Iniciá sesión.'});throw e;}
    const token=crypto.randomBytes(32).toString('base64url');await pool.query("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+INTERVAL '30 days')",[tokenHash(token),u.id]);setSessionCookie(res,token);return send(res,201,{user:u});
   }
   if(req.method==='POST'&&url.pathname==='/api/auth/login'){
    const b=await readBody(req),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');const r=await pool.query('SELECT id,email,name,password_hash,password_salt FROM users WHERE email=$1',[email]);const u=r.rows[0];if(!u)return send(res,401,{error:'Email o contraseña incorrectos.'});const hash=await scrypt(password,u.password_salt,64);if(!crypto.timingSafeEqual(hash,Buffer.from(u.password_hash,'hex')))return send(res,401,{error:'Email o contraseña incorrectos.'});const token=crypto.randomBytes(32).toString('base64url');await pool.query("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,NOW()+INTERVAL '30 days')",[tokenHash(token),u.id]);setSessionCookie(res,token);return send(res,200,{user:{id:u.id,email:u.email,name:u.name}});
   }
   if(req.method==='POST'&&url.pathname==='/api/auth/logout'){const t=cookieMap(req).tdrov_session;if(t)await pool.query('DELETE FROM sessions WHERE token_hash=$1',[tokenHash(t)]);clearSessionCookie(res);return send(res,200,{ok:true});}
   if(req.method==='GET'&&url.pathname==='/api/account/me'){const u=await currentUser(req);return send(res,200,{user:u||null});}
   const user=await requireUser(req,res);if(!user)return;
   if(req.method==='GET'&&url.pathname==='/api/account/favorites'){const r=await pool.query('SELECT product_id,product,created_at FROM favorites WHERE user_id=$1 ORDER BY created_at DESC',[user.id]);return send(res,200,{items:r.rows});}
   if(req.method==='POST'&&url.pathname==='/api/account/favorites'){const b=await readBody(req),id=String(b.product?.id||'').slice(0,180);if(!id)return send(res,400,{error:'Producto inválido.'});await pool.query('INSERT INTO favorites(user_id,product_id,product) VALUES($1,$2,$3) ON CONFLICT(user_id,product_id) DO UPDATE SET product=EXCLUDED.product',[user.id,id,JSON.stringify(b.product).slice(0,30000)]);return send(res,201,{ok:true});}
   if(req.method==='DELETE'&&url.pathname.startsWith('/api/account/favorites/')){const id=decodeURIComponent(url.pathname.split('/').pop());await pool.query('DELETE FROM favorites WHERE user_id=$1 AND product_id=$2',[user.id,id]);return send(res,200,{ok:true});}
   if(req.method==='GET'&&url.pathname==='/api/account/history'){const r=await pool.query('SELECT query,created_at FROM search_history WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30',[user.id]);return send(res,200,{items:r.rows});}
   if(req.method==='POST'&&url.pathname==='/api/account/history'){const b=await readBody(req),q=String(b.query||'').trim().slice(0,120);if(q.length>=2){await pool.query('INSERT INTO search_history(user_id,query) VALUES($1,$2)',[user.id,q]);await pool.query('DELETE FROM search_history WHERE user_id=$1 AND id NOT IN (SELECT id FROM search_history WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50)',[user.id]);}return send(res,201,{ok:true});}
   if(req.method==='GET'&&url.pathname==='/api/account/alerts'){const r=await pool.query('SELECT id,product_id,product_name,target_price,currency,source_url,active,created_at FROM price_alerts WHERE user_id=$1 ORDER BY created_at DESC',[user.id]);return send(res,200,{items:r.rows});}
   if(req.method==='POST'&&url.pathname==='/api/account/alerts'){const b=await readBody(req),name=String(b.productName||'').trim().slice(0,180),id=String(b.productId||'').slice(0,180),price=Number(b.targetPrice),currency=String(b.currency||'USD').slice(0,5),source=safeHttpUrl(b.sourceUrl||'');if(!name||!id||!Number.isFinite(price)||price<=0||price>1e12)return send(res,400,{error:'Completá un producto y un precio objetivo válido.'});const r=await pool.query('INSERT INTO price_alerts(user_id,product_id,product_name,target_price,currency,source_url) VALUES($1,$2,$3,$4,$5,$6) RETURNING id',[user.id,id,name,price,currency,source]);return send(res,201,{ok:true,id:r.rows[0].id,notice:'Alerta guardada. En esta versión queda registrada en tu cuenta; la comprobación automática y los avisos se activarán en una versión posterior.'});}
   if(req.method==='DELETE'&&url.pathname.startsWith('/api/account/alerts/')){await pool.query('DELETE FROM price_alerts WHERE user_id=$1 AND id=$2',[user.id,url.pathname.split('/').pop()]);return send(res,200,{ok:true});}
   return send(res,404,{error:'Endpoint no encontrado.'});
  }catch(e){console.error('Account API:',e);return send(res,500,{error:'No se pudo completar la operación de cuenta.'});}
 }
 if(req.method==='GET'&&url.pathname==='/api/rates'){
  try{
   if(rateCache.data && Date.now()-rateCache.at < 30*60*1000) return send(res,200,rateCache.data);
   const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),9000);
   try{const r=await fetch('https://api.frankfurter.dev/v2/rates?base=USD',{signal:controller.signal,headers:{'Accept':'application/json'}});if(!r.ok)throw new Error(`Currency provider HTTP ${r.status}`);const raw=await r.json();if(!Array.isArray(raw))throw new Error('Currency rates unavailable');const rates={USD:1},rateDates={};for(const row of raw){if(row.quote&&Number(row.rate)>0){rates[row.quote]=Number(row.rate);rateDates[row.quote]=row.date;}}const updatedAt=raw.map(x=>x.date).filter(Boolean).sort().at(-1)||new Date().toISOString().slice(0,10);rateCache={at:Date.now(),data:{base:'USD',rates,rateDates,updatedAt,provider:'Frankfurter · reference rates',indicative:true,disclaimer:'Reference exchange rates, not a guaranteed card, bank or cash conversion rate.'}};return send(res,200,rateCache.data);}finally{clearTimeout(timer);}
  }catch(e){if(rateCache.data)return send(res,200,{...rateCache.data,stale:true,disclaimer:'Showing previously cached reference rates because the FX provider is temporarily unavailable. '+rateCache.data.disclaimer});return send(res,502,{error:'No se pudieron obtener tipos de cambio. La comparación seguirá mostrando los precios originales.',detail:e.name==='AbortError'?'Timeout':e.message});}
 }
 if(req.method==='GET'&&url.pathname==='/api/global-search'){
  const q=(url.searchParams.get('q')||'').trim();const single=(url.searchParams.get('gl')||'us').toLowerCase();
  const requested=(url.searchParams.get('markets')||single).split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  const markets=[...new Set(requested)].filter(x=>GOOGLE_MARKETS.has(x)).slice(0,4);
  if(q.length<2)return send(res,400,{error:'Escribí al menos 2 caracteres para buscar.'});if(q.length>120)return send(res,400,{error:'La búsqueda es demasiado larga.'});if(!markets.length)return send(res,400,{error:'Seleccioná al menos un mercado habilitado.'});
  try{
   const settled=await Promise.allSettled(markets.map(gl=>searchGoogleShopping(q,gl)));
   const successful=settled.filter(x=>x.status==='fulfilled').map(x=>x.value);
   const failures=settled.map((x,i)=>x.status==='rejected'?{market:MARKET_NAME[markets[i]]||markets[i],error:x.reason?.message||'Market unavailable',status:x.reason?.status||502}:null).filter(Boolean);
   if(!successful.length){const e=new Error(failures[0]?.error||'No se pudo consultar ningún mercado.');e.status=failures.some(x=>x.status===503)?503:failures.some(x=>x.status===429)?429:502;throw e;}
   let items=successful.flatMap(x=>x.items);let localMarket=null;
   if(markets.includes('ar')&&TOKEN){try{const local=await searchMercadoLibre(q,'MLA',8);items=items.concat(local.items);localMarket='MLA';}catch(e){console.warn('Optional Mercado Libre source unavailable:',e.message);}}
   const seen=new Set();items=items.filter(x=>{const k=(x.source+'|'+(x.sourceId||x.name)+'|'+x.price+'|'+x.currency).toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});
   return send(res,200,{items,source:'Google Shopping'+(localMarket?' + Mercado Libre':''),global:true,markets:successful.map(x=>x.market),marketsRequested:markets.map(x=>MARKET_NAME[x]||x),marketsWithResults:[...new Set(items.map(x=>x.market))],failures,sources:[{id:'google-shopping',count:successful.reduce((n,x)=>n+x.items.length,0)},{id:'mercadolibre',count:localMarket?items.filter(x=>x.source==='Mercado Libre').length:0}],updatedAt:new Date().toISOString(),live:true,searchCount:successful.length,notice:'Resultados de mercados seleccionados. La disponibilidad, el precio final, el envío y los impuestos deben confirmarse en la tienda.'});
  }catch(e){return send(res,e.status||502,{error:e.name==='AbortError'?'La búsqueda internacional tardó demasiado. Intentá nuevamente.':(e.message||'No se pudo consultar Google Shopping.'),source:'Google Shopping'});}
 }
 if(req.method==='GET'&&url.pathname==='/api/search'){
  const q=(url.searchParams.get('q')||'').trim();const site=(url.searchParams.get('site')||'MLA').toUpperCase();const limit=Math.min(40,Math.max(1,Number(url.searchParams.get('limit')||24)));
  if(q.length<2)return send(res,400,{error:'Escribí al menos 2 caracteres para buscar.'});if(q.length>120)return send(res,400,{error:'La búsqueda es demasiado larga.'});if(!SITES.has(site))return send(res,400,{error:'Región no habilitada.'});
  try{return send(res,200,await searchMercadoLibre(q,site,limit));}catch(e){return send(res,e.status||502,{error:e.name==='AbortError'?'La búsqueda tardó demasiado. Intentá nuevamente.':(e.message||'No se pudo consultar la fuente.'),source:'Mercado Libre'});}
 }
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end('Method not allowed');}
 let pathname=decodeURIComponent(url.pathname);if(pathname==='/')pathname='/index.html';const file=path.resolve(ROOT,'.'+pathname);if(!file.startsWith(ROOT+path.sep)&&file!==path.join(ROOT,'index.html')){res.writeHead(403);return res.end('Forbidden');}
 fs.readFile(file,(err,body)=>{if(err){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Not found');}res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});res.end(req.method==='HEAD'?undefined:body);});
});
server.listen(PORT,()=>{console.log(`T DROV running at http://localhost:${PORT}`);initDatabase().then(()=>console.log(dbReady?'T DROV database connected':'DATABASE_URL not set; account features are disabled')).catch(e=>console.error('Database initialization failed:',e.message));});
