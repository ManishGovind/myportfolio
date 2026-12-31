const researchAsset='assets/research/';
const topics={
 world:{title:'Learning what happens next.',intro:'World action models jointly learn to predict future observations and robot actions. My work focuses on using this capability for continual imitation learning.',controls:['Observe','Forecast','Replay'],descriptions:[
 'Start with the observed scene and the task instruction. The model must understand the current state to predict what happens next.',
 'Forecast later observations conditioned on a task. Explore snapshots from an actual generated pseudo-demonstration.',
 'Use generated pseudo-trajectories as replay data to retain previously learned tasks while learning new ones.'
 ],links:[['REGEN project','https://manishgovind.github.io/REGEN/'],['Paper','https://arxiv.org/abs/2606.27374']],source:''},
 vla:{title:'Learning to act from multiple senses.',intro:'I study how complementary sensory signals can shape robot action representations. UNILARN explores RGB and depth for latent action learning, while motion, point tracks and touch are additional modalities of interest. I am particularly interested in applying these representations to bimanual and dexterous manipulation.',controls:['Overview','RGB','Depth','Flow','Point tracks','Tactile','Language','Inference'],descriptions:[
 'Explore appearance, geometry, motion, contact and task information together. Select a modality to see what it contributes.',
 'RGB captures appearance, objects and scene semantics.',
 'Depth captures spatial structure and geometry. UNILARN uses RGB and depth to learn complementary latent action representations.',
 'Optical flow represents pixel motion between observations. The color encodes estimated motion direction, with brightness indicating magnitude.',
 'Point tracks follow locations over time, exposing motion trajectories and object interactions. These overlays are approximate hand-annotated tracks on the published clip.',
 'Tactile sensing captures contact and local surface geometry, complementing visual observations. The GelSight example is from a separate research dataset.',
 'Language describes the task goal and conditions the policy on the intended action.',
 'UNILARN uses RGB and depth during latent action pretraining. Its downstream policy takes RGB observations and language instructions at inference.'
 ],links:[['UNILARN project','https://manishgovind.github.io/unilarn/'],['Paper','https://arxiv.org/abs/2602.20231']],source:''},
 video:{title:'From video to understanding.',intro:'I study how multimodal vision-language models can understand human activity across viewpoints, domains, objects and temporal context. I am interested in leveraging human videos to pretrain robot policies and transfer skills across embodiments.',controls:['Timeline','Activity','Context'],descriptions:[
 'Move through selected frames of a published LLAVIDAL example to inspect how activity changes over time.',
 'Activity cues include interacting with a cup and laptop, standing up and looking toward another person.',
 'Temporal and scene context help distinguish related human actions and support more detailed descriptions.'
 ],links:[['LLAVIDAL project','https://adl-x.github.io/'],['Ego-to-exo paper','https://arxiv.org/abs/2501.05711'],['VisCoP','https://arxiv.org/abs/2510.13808']],source:'Images: selected frames of the published LLAVIDAL demo. Descriptions are explanatory, not newly generated model answers.'}
};
let topic='world',lastRobotTopic='world',stage=0,videoFrame=0,playTimer=null;
const el=id=>document.getElementById(id);
const frame=(name,label,cls='')=>'<figure class="frame '+cls+'"><img src="'+researchAsset+name+'.jpg" alt="'+label+'"><span>'+label+'</span></figure>';
function worldView(){
 const stageFrames=stage===0?['wam-0','wam-1','wam-2']:stage===1?['wam-0','wam-1','wam-3']:['wam-1','wam-2','wam-3'];
 const labels=stage===0?['Initial scene','Later frame','Future frame']:stage===1?['Observation','Forecast step','Predicted future']:['Replay step 1','Replay step 2','Replay step 3'];
 return '<div class="visual-top"><strong>Put the carrot in the bowl</strong></div><div class="scene-frames">'+stageFrames.map((f,i)=>frame(f,labels[i],i===stage?'active':stage===0&&i>0?'dim':'')).join('')+'</div><div class="flowline"><b>'+['Observe','Forecast','Generate replay'][stage]+'</b><div class="flow-progress" style="--progress:'+((stage+1)*33.33)+'%"></div><span>Time</span></div>';
}
let motionEnabled=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function vlaView(){
 if(stage===7)return '<div class="visual-top"><strong>UNILARN · policy inference</strong><span>RGB + language</span></div><div class="scene-frames">'+['vla-0','vla-1','vla-2'].map((f,i)=>frame(f,['Observation','Action','Later state'][i],i===1?'active':'')).join('')+'</div><div class="text-instruction">“Pick up the carrot and place it in a bowl.”</div><div class="visual-caption">Depth supervises latent action pretraining; the policy uses RGB and language at inference.</div>';
 const modalities=[
  ['RGB','Appearance','vla-0.jpg','#aab9ef'],
  ['Depth','Geometry','modality-depth.jpg','#b5c9e4'],
  ['Optical flow','Motion','modality-flow.'+(motionEnabled?'webp':'jpg'),'#efad7d'],
  ['Point tracks','Trajectories','modality-tracks.'+(motionEnabled?'webp':'jpg'),'#dfa1e3'],
  ['Tactile','Contact','modality-tactile.jpg','#df94b7'],
  ['Language','Task goal',null,'#d8c497']
 ];
 return '<div class="visual-top vla-heading"><strong>Perception beyond RGB</strong><button class="motion-toggle" id="motion-toggle" aria-pressed="'+motionEnabled+'">'+(motionEnabled?'Pause motion':'Play motion')+'</button></div><div class="modality-grid">'+modalities.map(([name,detail,img,color],i)=>'<button type="button" class="modality-tile '+(stage===i+1?'chosen':'')+'" data-modality="'+(i+1)+'" style="--tile-accent:'+color+'" aria-pressed="'+(stage===i+1)+'"><div class="modality-media">'+(img?'<img src="'+researchAsset+img+'" alt="'+name+' – '+detail+'">':'<div class="language-sample"><span>“</span>Pick up the carrot and place it in a bowl.</div>')+'</div><div class="modality-label"><strong>'+name+'</strong><small>'+detail+'</small></div></button>').join('')+'</div><div class="modality-footer"><span class="modality-line"></span><span>Complementary representations for robot action</span><span class="modality-line"></span></div>';
}
function videoView(){
 const names=['At the table','Interacting with cup','Standing up','Near another person'];
 return '<div class="visual-top"><strong>Understanding daily activities</strong><span>LLAVIDAL · example</span></div><div class="video-stage"><img id="video-image" class="current-frame" src="'+researchAsset+'video-'+videoFrame+'.jpg" alt="Selected human activity frame"><div class="video-summary"><strong id="video-label">'+names[videoFrame]+'</strong><span id="video-extra">'+(stage===1?'Observe human motion and interactions.':stage===2?'Relate activity to surrounding objects and people.':'Inspect the published sequence.')+'</span></div></div><input class="timeline" id="video-timeline" type="range" min="0" max="3" step="1" value="'+videoFrame+'" aria-label="Video example frame"><div class="timeline-labels"><span>Earlier</span><span id="frame-count">Frame '+(videoFrame+1)+' of 4</span><span>Later</span></div>';
}
function renderResearch(){
 const data=topics[topic], isRobot=topic!=='video';
 el('research-panel').setAttribute('aria-labelledby',isRobot?'tab-robot':'tab-video');
 el('robot-overview').hidden=!isRobot;
 document.querySelectorAll('.robot-methods button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.method===topic)));
 el('research-text').innerHTML='<h3>'+data.title+'</h3><p>'+data.intro+'</p>';
 el('stage-controls').innerHTML=data.controls.map((label,i)=>'<button data-step="'+i+'" aria-pressed="'+(i===stage)+'">'+label+'</button>').join('');
 el('stage-description').textContent=data.descriptions[stage];
 if(topic==='world'||topic==='video'){const play=document.createElement('button');play.className='play-sequence';play.id='play-sequence';play.textContent=playTimer?'Pause sequence':'Play sequence';play.setAttribute('aria-pressed',String(Boolean(playTimer)));el('stage-controls').appendChild(play)}
 el('related-links').innerHTML=data.links.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>').join('')+'<button class="related-filter" id="related-filter">Related publications</button>';
 el('related-filter').addEventListener('click',()=>{document.querySelector('.filters [data-filter="'+(topic==='video'?'vision':'robot')+'"]').click();document.getElementById('publications').scrollIntoView({behavior:'smooth'});});
 el('source-note').textContent=data.source;
 el('source-note').hidden=!data.source;
 el('research-stage').innerHTML=topic==='world'?worldView():topic==='vla'?vlaView():videoView();
 if(topic==='vla' && (stage===0 || stage===5)){
   el('research-stage').insertAdjacentHTML('beforeend','<details class="touch-credit"><summary>Image credit</summary>Cropped GelSight image from <a href="https://github.com/Robo-Touch/YCB-Sight">YCB-Sight</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></details>');
 }
 if(topic==='vla'&&stage!==7){el('motion-toggle').addEventListener('click',()=>{motionEnabled=!motionEnabled;renderResearch();el('motion-toggle').focus()});el('research-stage').querySelectorAll('[data-modality]').forEach(b=>b.addEventListener('click',()=>{stage=Number(b.dataset.modality);renderResearch();el('research-stage').querySelector('[data-modality="'+stage+'"]').focus()}))}
 if(topic==='video'){el('video-timeline').addEventListener('input',e=>{stopSequence();const p=el('play-sequence');if(p){p.textContent='Play sequence';p.setAttribute('aria-pressed','false')}videoFrame=Number(e.target.value);el('video-image').src=researchAsset+'video-'+videoFrame+'.jpg';el('video-label').textContent=['At the table','Interacting with cup','Standing up','Near another person'][videoFrame];el('frame-count').textContent='Frame '+(videoFrame+1)+' of 4';})}
}
function stopSequence(){if(playTimer){clearInterval(playTimer);playTimer=null}}
function selectTopic(key){
 stopSequence();
 topic=key==='robot'?lastRobotTopic:key;
 if(topic!=='video')lastRobotTopic=topic;
 stage=0;videoFrame=0;
 document.querySelectorAll('.research-tabs button').forEach(b=>{const on=b.dataset.topic===(topic==='video'?'video':'robot');b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});
 renderResearch();
}
document.querySelectorAll('.robot-methods button').forEach(b=>b.addEventListener('click',()=>selectTopic(b.dataset.method)));
const tabButtons=[...document.querySelectorAll('.research-tabs button')];
tabButtons.forEach((b,i)=>{b.addEventListener('click',()=>selectTopic(b.dataset.topic));b.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();let n=e.key==='Home'?0:e.key==='End'?tabButtons.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabButtons.length)%tabButtons.length;selectTopic(tabButtons[n].dataset.topic);tabButtons[n].focus()}})});
el('stage-controls').addEventListener('click',e=>{if(e.target.closest('#play-sequence')){if(playTimer){stopSequence();renderResearch()}else{playTimer=setInterval(()=>{if(topic==='world')stage=(stage+1)%3;else videoFrame=(videoFrame+1)%4;renderResearch()},1100);renderResearch()}el('play-sequence')?.focus();return}const b=e.target.closest('[data-step]');if(!b)return;stopSequence();stage=Number(b.dataset.step);renderResearch();el('stage-controls').querySelector('[data-step="'+stage+'"]').focus()});
renderResearch();
if('IntersectionObserver' in window){let nav=[...document.querySelectorAll('nav a[href^="#"]')];const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){nav.forEach(a=>a.dataset.active=String(a.hash==='#'+entry.target.id))}}},{rootMargin:'-15% 0px -60% 0px'});['research','news','publications'].forEach(id=>observer.observe(el(id)))}

document.querySelectorAll('[data-shot]').forEach(button=>{
 button.addEventListener('click',()=>{
  const shot=Number(button.dataset.shot);
  selectTopic('world');
  stage=[0,1,2,2][shot];
  renderResearch();
  const frames=el('research-stage').querySelectorAll('.scene-frames > *');
  frames.forEach((frame,i)=>frame.classList.toggle('active',i===[0,1,1,2][shot]));
  const demo=el('research-stage');
  demo.tabIndex=-1;
  demo.focus({preventScroll:true});
  demo.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
});
