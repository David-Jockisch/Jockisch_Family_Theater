const world=document.querySelector('#world'), viewport=document.querySelector('#viewport'), dialog=document.querySelector('#detail'), zoomLabel=document.querySelector('#zoom');
const W=162+dates.length*150,H=736,COL=150,X=140, lanes={movie:153,series:337,game:521}, type={movie:'Film',series:'Television',game:'Game'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=e=>e.title.replace(/^Star Wars: /,'');
world.style.width=W+'px';
const jump=document.querySelector('#jump');
eras.forEach((era,i)=>jump.add(new Option(era.name,String(i))));
function visit(column){
 stopMotion();scale=Math.max(.32,Math.min(.95,(viewport.clientHeight-20)/H));wasOverview=false;
 x=column===0?0:Math.min(90,viewport.clientWidth*.22)-(X+column*COL)*scale;
 y=0;constrain();
}
jump.onchange=()=>{if(jump.value!=='')visit(eras[Number(jump.value)].start);jump.value=''};
world.innerHTML=eras.map(e=>'<section class="era" style="left:'+(X-18+e.start*COL)+'px;width:'+((e.end-e.start)*COL-8)+'px"><h2>'+e.name+'</h2><p>'+e.range+'</p></section>').join('')+'<div class="axis"></div>'+dates.map((d,i)=>'<div class="tick" style="left:'+(X+i*COL-13)+'px">'+d+'</div>').join('')+Object.entries(lanes).map(([k,y])=>'<div class="lane" style="top:'+y+'px"><span>'+({movie:'Movies',series:'Shows',game:'Games'})[k]+'</span></div>').join('')+entries.map(e=>'<button class="cover" data-id="'+e.id+'" aria-label="'+esc(e.title+', '+e.year)+'" style="left:'+(X+e.column*COL)+'px;top:'+lanes[e.kind]+'px"><img src="./art/'+e.id+'.webp" alt="" draggable="false"><span class="name">'+esc(title(e))+'</span></button>').join('');
let scale=1,x=0,y=0,min=.15,moved=false,points=new Map(),last=null,origin=null,pressedCover=null,wasOverview=false;
const laneLabels=[...document.querySelectorAll('[data-lane]')];
const pin=document.querySelector('#era-pin'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let frame=0,targetScale=0,vx=0,vy=0,sampleTime=0;
function stopMotion(){
 cancelAnimationFrame(frame);frame=targetScale=0;
}
function coast(){
 if(reduced.matches||Math.hypot(vx,vy)<.08)return;
 let t=performance.now();
 function glide(now){
  const dt=Math.max(0,Math.min(40,now-t));t=now;
  const decay=Math.exp(-dt/210), distance=210*(1-decay);
  const oldX=x,oldY=y;
  x+=vx*distance;y+=vy*distance;constrain();
  vx=dt&&x===oldX?0:vx*decay;vy=dt&&y===oldY?0:vy*decay;
  frame=Math.hypot(vx,vy)>.025?requestAnimationFrame(glide):0;
 }
 frame=requestAnimationFrame(glide);
}
function easeZoom(next,px=viewport.clientWidth/2,py=viewport.clientHeight/2,duration=240){
 stopMotion();
 const start=scale,t=performance.now(),goal=Math.min(2.6,Math.max(min,next));
 if(reduced.matches||goal===start){zoomTo(goal,px,py);return}
 targetScale=goal;
 function step(now){
  const k=Math.min(1,Math.max(0,(now-t)/duration));
  zoomTo(k===1?goal:start+(goal-start)*(1-(1-k)**3),px,py);
  if(k<1)frame=requestAnimationFrame(step);else frame=targetScale=0;
 }
 frame=requestAnimationFrame(step);
}
function paint(){
 const center=(viewport.clientWidth/2-x)/scale;
 const era=eras.find(a=>center<X-18+a.end*COL)||eras.at(-1);
 const left=x+(X-18+era.start*COL)*scale;
 const clipped=left+17*scale<0||y+34*scale<0||left+270*scale>viewport.clientWidth;
 pin.hidden=W*scale<=viewport.clientWidth&&H*scale<=viewport.clientHeight||!clipped;
 if(!pin.hidden&&pin.textContent!==era.name){pin.textContent=era.name; if(!reduced.matches)pin.animate?.([{opacity:.35},{opacity:1}],{duration:150})}

 world.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
 zoomLabel.textContent=Math.round(scale*100)+'%';
 world.classList.toggle('overview-mode',scale<.55);
 const sticky=x+16*scale<8&&scale>=.30;
 world.classList.toggle('sticky-lanes',sticky);
 for(const label of laneLabels){
  const top=y+lanes[label.dataset.lane]*scale+8;
  label.hidden=!sticky||top<0||top+28>viewport.clientHeight;
  label.style.top=top+'px';
 }
}
function constrain(){const w=viewport.clientWidth,h=viewport.clientHeight; x=W*scale<=w?(w-W*scale)/2:Math.min(20,Math.max(w-W*scale-20,x));y=H*scale<=h?(h-H*scale)/2:Math.min(20,Math.max(h-H*scale-20,y));paint()}
function fit(){min=Math.min((viewport.clientWidth-16)/W,(viewport.clientHeight-16)/H);scale=min;x=0;y=0;wasOverview=true;constrain()}
function zoomTo(next,px=viewport.clientWidth/2,py=viewport.clientHeight/2){next=Math.max(min,Math.min(2.6,next));x=px-(px-x)*next/scale;y=py-(py-y)*next/scale;scale=next;wasOverview=Math.abs(scale-min)<.001;constrain()}
function initial(){min=Math.min((viewport.clientWidth-16)/W,(viewport.clientHeight-16)/H);scale=viewport.clientWidth<620?Math.max(min,Math.min(.8,(viewport.clientHeight-20)/H)):Math.max(min,Math.min(.95,(viewport.clientHeight-20)/H));x=0;y=0;wasOverview=false;constrain()}
const local=e=>{const r=viewport.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
function geometry(){const p=[...points.values()];if(p.length===1)return {x:p[0].x,y:p[0].y,d:0};return{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}}
// Capture each pointer on the canvas from the start. Touch browsers implicitly
// capture a pointer on the poster initially; transferring mid-drag can fire
// lostpointercapture on that poster and prematurely end the gesture.
viewport.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 stopMotion();vx=vy=0;sampleTime=e.timeStamp;
 if(points.size===0){moved=false;origin=local(e);pressedCover=e.target.closest('.cover');viewport.classList.add('dragging')}
 else{moved=true;pressedCover=null}
 points.set(e.pointerId,local(e));last=geometry();
 viewport.setPointerCapture(e.pointerId);
});
viewport.addEventListener('pointermove',e=>{
 if(!points.has(e.pointerId))return;
 const p=local(e);points.set(e.pointerId,p);const g=geometry();if(!last){last=g;return}
 if(points.size>1&&last.d>0){moved=true;zoomTo(scale*g.d/last.d,last.x,last.y);x+=g.x-last.x;y+=g.y-last.y;constrain()}
 else if(moved||Math.hypot(p.x-origin.x,p.y-origin.y)>5){
  const from=moved?last:origin;
  const dt=Math.max(8,e.timeStamp-sampleTime),blend=1-Math.exp(-dt/30);
  vx+=((g.x-from.x)/dt-vx)*blend;vy+=((g.y-from.y)/dt-vy)*blend;
  sampleTime=e.timeStamp;moved=true;x+=g.x-from.x;y+=g.y-from.y;wasOverview=false;constrain()
 }
 last=g;
});
function end(e){
 if(!points.has(e.pointerId))return;
 const tap=e.type==='pointerup'&&points.size===1&&!moved&&pressedCover;
 points.delete(e.pointerId);last=points.size?geometry():null;
 if(!points.size){viewport.classList.remove('dragging');pressedCover=null}
 if(points.size){vx=vy=0;sampleTime=e.timeStamp}
 else if(tap){
 const item=entries.find(e=>e.id===tap.dataset.id);
 if(scale<.30){visit(item.column);y=(viewport.clientHeight/2)-(lanes[item.kind]+85)*scale;constrain()}
 else openTitle(item.id);
 }
 else if(moved&&e.type==='pointerup'&&e.timeStamp-sampleTime<70)coast();
}
viewport.addEventListener('pointerup',end);viewport.addEventListener('pointercancel',end);
viewport.addEventListener('lostpointercapture',e=>{if(e.target===viewport&&!viewport.hasPointerCapture(e.pointerId))end(e)});
viewport.addEventListener('wheel',e=>{
 e.preventDefault();const p=local(e),unit=e.deltaMode===1?16:e.deltaMode===2?viewport.clientHeight:1;
 if(!e.ctrlKey&&(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))){stopMotion();x-=(e.shiftKey?e.deltaY||e.deltaX:e.deltaX)*unit;wasOverview=false;constrain()}
 else easeZoom((targetScale||scale)*Math.exp(-e.deltaY*unit*.0015),p.x,p.y,115)
},{passive:false});
function openTitle(id){stopMotion();const item=entries.find(i=>i.id===id);if(!item)return;document.querySelector('#detail-content').innerHTML='<div class="detail-top"><img src="./art/'+item.id+'.webp" alt=""><div><div class="detail-type">'+type[item.kind]+' · '+esc(item.continuity||'Canon')+'</div><h1>'+esc(item.title)+'</h1><p>Story · '+esc(item.year)+'</p><p>Released · '+esc(item.release)+'</p></div></div><p class="lore">'+esc(item.lore)+'</p>';const related=relationships.filter(r=>r.from===id||r.to===id);
 if(related.length)document.querySelector('#detail-content').insertAdjacentHTML('beforeend','<details class="links"><summary>Connected stories ('+related.length+')</summary>'+related.map(r=>{
 const other=entries.find(e=>e.id===(r.from===id?r.to:r.from));
 return '<button data-related="'+other.id+'">'+esc(other.title)+'</button><p>'+esc(r.note)+'</p>'
 }).join('')+'</details>');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
dialog.addEventListener('click',e=>{const b=e.target.closest('[data-related]');if(b)openTitle(b.dataset.related)});
viewport.addEventListener('click',e=>{const b=e.target.closest('.cover');if(b&&e.detail===0)openTitle(b.dataset.id)});
document.querySelector('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.querySelector('#plus').onclick=()=>easeZoom((targetScale||scale)*(scale<.35?2:1.25));
document.querySelector('#minus').onclick=()=>easeZoom((targetScale||scale)/1.25);
document.querySelector('#overview').onclick=()=>easeZoom(min);
viewport.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='){e.preventDefault();easeZoom((targetScale||scale)*1.25)}else if(e.key==='-'){e.preventDefault();easeZoom((targetScale||scale)/1.25)}else if(e.key.startsWith('Arrow')){e.preventDefault();stopMotion();x+=e.key==='ArrowLeft'?80:e.key==='ArrowRight'?-80:0;y+=e.key==='ArrowUp'?80:e.key==='ArrowDown'?-80:0;constrain()}});
window.addEventListener('resize',()=>{stopMotion();min=Math.min((viewport.clientWidth-16)/W,(viewport.clientHeight-16)/H);if(wasOverview)fit();else{scale=Math.max(min,scale);constrain()}});
initial();visit(eras[2].start);
