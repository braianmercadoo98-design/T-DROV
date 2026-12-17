/* T DROV V35 motion layer — resilient to dynamically replaced search results. */
(()=>{'use strict';
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const seen=new WeakSet();
 const enhance=root=>{
  const targets=[];
  if(root instanceof Element&&root.matches('.product-card,.v35-principle,.commerce-visual-card'))targets.push(root);
  if(root.querySelectorAll)targets.push(...root.querySelectorAll('.product-card,.v35-principle,.commerce-visual-card'));
  targets.forEach(card=>{
   if(seen.has(card))return;seen.add(card);
   if(!reduce&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){card.classList.add('v35-fov');card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();if(!r.width||!r.height)return;const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.setProperty('--v35-px',`${x*100}%`);card.style.setProperty('--v35-py',`${y*100}%`)});card.addEventListener('pointerleave',()=>{card.style.removeProperty('--v35-px');card.style.removeProperty('--v35-py')})}
  });
 };
 const revealTargets=['.section-heading','.product-card','.category-tile','.intel-card','.commerce-visual-card','.affiliate-readiness','.compare-copy','.compare-visual','.steps>div','.v35-principle','.final-cta'];
 const reveal=root=>{if(reduce)return;const nodes=[];if(root instanceof Element&&root.matches(revealTargets.join(',')))nodes.push(root);if(root.querySelectorAll)nodes.push(...root.querySelectorAll(revealTargets.join(',')));nodes.forEach((el,i)=>{if(el.classList.contains('v35-reveal'))return;el.classList.add('v35-reveal');if(el.classList.contains('product-card')||el.classList.contains('v35-principle'))el.style.transitionDelay=`${(i%5)*45}ms`;if(observer)observer.observe(el)})};
 let observer=null;
 if(!reduce&&'IntersectionObserver'in window){observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('v35-visible');observer.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -24px 0px'})}
 const apply=root=>{enhance(root);reveal(root)};
 apply(document);
 const grid=document.getElementById('productGrid');
 if(grid&&'MutationObserver'in window){const mutations=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)apply(node)})));mutations.observe(grid,{childList:true,subtree:true})}
 const loader=document.getElementById('loader');if(loader){document.body.classList.add('v35-motion-ready');const skip=document.getElementById('introSkip');skip?.addEventListener('click',()=>loader.classList.add('v35-exit'),{once:true})}
})();
