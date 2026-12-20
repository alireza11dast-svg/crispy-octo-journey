/* HORUS portfolio rail: native horizontal scrolling with accessible controls. */
(() => {
 const rail=document.querySelector('[data-portfolio-rail]');
 if(!rail)return;
 const cards=Array.from(rail.querySelectorAll('.media-card'));
 const previous=document.querySelector('[data-portfolio-prev]');
 const next=document.querySelector('[data-portfolio-next]');
 const meter=document.querySelector('.portfolio-rail-meter');
 const fill=document.querySelector('[data-portfolio-meter]');
 if(!cards.length)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let active=0,frame=0;
 const paint=()=>{
  if(previous)previous.disabled=active<=0;
  if(next)next.disabled=active>=cards.length-1;
  const value=Math.round(((active+1)/cards.length)*100);
  if(fill)fill.style.width=value+'%';
  if(meter)meter.setAttribute('aria-valuenow',String(value));
  rail.dataset.activeIndex=String(active);
 };
 const goTo=(index,scroll=true)=>{
  active=Math.max(0,Math.min(cards.length-1,index));paint();
  if(scroll)cards[active].scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest',inline:'start'});
 };
 const measure=()=>{
  frame=0;const r=rail.getBoundingClientRect(),center=r.left+r.width/2;
  let nearest=active,distance=Infinity;
  cards.forEach((card,index)=>{
   const c=card.getBoundingClientRect();
   if(c.right<=r.left||c.left>=r.right)return;
   const d=Math.abs((c.left+c.right)/2-center);
   if(d<distance){distance=d;nearest=index;}
  });
  active=nearest;paint();
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure);};
 previous?.addEventListener('click',()=>goTo(active-1));
 next?.addEventListener('click',()=>goTo(active+1));
 rail.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 rail.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const rtl=getComputedStyle(rail).direction==='rtl';
  if(event.key==='Home'){event.preventDefault();goTo(0);}
  else if(event.key==='End'){event.preventDefault();goTo(cards.length-1);}
  else{event.preventDefault();const forward=rtl?event.key==='ArrowLeft':event.key==='ArrowRight';goTo(active+(forward?1:-1));}
 });
 rail.addEventListener('wheel',event=>{
  if(!event.shiftKey||Math.abs(event.deltaY)<=Math.abs(event.deltaX))return;
  event.preventDefault();const rtl=getComputedStyle(rail).direction==='rtl';rail.scrollBy({left:rtl?-event.deltaY:event.deltaY,behavior:'auto'});
 },{passive:false});
 paint();schedule();
})();
