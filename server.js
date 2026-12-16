/** T DROV Corporation — search API foundation (Node.js 20+) */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const ROOT = __dirname;
// Tiny .env reader (no third-party dependency).
try { for (const line of fs.readFileSync(path.join(ROOT,'.env'),'utf8').split(/\r?\n/)) { const m=line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/); if(m && !process.env[m[1]]) process.env[m[1]]=m[2].replace(/^['"]|['"]$/g,''); } } catch {}
const PORT = Number(process.env.PORT || 3000);
const TOKEN = process.env.MELI_ACCESS_TOKEN || '';
const SERPAPI_KEY = process.env.SERPAPI_API_KEY || '';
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
 if(req.method==='GET'&&url.pathname==='/api/health')return send(res,200,{ok:true,service:'T DROV Global Product Search',version:'1.8.0',providers:[{id:'google-shopping',status:SERPAPI_KEY?'configured':'needs_api_key',keyConfigured:Boolean(SERPAPI_KEY)},{id:'mercadolibre',status:TOKEN?'configured':'optional_not_configured',tokenConfigured:Boolean(TOKEN)},{id:'exchange-rates',status:'on_demand'},{id:'ebay',status:'future_integration'},{id:'amazon',status:'future_integration'}]});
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
server.listen(PORT,()=>console.log(`T DROV running at http://localhost:${PORT}`));
