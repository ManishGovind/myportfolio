const $=s=>document.querySelector(s);
function updateTheme(){const x=document.documentElement.dataset.theme||'light';$('#theme-icon').textContent=x==='dark'?'Light':'Dark';$('#theme').setAttribute('aria-label','Switch to '+(x==='dark'?'light':'dark')+' mode')}
updateTheme();
$('#theme').addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('theme',next)}catch(e){}updateTheme()});
$('#menu').addEventListener('click',()=>{const isOpen=$('nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(isOpen))});
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}));
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const summaries={
  "2606.27374": "REGEN leverages the generative capabilities of world action models to synthesize replay trajectories from prior task instructions and current-task observations. This enables continual imitation learning without storing original demonstrations.",
  "2602.20231": "UNILARN learns RGB-specific, depth-specific, and unified latent actions from RGB-D transitions to supervise VLA pretraining without robot action labels. The policy is then fine-tuned using executable actions and requires only RGB and language at inference.",
  "2510.13808": "VisCoP adapts pretrained vision-language models to new video domains using lightweight visual probes in the vision encoder. It addresses shifts in viewpoint, visual modality, and task while minimizing updates to pretrained components.",
  "2501.05711": "Ego2ExoVLM uses synchronized first- and third-person videos during training to learn egocentric interaction cues from exocentric observations. It transfers egocentric reasoning through sequence distillation and adaptive visual tokens.",
  "2406.09390": "LLAVIDAL combines video, 3D skeletons, and human-object interactions to model daily activities. It is trained on ADL-X, a multiview instruction-tuning dataset, using a progressive strategy that introduces modalities in stages.",
  "2406.19391": "Fibottention introduces structured sparse self-attention based on Wythoff arrays, with different sparsity patterns across attention heads. It is designed to reduce redundant token interactions and learn diverse visual representations."
};
let papers=[],filter='all';
function render(){const q=$('#search').value.toLowerCase().trim();const list=papers.filter(p=>(filter==='all'||p.category===filter||p.year===filter)&&[p.title,p.author,p.booktitle,p.year].join(' ').toLowerCase().includes(q));$('#publication-list').innerHTML=list.length?list.map(p=>{let authors=p.author.split(' and ').map(a=>a==='Manish Kumar Govind'?'<strong>'+esc(a)+'</strong>':esc(a)).join(', ');let paper='https://arxiv.org/abs/'+p.arxiv;let links=[['Paper',paper],['Project',p.website],['Code',p.website?'':p.code]].filter(x=>x[1]).map(x=>'<a href="'+esc(x[1])+'" target="_blank" rel="noopener">'+x[0]+'</a>').join('');return '<article class="pub"><img loading="lazy" class="pub-image" src="assets/'+esc(p.thumbnail)+'" alt="Research teaser for '+esc(p.title)+'"><div><h3><a href="'+esc(p.website||paper)+'" target="_blank" rel="noopener">'+esc(p.title)+'</a></h3><div class="authors">'+authors+'</div><div class="pub-meta"><span class="venue">'+esc(p.booktitle&&p.booktitle!=='arXiv'?p.booktitle+' '+p.year:'arXiv '+p.year)+'</span></div>'+(summaries[p.arxiv]?'<p class="description">'+esc(summaries[p.arxiv])+'</p>':'')+'<div class="paper-links">'+links+'</div></div></article>'}).join(''):'<p class="empty">No papers match your search.</p>'}
document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()}));
$('#search').addEventListener('input',render);
fetch('publications.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{papers=data;render()}).catch(()=>$('#publication-list').innerHTML='<p class="empty">Publications could not load. <a href="https://manishgovind.github.io/publications/">View publications on my original site.</a></p>');

// Mirrored two-link arms share a cube at the center of the M.
;(()=>{
 const btn=document.querySelector('#picker'),ctx=btn.querySelector('canvas').getContext('2d');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let running=!motion.matches,time=0,last=null,id=0;
 function paint(){
  const ink=getComputedStyle(btn).color,paper=getComputedStyle(document.body).backgroundColor;
  const t=time%6200,reverse=Math.floor(time/6200)%2;
  function ease(a,b){const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
  // Transfer at height. The last leg is vertical with a level cube.
  const reach=ease(700,1530)-ease(2600,3250);
  const lowerA=ease(1530,1950)-ease(2180,2600);
  const place=ease(3740,4390)-ease(5480,6160);
  const lowerB=ease(4390,4810)-ease(5060,5480);
  const gripA=ease(1950,2170)-ease(3500,3730);
  const gripB=ease(3250,3490)-ease(4820,5050);
  ctx.setTransform(reverse?-3:3,0,0,3,reverse?540:0,0);ctx.clearRect(0,0,180,80);
  ctx.lineCap='round';ctx.lineJoin='round';
  function line(x,y,X,Y,w=1,color=ink){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
  }
  function joint(x,y,r){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=paper;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.8;ctx.stroke();
   ctx.fillStyle=ink;ctx.fillRect(x-1.2,y-1.2,2.4,2.4)
  }
  function arm(right,u,lower,grip){
   ctx.save();if(right){ctx.translate(180,0);ctx.scale(-1,1)}
   const angle=u*Math.PI/2;
   const x=90-32*u-16*Math.cos(angle),y=42+7*u+16*lower-16*Math.sin(angle);
   const dx=x-25,dy=y-68,d=Math.hypot(dx,dy);
   const h=Math.sqrt(55*55-d*d/4),ex=25+dx/2+dy*h/d,ey=68+dy/2-dx*h/d;
   line(12,72,38,72,4);line(53,72,63,72,2);
   for(const [a,b,c,f] of [[25,68,ex,ey],[ex,ey,x,y]]){
    line(a,b,c,f,9);line(a,b,c,f,5,paper)
   }
   const gap=9-3*grip;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   line(0,0,6,0,4);line(6,-gap,6,gap,2);
   for(const s of [-1,1])line(6,s*gap,15+4*u,s*gap,2);
   ctx.restore();
   joint(25,68,5);joint(ex,ey,6);joint(x,y,4);ctx.restore()
  }
  arm(false,reach,lowerA,gripA);arm(true,place,lowerB,gripB);
  const left=t<3500, u=left?reach:place;
  const parked=t<2180||t>=4810;
  ctx.save();
  ctx.translate(90+(left?-32:32)*(parked?1:u),parked?65:42+7*u+16*(lowerA+lowerB));
  if(!parked)ctx.rotate((left?1:-1)*u*Math.PI/2);
  ctx.fillStyle=ink;ctx.fillRect(-5,-5,10,10);ctx.restore()
 }
 function tick(now){
  if(last!==null)time+=Math.min(64,now-last);
  last=now;paint();id=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(id);last=null;
  btn.title=(running?'Pause':'Play')+' robot handover';btn.setAttribute('aria-label',btn.title);
  paint();if(running&&!document.hidden)id=requestAnimationFrame(tick)
 }
 btn.onclick=()=>{running=!running;sync()};
 motion.addEventListener('change',()=>{running=!motion.matches;time=0;sync()});
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});sync()
})();
