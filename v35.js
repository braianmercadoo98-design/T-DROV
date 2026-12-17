/* T DROV V35 motion and presentation layer — no external runtime dependencies. */
(()=>{'use strict';
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const revealTargets=['.section-heading','.product-card','.category-tile','.intel-card','.commerce-visual-card','.affiliate-readiness','.compare-copy','.compare-visual','.steps>div','.v35-principle','.final-cta'];
 const nodes=document.querySelectorAll(revealTargets.join(','));
 if(!reduce&&'IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('v35-visible');io.unobserve(entry.target)}})},{threshold:.12,rootMargin:'0px 0px -35px 0px'});nodes.forEach((el,i)=>{el.classList.add('v35-reveal');if(el.classList.contains('product-card')||el.classList.contains('v35-principle'))el.style.transitionDelay=`${(i%5)*65}ms`;io.observe(el)})}else nodes.forEach(el=>el.classList.add('v35-visible'));
 if(!reduce&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){document.querySelectorAll('.product-card,.v35-principle,.commerce-visual-card').forEach(card=>{card.classList.add('v35-fov');card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.setProperty('--v35-px',`${x*100}%`);card.style.setProperty('--v35-py',`${y*100}%`)});card.addEventListener('pointerleave',()=>{card.style.removeProperty('--v35-px');card.style.removeProperty('--v35-py')})})}
 const loader=document.getElementById('loader');if(loader){document.body.classList.add('v35-motion-ready');const skip=document.getElementById('introSkip');skip?.addEventListener('click',()=>loader.classList.add('v35-exit'),{once:true})}
})();
