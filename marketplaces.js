/* V35.4 — truthful marketplace connection dashboard */
(()=>{'use strict';
 const root=document.getElementById('marketNetworkGrid');
 document.querySelectorAll('[data-discovery-query]').forEach(button=>button.addEventListener('click',()=>{const input=document.getElementById('searchInput'),search=document.getElementById('searchBtn');if(input&&search){input.value=button.dataset.discoveryQuery||'';search.click();document.getElementById('searchWrap')?.scrollIntoView({behavior:'smooth',block:'center'});}}));
 if(!root)return;
 const labels={connected:['Conectado','is-connected'],public_api_available:['API pública disponible','is-available'],credentials_configured:['Credenciales configuradas','is-pending'],developer_access_required:['Requiere acceso de desarrollador','is-pending'],program_eligibility_required:['Requiere elegibilidad del programa','is-pending'],platform_approval_required:['Requiere aprobación de plataforma','is-pending'],needs_configuration:['Falta configuración','is-offline']};
 const logos={'Google Shopping':'G','Mercado Libre':'M','eBay':'e','Amazon':'a','AliExpress':'A'};
 fetch('/api/marketplaces',{headers:{Accept:'application/json'},cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('status');return r.json()}).then(data=>{
  const items=Array.isArray(data.items)?data.items:[];if(!items.length)throw new Error('empty');
  root.innerHTML='';items.forEach(item=>{const state=labels[item.status]||['Estado no disponible','is-pending'];const card=document.createElement('article');card.className='market-node '+state[1];const icon=document.createElement('span');icon.className='market-node-icon';icon.textContent=logos[item.name]||'•';const copy=document.createElement('div');copy.className='market-node-copy';const name=document.createElement('b');name.textContent=item.name;const status=document.createElement('small');status.textContent=state[0];const detail=document.createElement('p');detail.textContent=item.detail||'';copy.append(name,status,detail);const dot=document.createElement('i');dot.className='market-node-dot';card.append(icon,copy,dot);root.append(card)});
 }).catch(()=>{root.querySelectorAll('.market-node small').forEach(x=>x.textContent='Estado temporalmente no disponible')});
})();
