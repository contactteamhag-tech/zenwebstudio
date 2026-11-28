/* ZenWeb Motion | No libraries, tracking or additional network calls. */
(() => {
  'use strict';
  const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
  const all=(selector,scope=document)=>Array.from(scope.querySelectorAll(selector));
  let teardown=()=>{};
  function start(){
    teardown();
    if(reduced.matches) return;
    const cleanup=[], timers=[]; let observer, raf=0;
    const on=(el,event,handler,options)=>{el.addEventListener(event,handler,options);cleanup.push(()=>el.removeEventListener(event,handler,options));};
    const later=(fn,ms)=>{const t=setTimeout(fn,ms);timers.push(t);};
    const delay=(el,ms)=>el.style.setProperty('--zw-delay',`${ms}ms`);
    const reveal=(el)=>{el.classList.remove('zw-pending');el.classList.add('zw-reveal','zw-seen');};
    const settle=(el)=>{el.classList.remove('zw-pending','zw-reveal','zw-hero-in');el.classList.add('zw-seen');};
    root.classList.add('zw-motion');
    const progress=document.createElement('div');progress.className='zw-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
    // Cleanup also restores the original DOM if the OS motion preference changes.
    teardown=()=>{observer?.disconnect();if(raf)cancelAnimationFrame(raf);timers.forEach(clearTimeout);cleanup.forEach(fn=>fn());progress.remove();root.classList.remove('zw-motion');all('.zw-pending,.zw-reveal,.zw-seen,.zw-hero-in,.zw-active,.zw-tick').forEach(el=>{el.classList.remove('zw-pending','zw-reveal','zw-seen','zw-hero-in','zw-active','zw-tick');el.style.removeProperty('--zw-delay');});};
    try{
      const hero=all('.hero-grid > div:first-child > .eyebrow,.hero h1,.hero-grid > div:first-child > p,.hero .actions,.hero .hero-art,.hero .stat');
      hero.forEach((el,i)=>{delay(el,Math.min(i*75,450));el.classList.add('zw-hero-in');later(()=>el.classList.remove('zw-hero-in'),el.matches('.hero-art')?2550:1550);});
      all('.dots i').forEach((el,i)=>el.style.setProperty('--zw-dot',i));
      const revealGroups=['.sectionhead > div,.sectionhead > p','.services > .service','.projects > .project','.pricing-grid > .price','.process > .step','.quotes > .quote','.bloggrid > .blogcard','.contact-grid > div,.contact-grid > form','.upcoming,.addons,.hosting','.zw-linkgrid > .zw-panel','.zw-founder-grid > .zw-panel','.zw-toolgrid > .zw-panel'];
      const targets=new Set();
      revealGroups.forEach(selector=>{all(selector).forEach(el=>{if(targets.has(el))return;targets.add(el);const siblings=all(selector,el.parentElement);delay(el,Math.min(Math.max(0,siblings.indexOf(el))*85,255));});});
      if('IntersectionObserver' in window){
        observer=new IntersectionObserver(entries=>{entries.forEach(({target,isIntersecting})=>{if(isIntersecting){reveal(target);observer.unobserve(target);later(()=>target.classList.remove('zw-reveal'),1100);}});},{threshold:0,rootMargin:'0px 0px -24px 0px'});
        targets.forEach(el=>{const box=el.getBoundingClientRect();if(box.top>innerHeight+20){el.classList.add('zw-pending');observer.observe(el);}else{el.classList.add('zw-seen');}});
        // Never hide a keyboard-focused element or an anchor target.
        on(document,'focusin',e=>{const el=e.target.closest('.zw-pending,.zw-reveal,.zw-hero-in');if(el){settle(el);observer.unobserve(el);}});
        on(document,'visibilitychange',()=>{if(document.hidden)targets.forEach(el=>{settle(el);observer.unobserve(el);});});
      }
      const links=all('.navlinks a[href^="#"]').map(a=>({a,section:document.getElementById(a.hash.slice(1))})).filter(x=>x.section);
      const parallax=all('.hero-wave,.project-art .mock');cleanup.push(()=>parallax.forEach(el=>el.style.removeProperty('--zw-parallax')));
      function draw(){raf=0;const max=root.scrollHeight-innerHeight;progress.style.transform=`scaleX(${max>0?Math.max(0,Math.min(1,scrollY/max)):0})`;let current=null;for(const link of links){if(link.section.getBoundingClientRect().top<=Math.min(innerHeight*.35,180))current=link;}links.forEach(link=>link.a.classList.toggle('zw-active',link===current));if(fine.matches&&innerWidth>760){parallax.forEach(el=>{const box=el.parentElement.getBoundingClientRect();const offset=Math.max(-20,Math.min(20,(innerHeight/2-(box.top+box.height/2))*.045));el.style.setProperty('--zw-parallax',`${offset.toFixed(2)}px`);});}else parallax.forEach(el=>el.style.removeProperty('--zw-parallax'));}
      function update(){if(!raf)raf=requestAnimationFrame(draw);}
      on(window,'scroll',update,{passive:true});on(window,'resize',update,{passive:true});update();
      // Pointer-driven 3D only on a real mouse/trackpad, and only on the decorative hero art.
      const art=document.querySelector('.hero-art');
      if(art){const reset=()=>{art.style.removeProperty('--zw-axis');art.style.removeProperty('--zw-angle');};on(art,'pointermove',e=>{if(!fine.matches||e.pointerType!=='mouse')return;const b=art.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;art.style.setProperty('--zw-axis',`${-y} ${x} 0`);art.style.setProperty('--zw-angle',`${Math.min(7,Math.hypot(x,y)*12)}deg`);},{passive:true});on(art,'pointerleave',reset);on(art,'pointercancel',reset);cleanup.push(reset);}
      // Emphasize existing statistics without altering any numerical or pricing content.
      all('.hero .stat strong').forEach((el,i)=>later(()=>{el.classList.add('zw-tick');later(()=>el.classList.remove('zw-tick'),700);},1050+i*85));
      // Anchor navigation may scroll past pending reveals: reveal the destination immediately.
      function revealAnchor(){const id=location.hash.slice(1);if(!id)return;let target;try{target=document.getElementById(decodeURIComponent(id));}catch{return;}if(target)all('.zw-pending',target).forEach(el=>{settle(el);observer?.unobserve(el);});}
      on(window,'hashchange',revealAnchor);revealAnchor();
    }catch(error){teardown();console.warn('ZenWeb Motion disabled:',error);}
  }
  start();if(reduced.addEventListener)reduced.addEventListener('change',start);else reduced.addListener(start);
})();
