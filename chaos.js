'use strict';
// Time-limited events run on active play time. Pausing also suspends the director.
const disruptions=['Reversed controls','50 loose chickens','Invisible hero','Monster chase','Dance fever','Giant hero','Moon gravity','The script is corrupted!','Narrator dispute'];
const barks=['I fetch things. You hide things. Weird.','I could herd these with my eyes closed.','Have you tried not stepping on bells?','The dragon has better breath than you.','I was promised a walk, not a fishing trip.','He just asked the ghost for her Wi-Fi.','Auntie knows. Auntie always knows.','My paws are medium rare.','I sniffed the money. It smells borrowed.','Even my tail is on silent.','Imagine losing a race to your own horse.','I never signed an NPC contract.','My tail has better rhythm.','I accept tips in biscuits.'];
let chaosTimer=rr(20,30),lastDisruption=-1;
function eventIs(n){return state.event===n&&state.fxTime>0}
function focusPoint(){
 const a=state.stage,i=state.level;
 if(!a)return npc;if(i===1)return pt(500+a.x*273,488);
 if(i===2)return pt(gx(a.p[0]),gy(a.p[1]));
 if(i===4)return pt(78,449);
 if(i===10)return pt(a.x,a.y-a.z);
 return a
}
function startChaos(which){
 let opts=Array.from({length:9},(_,i)=>i).filter(n=>n!==lastDisruption);
 if([2,3,8,12,13].includes(state.level))opts=opts.filter(n=>n!==2&&n!==5);
 const n=which??opts[Math.floor(Math.random()*opts.length)];lastDisruption=n;
 state.event=n;state.fxTime=n===7?2.6:6;state.kicked=false;
 const p=focusPoint();state.hunter=pt(p.x>500?30:970,335);state.howl=0;
 state.flock=Array.from({length:50},(_,i)=>({x:rr(-220,1000),y:rr(40,605),v:rr(108,271),w:rr(32,61)}));
 cue([9,22,2,36,39,18,35,12,40][n],6);chaosTimer=rr(20,30);
 $('shout').hidden=false;label('shout',disruptions[n]);sfx('snore');
 if(n===7)drama(p.x,p.y)
}
function drama(x,y){
 const el=$('map');state.drama=.62;state.reel=state.roll.slice();state.extraShots=4;
 el.style.transformOrigin=(x/10)+'% '+(y/6.25)+'%';el.classList.remove('drama');void el.offsetWidth;el.classList.add('drama');
 sfx('bad');const scene=state;for(let delay of [130,270])setTimeout(()=>{if(state===scene&&state.mode==='running')sfx('snore')},delay)
}
function showTick(dt){
 account();
 let a=state.stage,active=(!a||a.started)&&!state.tutorial;
 if(active){
  if(state.chaosOn){
   chaosTimer-=dt;
   if(chaosTimer<=0)startChaos();
   label('random',eventIs(state.event)&&state.event!=null?'Chaos!':'Chaos · '+Math.ceil(chaosTimer)+'s')
  }
  if(state.fxTime>0){
   state.fxTime-=dt;
   if(state.fxTime<=0){$('shout').hidden=true;state.event=null}
   else if(eventIs(3)){
    let p=focusPoint();approach(state.hunter,p,dt*152);
    if(gap(p,state.hunter)<53&&!state.kicked){state.kicked=true;state.misses++;state.score=Math.max(0,state.score-120);drama(p.x,p.y);cue(17,6);label('shout','Caught! −500 aura');state.fxTime=1.1}
   }else if(eventIs(8)){
    state.howl+=dt;
    if(state.howl>1.66){state.howl=0;let idx=Math.floor((6-state.fxTime)/1.66);
     dogTalk(['','Narrator says you’re doing this wrong.','Excuse me? You wrote the quest!','Narrator has left the chat.'][idx]||'I quit.',true)}
   }
  }
  if(state.elapsed>state.nextBark){
   dogTalk(state.nextBark===6?barks[state.level]:['I could do this with one paw.','I’m billing you for emotional support.','This is why the cat left.','Have you considered a desk job?'][Math.floor(Math.random()*4)]);
   state.nextBark+=10
  }
  if(state.party&&state.elapsed>state.nextDance&&state.level!==12&&!state.dance&&!state.fxTime&&!state.panic&&!a?.code){
   state.dance={t:6,arr:Array.from({length:4},()=>Math.floor(Math.random()*4)),index:0};state.party=false;
   $('dance').hidden=false;paintDance()
  }
  if(state.dance&&(state.dance.t-=dt)<=0)endDance(false);
  if(state.dance)label('beatTime',Math.ceil(state.dance.t)+'s')
 }
 state.drama=Math.max(0,state.drama-dt);
 return dt*(state.drama>0?.36:state.dance?.32:1)*(profile.tier===2&&state.level<5?1.12:1)*(eventIs(6)&&![7,10,13].includes(state.level)?.68:1)
}
function paintDance(){
 const d=state.dance;
 $('dance').innerHTML=icon(55)+'<div>Dance off · '+arrows[d.arr[d.index]]+' <span id="beatTime">'+Math.ceil(d.t)+'s</span><div>'+arrows.map((s,i)=>'<button class="'+(d.arr[d.index]===i?'beat':'')+'" data-beat="'+i+'">'+s+'</button>').join('')+'</div></div><button id="skipDance">Skip</button>';
 $('skipDance').onclick=()=>endDance(false);
 $('dance').querySelectorAll('[data-beat]').forEach(b=>b.onclick=()=>{
  if(state.mode!=='running'||!state.dance)return;
  if(+b.dataset.beat!==d.arr[d.index])return endDance(false);
  sfx('pick');if(++d.index===d.arr.length)endDance(true);else paintDance()
 })
}
function endDance(win){
 $('dance').hidden=true;state.dance=null;
 if(win){aura(100);state.score+=250;cue(28,6);badge('Footloose');showToast('Dance champion! +100 aura')}
 else dogTalk('Even the scarecrow had better moves.',true)
}
const backgroundSheets=['village.png','assets/places.png'].map(src=>{let img=new Image();img.src=src;return img});
function sceneURL(i){return 'url('+(i===11?'village.png':i===6?'assets/places.png':'assets/scenes.png')+')'}
function afterFrame(){
 if(state.mode!=='running')return;
 let a=state.stage,i=state.level,t=performance.now()/1000,p=focusPoint();
 const dog=state.dog;
 let dest=pt(p.x+(p.x<124?58:-58),p.y+16);
 if(i===2)dest=pt(p.x-26,p.y+32);
 if(i===4)dest=pt(208,450);
 if(!a?.started&&a)Object.assign(dog,dest);
 else approach(dog,dest,Math.max(2,gap(dog,dest)*.127));if(i===9){dog.x=p.x+5;dog.y=p.y+44}
 if(i===10){dog.x=p.x-119;dog.y=p.y+5}
 ctx.save();
 if((i===0||i===10||i===1)&&(!a||a.started)){
  for(let k=0;k<4;k++){
   let x=(t*14+342*k)%1260-130,y=45+k%2*50;
   ctx.save();ctx.globalAlpha=.28;
   for(let v=0;v<9;v++){let h=[6,13,16,27,33,25,18,17,9][v];ctx.fillStyle='#fffbea';ctx.fillRect(x+v*10,y-h,11,h)}
   ctx.restore()
  }
 }
 if(i===11||i===4||i===1&&state.elapsed>12)petals(t,true);
 if(i===4)for(let j=0;j<25;j++){let x=(j*57+t*17)%1000,y=350+(j*83)%115;stroke(x,y,x+20+12*Math.cos(t*4+j),y,'#d6fffc94',3)}
 if(i===3)for(let x of [48,951])flames(x,475,t+x);
 if(i!==5||!a.hidden)actor(54,dog,i===2?33:49,dog.x>p.x,3,Math.sin(t*4)*.034);
 if(state.drama>0){
  const x=clamp(p.x+43,58,942),y=clamp(p.y-105,28,588);
  box(x-45,y-19,90,38,'#fcf2b7','#2b1832',10);word(['O_o','?!','BRUH'][state.misses%3],x,y,22)
 }
 if(eventIs(1)){
  ctx.globalAlpha=.77;
  for(let c of state.flock){sprite(3,((c.x+320+(6-state.fxTime)*c.v)%1220)-100,c.y+Math.sin(t*8+c.x)*8,c.w)}
 }else if(eventIs(3))actor(51,state.hunter,122,state.hunter.x>p.x,8);
 else if(eventIs(4))for(let j=0;j<5;j++)actor(j%2?55:49,pt(85+206*j,177+Math.sin(t*9+j)*23),76,false,9);
 else if(eventIs(7)){
  box(240,184,520,163,'#240b28c9','#ff9668');
  word(state.fxTime>1.5?'GAME OVER':'JUST KIDDING!',500,244,40,'#ff8665');word('Keep moving!',500,304,23)
 }else if(eventIs(6))for(let j=0;j<15;j++)sprite(9,((j*337)%973),628-((t*87+j*60)%675),32,false,t*4);
 ctx.restore();account();recordFrame(t)
}
// Keep only a short circular buffer of low-resolution canvases on the device.
function recordFrame(t){
 if(t-state.record<.094||!(!state.stage||state.stage.started))return;
 state.record=t;
 let img=state.roll.length>19?state.roll.shift():null;
 if(!img||state.reel.includes(img)){img=document.createElement('canvas');img.width=480;img.height=300}
 const c=img.getContext('2d'),i=state.level;
 if(i<5||i===6||i===11){
  const base=backgroundSheets[i===0||i===11?0:1];
  if(base.naturalWidth){
   if(i===0||i===11)c.drawImage(base,0,0,480,300);
   else {let w=base.naturalWidth/2,h=base.naturalHeight/2,n=i===6?1:i-1;c.drawImage(base,n%2*w,Math.floor(n/2)*h,w,h,0,0,480,300)}
  }
 }
 c.drawImage(canvas,0,0,480,300);
 if(i===0)for(let p of props)tile(c,tiles[p.key]??31,p.x*.48,p.y*.48,32);
 state.roll.push(img);if(state.extraShots>0){state.reel.push(img);state.extraShots--}
}
function replay(){
 const clip=state.reel.slice();
 $('overlay').classList.add('hidden');
 showPanel('Instant replay',0,'<canvas width="480" height="300" id="playback"></canvas><p>Slow motion · 0.5×</p><button class="button gold mini" id="backResults">Results</button>','review');
 let viewer=$('playback'),c=viewer.getContext('2d'),n=0;
 function next(){if($('playback')!==viewer)return;c.drawImage(clip[n++%clip.length],0,0);setTimeout(next,200)}
 next();$('backResults').onclick=$('close').onclick=()=>{closePanel();$('overlay').classList.remove('hidden')}
}
state.mode='home';menuActions();requestAnimationFrame(tick);
$('modal').onclick=e=>{if(e.target===$('modal'))$('close')?.click()};
