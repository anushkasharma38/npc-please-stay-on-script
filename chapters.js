'use strict';
const chapters=[
 ['A Hero’s First Day','Village rescue','Hide his loot and flip the signs.',1],
 ['Poultry in Motion','Market chase','Steer between barrels to catch chickens.',3,'The chickens are home. The hero has been banned from opening gates.'],
 ['Don’t Wake the Ogre','Wedding heist','Push the ring crates quietly. Watch the bells!',32,'The rings are hidden. The blacksmith has quietly left the chat.'],
 ['The Floor Is Lava','Dragon battle','Dodge fire and power the ice spell.',36,'Dragon defeated. The hero is still reading the controls.'],
 ['The Last Cast','Fishing duel','Balance line tension to free the fish.',45,'Three fish escaped. Sir Clueless has retired from fishing and saved the kingdom.']
];
chapters.forEach(([name,short,desc,art,ending],i)=>Object.assign(LEVELS[i],{name,short,desc,art,ending:ending||LEVELS[i].ending}));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rr=(a,b)=>a+Math.random()*(b-a);
function prepareBoard(i){
 state.quips=[];commentQueue=[];previousCue=0;
 $('game').dataset.chapter=i;$('map').classList.toggle('adventure',!!i);
 $('map').setAttribute('aria-label',level().name);$('world').setAttribute('aria-label',level().desc);
 $('commentary').hidden=!memesOn;$('game').classList.toggle('quiet',!memesOn);
 $('powers').hidden=!!i;$('special').hidden=!i;
 $('levelTitle').textContent=level().name;
 $('risk').textContent=['Chaos','Damage','Noise','Damage','Strain'][i];
 $('goalLabel').textContent=['Rescues','Chickens','Crates','Ice','Freed'][i];
 $('clockLabel').textContent=i===1?'Waves':'Time';
 $('toast').className='toast';$('special').innerHTML='';
 $('game').classList.remove('danger-zone');$('chaosFill').style.background='';
 $('history').onclick=showLog;$('map').classList.remove('shake')
}
function beginAdventure(i){
 const a=state.stage={started:false,elapsed:0,held:false,invul:0,flash:0,tap:null,fx:[],pointer:null,dir:1};
 state.mode='running';state.chaos=0;state.total=[0,mayhem?10:7,3,mayhem?8:6,3][i];
 state.time=[0,0,mayhem?85:115,mayhem?37:47,mayhem?44:58][i];
 $('overlay').classList.add('hidden');$('speech').classList.add('hidden');
 $('goalText').textContent=(tierName())+' · '+level().short;
 $('intentIcon').innerHTML=icon(level().art);
 const pad=$('special');
 if(i===1){
  Object.assign(a,{x:0,waves:[],passed:0,next:0,count:mayhem?16:13,prev:0});
  pad.innerHTML='<button id="leftLane" class="power">Left</button><button id="rightLane" class="power">Right</button>';
  $('leftLane').onclick=()=>steer(-1);$('rightLane').onclick=()=>steer(1)
 }else if(i===2){
  loadRoom(a,0);
  pad.innerHTML='<button class="power" id="undo">Undo</button><button class="power" id="resetRoom">Reset room</button>';
  $('undo').onclick=rewind;$('resetRoom').onclick=resetRoom
 }else if(i===3){
  Object.assign(a,{x:500,y:475,bolts:[],fire:[],zones:[],shot:1.1,blast:3.6,gem:[275,375],bossX:500,boost:0,dash:0,vx:-1,vy:0});
  pad.innerHTML='<button class="power" id="dash">'+icon(38)+'<div>Dash<small id="dashHelp">Space</small></div></button>';
  $('dash').onclick=dash
 }else{
  Object.assign(a,{tension:35,target:50,progress:0,stress:0,delay:0,wave:0});
  pad.innerHTML='<button class="power" id="reel">'+icon(47)+'<div>Hold to reel<small>Or hold Space</small></div></button>';
  $('reel').onpointerdown=e=>{e.preventDefault();$('reel').setPointerCapture?.(e.pointerId);fishHold(true)};
  $('reel').onpointerup=$('reel').onpointercancel=()=>fishHold(false)
 }
 cue([0,1,6,26,32][i],3);mix();stageHUD();stageDraw()
}
function stageHUD(){if(state.level>=5)return missionHUD();
 const a=state.stage,i=state.level;
 const risk=Math.ceil(state.chaos),warning=risk>=65;
 label('score',state.score.toLocaleString());label('rescues',state.rescues+' / '+state.total);
 label('chaosText',risk+'%');$('chaosText').style.color=warning?'#ff8466':'#ffefbd';
 $('chaosFill').style.width=risk+'%';$('chaosFill').style.background=warning?'#ff4c43':i===2?'#78e495':'#ffa449';
 label('time',i===1?a.passed+'/'+a.count:fmt(state.time));$('time').style.color=i!==1&&state.time<12?'#ff8877':'';
 $('game').classList.toggle('danger-zone',warning);
 let title,tip,tag=a.started?level().short:['','He opened the chicken coop!','Hide the wedding rings','The knight is hiding. You’re up!','He’s quitting to become a fisherman!'][i];
 if(i===1){
  title='Catch '+state.total+' chickens. Dodge barrels!';
  tip='Drag left or right to steer, or use A and D. '+(mayhem?'Two':'Three')+' hits and you crash.'
 }else if(i===2){
  tag='Room '+(a.room+1)+' / 2 · '+(snoring(a)?'Snoring':'Light sleep');
  title=a.stuck?'Crate stuck! Undo that push.':a.awake?'The ogre woke up!':warning&&!snoring(a)?'Stop moving! He’s waking up.':'Push each crate onto a pink target.';
  tip='Swipe or use arrow keys. Bells are loud. Wait to lower noise. Move during snores.';
  $('undo').disabled=!a.history.length||a.delay>0;$('resetRoom').disabled=a.delay>0
 }else if(i===3){
  title='Collect '+state.total+' ice crystals to defeat the dragon.';
  tip='Drag to run or use WASD. Dash through fire and escape the red circles.';
  $('dash').disabled=a.dash>0;label('dashHelp',a.dash>0?Math.ceil(a.dash)+'s':'Space')
 }else{
  title=a.delay>0?'Fish freed! Get ready.':'Keep the marker inside the green zone.';
  tip='Hold to raise tension. Release to lower it. Free three fish before the line snaps.';
  if(a.started)tag='Fishing duel · '+Math.round(a.progress*100)+'% free';$('reel').classList.toggle('down',a.held)
 }
 label('intentLabel',tag);label('intentText',title);label('intentHint',tip)
}
function startMoving(){state.stage.started=true}
function releaseControl(){const a=state.stage;if(a){a.held=false;a.tap=null;a.pointer=null;a.horizontal=0;a.vertical=0;a.throwing=false}}
function stageKey(e,k){
 const a=state.stage,m={a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0],w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1]}[k];
 if(!m&&e.code!=='Space'&&k!=='z'&&k!=='r'&&k!=='q')return false;
 e.preventDefault();if(e.repeat)return true;
 if(state.level===1&&m?.[0])steer(m[0]);
 if(state.level===2){if(m)stepGrid(...m);else if(k==='z')rewind();else if(k==='r')resetRoom()}
 if(state.level===3){if(m){keys.add(k);a.tap=null;startMoving()}else if(e.code==='Space')dash()}
 if(state.level===4&&e.code==='Space')fishHold(true);
 return true
}
document.addEventListener('keyup',e=>{if(e.code==='Space'&&state.level===4&&state.stage)fishHold(false)});
const mapEl=$('map');
mapEl.addEventListener('pointerdown',e=>{
 if(!state.stage||state.mode!=='running'||e.button>0)return;
 const a=state.stage;if(a.pointer!==null)return;
 e.preventDefault();mapEl.setPointerCapture?.(e.pointerId);a.pointer=e.pointerId;
 const [x,y]=mapPoint(e);a.origin=[x,y];if(state.level>=5)missionTouch(a,x,y,true);
 if(state.level===1){startMoving();a.aim=clamp((eventIs(0)?-1:1)*(x-500)/273,-1,1)}
 if(state.level===3){a.tap=[x,y];startMoving()}
 if(state.level===4)fishHold(true)
});
mapEl.addEventListener('pointermove',e=>{
 const a=state.stage;if(!a||a.pointer!==e.pointerId||state.mode!=='running')return;
 const [x,y]=mapPoint(e);
 if(state.level===1)a.aim=clamp((eventIs(0)?-1:1)*(x-500)/273,-1,1);
 if(state.level>=5)missionTouch(a,x,y,false);if(state.level===3)a.tap=[x,y]
});
mapEl.addEventListener('pointerup',e=>{
 const a=state.stage;if(!a||a.pointer!==e.pointerId||state.mode!=='running')return;
 a.pointer=null;
 if(state.level>=5)touchEnd(a);if(state.level===2){
  const [x,y]=mapPoint(e);let dx=x-a.origin[0],dy=y-a.origin[1];
  if(Math.hypot(dx,dy)<24){dx=x-gx(a.p[0]);dy=y-gy(a.p[1])}
  if(Math.max(Math.abs(dx),Math.abs(dy))>28)stepGrid(...(Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]))
 }
 if(state.level===4)fishHold(false)
});
mapEl.addEventListener('pointercancel',releaseControl);
function stageFrame(dt){if(state.level>=5)return missionFrame(dt);
 const a=state.stage;
 a.flash=Math.max(0,a.flash-dt);a.invul=Math.max(0,a.invul-dt);
 if(a.started){
  a.elapsed+=dt;state.elapsed+=dt;
  if(state.level!==1){
   state.time=Math.max(0,state.time-dt);
   if(state.time<10&&!a.warn){a.warn=true;cue(3,4)}
   if(state.time===0){finish(false,'Time’s up. '+['','','Sir Clueless has rented a wedding horse.','The dragon has eaten the ice supply.','The hero just put “fisherman” on his CV.'][state.level]);return}
  }
  ;[null,runRoad,runRoom,runBoss,runLake][state.level](a,dt)
 }
 if(state.mode!=='running')return;
 for(const f of a.fx){f.t-=dt;f.y-=42*dt}a.fx=a.fx.filter(f=>f.t>0);
 stageDraw();if(++frame%3===0)stageHUD()
}
function stageDraw(){if(state.level>=5)return missionDraw();
 ctx.clearRect(0,0,W,H);const a=state.stage;
 [null,drawRoad,drawRoom,drawBoss,drawLake][state.level](a);
 for(const f of a.fx){ctx.globalAlpha=Math.min(1,f.t*3);word(f.str,f.x,f.y,29,f.col);ctx.globalAlpha=1}
 if(a.flash){ctx.fillStyle='rgba(255,30,35,'+a.flash*.6+')';ctx.fillRect(0,0,W,H)}
}
function word(str,x,y,size=24,col='#fff6cc'){
 ctx.save();ctx.fillStyle=col;ctx.font='900 '+size+'px Round, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.max(4,size*.21);ctx.strokeStyle='#21112e';ctx.strokeText(str,x,y);ctx.fillText(str,x,y);ctx.restore()
}
function box(x,y,w,h,color,edge,r=10){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.stroke()}
}
function disk(x,y,r,color,edge){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
 if(edge){ctx.lineWidth=3;ctx.strokeStyle=edge;ctx.stroke()}
}
function sprite(n,x,y,w,flip=false,spin=0){
 if(eventIs(4)&&[0,1,2,3,32,36,48,49,50,51,52,53,54,55,60,61,62,63].includes(n)){spin+=Math.sin(performance.now()/60+x)*.36;y-=Math.abs(Math.sin(performance.now()/90+x))*21}ctx.save();ctx.translate(x,y);ctx.rotate(spin);ctx.scale(flip?-1:1,1);tile(ctx,n,0,0,w);ctx.restore()
}
function shadow(x,y,w){ctx.beginPath();ctx.ellipse(x,y,w*.43,w*.115,0,0,Math.PI*2);ctx.fillStyle='#20132e69';ctx.fill()}
function hint(str,y=565){let w=Math.min(950,Math.max(310,str.length*15+48));box((1000-w)/2,y-27,w,54,'#251532ec','#ffcb5f',13);word(str,500,y,27)}
function pop(str,x,y,col='#ffe16d'){state.stage.fx.push({str,x:clamp(x,105,895),y,col,t:1})}
function gain(points,x,y,id){
 state.score+=points*(state.choice&&!state.scored?2:1);state.scored=true;state.combo++;state.maxCombo=Math.max(state.maxCombo,state.combo);sfx('good');pop('+'+points,x,y);if(id)cue(id,2)
}
function hitPlayer(a,x,y){
 if(a.invul>0||state.mode!=='running')return;
 drama(x,y);state.combo=0;state.misses++;a.flash=.28;a.invul=state.level===1 ? .6 : 1.2;
 state.chaos=Math.min(100,state.chaos+(mayhem?50:34));sfx('bad');cue((state.level===1?[13,29,25]:[17,37,25])[(state.misses-1)%3],4);pop('OUCH!',x,y,'#ff948e');
 if(state.chaos>=100)finish(false,state.level===1?'Barrels win. Steer into the lanes with the chickens.':'Toasty NPC. Dash through danger and run straight for the blue ice.')
}
// Road perspective maps time to distance from the runner.
function steer(d){
 if(state.mode!=='running')return;
 const a=state.stage;startMoving();a.aim=clamp(Math.round(a.aim??a.x)+(eventIs(0)?-d:d),-1,1)
}
function roadWave(a){
 const i=a.count-a.nextRows;
 const choices=[-1,0,1].filter(l=>l!==a.prev);
 let lane=i===0?0:choices[Math.random()<.5?0:1];
 a.prev=lane;
 const free=[-1,0,1].filter(l=>l!==lane);
 if(Math.random()<.5)free.reverse();
 const slots=[{lane,n:3},{lane:free[0],n:13}];
 if(i>0)slots.push({lane:free[1],n:(mayhem&&i>4)||i%3===2?13:9});
 a.waves.push({t:0,span:(mayhem?2.35:2.85)-i*.036,slots});
 a.next=(mayhem?1.38:1.85)-i*.033;a.nextRows--
}
function runRoad(a,dt){
 if(a.nextRows===undefined)a.nextRows=a.count;
 if((a.next-=dt)<=0&&a.nextRows>0)roadWave(a);
 const diff=a.aim-a.x;
 if(Math.abs(diff)>.01)a.dir=Math.sign(diff);
 a.x+=clamp(diff,-dt*3.9,dt*3.9);
 for(const wave of a.waves){
  wave.t+=dt/wave.span;
  if(wave.t>=1&&!wave.done){
   wave.done=true;a.passed++;
   const s=wave.slots.find(o=>Math.abs(o.lane-a.x)<=.5);
   if(!s){state.combo=0;cue(25,1);continue}
   s.taken=true;const x=500+a.x*273;
   if(s.n===13){hitPlayer(a,x,415);if(state.mode!=='running')return}
   else if(s.n===9)gain(67,x,430,16);
   else{
    state.rescues=Math.min(state.total,state.rescues+1);
    gain(125,x,430,[38,22,18,28,10,39,21,4][a.passed%8])
   }
  }
 }
 a.waves=a.waves.filter(w=>w.t<1.3);
 if(a.passed>=a.count&&a.waves.length===0){
  const won=state.rescues>=state.total;finish(won,'You caught '+state.rescues+' of '+state.total+' chickens. Steer into each chicken’s lane before it reaches you.')
 }
}
function roadPoint(lane,t){let p=t*(.45+.55*t);return[500+lane*(43+230*p),283+256*p,p]}
function drawRoad(a){
 for(const side of [-.5,.5]){
  for(let k=0;k<15;k++){
   const t=(k/12+a.elapsed*.38)%1.2,[x,y,p]=roadPoint(side,t),[X,Y]=roadPoint(side,t+.038);
   ctx.beginPath();ctx.strokeStyle='#fff9cfc2';ctx.lineWidth=2+4*p;ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  }
 }
 const time=performance.now()/1000;
 shadow(500,280,65);sprite(0,500,247+Math.sin(time*12)*4,79,true);sprite(3,532,225,47);
 const rows=a.started?a.waves:[{t:.66,slots:[{lane:-1,n:9},{lane:0,n:3},{lane:1,n:13}]}];
 for(const row of rows.slice().reverse())for(const obj of row.slots){
  if(obj.taken)continue;
  const [x,y,p]=roadPoint(obj.lane,row.t),w=(obj.n===9?33:45)*(1+1.23*p);
  shadow(x,y,w);sprite(obj.n,x,y-w*.48-(obj.n===3?Math.abs(Math.sin(time*7))*7:0),w,obj.n===3&&obj.lane>0,obj.n===13?row.t*6:Math.sin(time*4)*.07);
  if(!a.started)word(obj.n===13?'DODGE':obj.n===3?'CATCH':'+67',x,y-w-15,22,obj.n===13?'#ff997e':'#fff888')
 }
 const x=500+a.x*273;
 shadow(x,545,108);if(a.invul<=0||Math.sin(a.elapsed*25)>0)sprite(1,x,487+Math.sin(a.elapsed*19)*4,118,a.dir<0,Math.sin(a.elapsed*15)*.06);
 if(!a.started)hint('Drag left or right to start',587);
 else word('YOU',x,564,20,'#b6ff8b')
}
// Push from behind, lock every crate into a vault. Noise cannot be undone.
const rooms=[
 {start:[1,2],boxes:[[2,2]],goals:[[5,1]],walls:[[0,0],[1,0],[4,2],[4,3],[6,4],[3,4]],bells:[[3,2],[3,1],[2,3]],hard:[[1,3],[4,1]]},
 {start:[0,2],boxes:[[2,1],[3,3]],goals:[[5,2],[1,3]],walls:[[0,0],[3,0],[3,2],[0,4],[5,3],[6,4],[2,4]],bells:[[2,2],[4,1],[4,3],[5,1]],hard:[[4,2],[2,3],[5,0]]}
];
const gx=x=>116+x*96,gy=y=>174+y*95;
const at=(list,x,y)=>list.findIndex(v=>v[0]===x&&v[1]===y);
function loadRoom(a,n){
 const r=rooms[n];Object.assign(a,{room:n,p:r.start.slice(),crates:r.boxes.map(v=>v.slice()),history:[],idle:0,delay:0,bells:[...r.bells,...(mayhem?r.hard:[])],snooze:0,face:1,warning:false,stuck:false});
 state.rescues=n;state.chaos=0
}
function snoring(a){return a.snooze>(mayhem?4.8:3.35)}
function resetRoom(){
 const a=state.stage;if(a.delay>0||state.mode!=='running')return;
 loadRoom(a,a.room);state.misses++;state.combo=0;state.score=a.baseScore||0;cue(34,3);stageHUD()
}
function rewind(){
 const a=state.stage;if(!a.history.length||a.delay>0||state.mode!=='running')return;
 const last=a.history.pop();a.p=last.p;a.crates=last.crates;state.score=last.score;a.stuck=last.stuck;state.rescues=last.done;state.combo=last.combo;sfx('flip');stageHUD()
}
function stepGrid(dx,dy){if(eventIs(0)){dx=-dx;dy=-dy}
 const a=state.stage;if(state.mode!=='running'||a.delay>0)return;
 const r=rooms[a.room],x=a.p[0]+dx,y=a.p[1]+dy,i=at(a.crates,x,y),X=x+dx,Y=y+dy;
 const solid=(u,v)=>u<0||u>6||v<0||v>4||at(r.walls,u,v)>=0;
 if(solid(x,y)||i>=0&&(solid(X,Y)||at(a.crates,X,Y)>=0||at(r.goals,x,y)>=0)){
  pop(i>=0?'Blocked!':'Bump!',gx(x),gy(y)-26);sfx('bad');cue(9,1);return
 }
 startMoving();const bell=at(a.bells,x,y)>=0||i>=0&&at(a.bells,X,Y)>=0;
 const cost=Math.ceil(((i>=0?27:9)+(bell?38:0))*(mayhem?1.24:1)*(snoring(a) ? .23 : 1));
 a.history.push({p:a.p,crates:a.crates.map(v=>v.slice()),score:state.score,done:state.rescues,combo:state.combo,stuck:a.stuck});
 a.p=[x,y];if(dx)a.face=dx;a.idle=0;
 if(i>=0){
  a.crates[i]=[X,Y];
  if(at(r.goals,X,Y)<0){
   const corner=(solid(X-1,Y)||solid(X+1,Y))&&(solid(X,Y-1)||solid(X,Y+1));
   if(corner||X===0||X===6||Y===0||Y===4){a.stuck=true;cue(33,4)}
  }
 }
 state.chaos=Math.min(100,state.chaos+cost);pop('+'+cost+' noise',gx(x),gy(y)-35,bell?'#ff8070':'#fff8b2');
 if(state.chaos>=100){
  a.flash=.3;a.delay=1.15;a.awake=true;cue(17,5);sfx('bad');stageHUD();return
 }
 if(i>=0&&at(r.goals,X,Y)>=0){
  state.rescues++;gain(300,gx(X),gy(Y)-31,a.room?28:11);
  if(state.rescues===(a.room?3:1))a.delay=1.35
 }else{
  sfx(i>=0?'flip':'pick');
  if(state.chaos>=65){a.warning=true;cue(36,4)}
  else if(bell)cue(15,3);
  else if(i>=0)cue(snoring(a)?7:14,1)
 }
 stageHUD()
}
function runRoom(a,dt){
 if(a.delay>0){
  a.delay-=dt;
  if(a.delay<=0){
   if(a.awake){finish(false,'You woke the ogre! Let noise drop between pushes and cross bells while he snores.');return}
   if(a.room===1){finish(true);return}
   a.baseScore=state.score;loadRoom(a,1);cue(19,4)
  }
  return
 }
 const was=snoring(a);a.snooze=(a.snooze+dt)%5.9;a.idle+=dt;
 if(snoring(a)&&!was){sfx('snore');if(state.chaos>50)cue(7,2)}
 if(a.idle>.5)state.chaos=Math.max(0,state.chaos-dt*(mayhem?13:18));
 if(a.warning&&state.chaos<35){a.warning=false;cue(23,2)}
}
function drawRoom(a){
 const r=rooms[a.room],t=performance.now()/1000,snore=snoring(a),angry=state.chaos>=65;
 box(61,119,686,491,'#241837c9','#efbc6e',19);
 for(let row=0;row<5;row++)for(let col=0;col<7;col++){
  const x=gx(col),y=gy(row);
  box(x-46,y-46,92,91,(row+col)%2?'#60863d':'#739c46',null,7);
  if(at(r.walls,col,row)>=0){shadow(x,y+30,87);sprite(43,x,y-5,95);continue}
  if(at(a.bells,col,row)>=0){disk(x,y,34,'#a75417b3','#ffc446');sprite(35,x,y,51)}
  if(at(r.goals,col,row)>=0){disk(x,y,41,'#a62d73','#ffe8ce');sprite(42,x,y-2,78)}
  if(at(a.crates,col,row)>=0){
   shadow(x,y+34,86);sprite(40,x,y-4,81);
   if(at(r.goals,col,row)>=0){disk(x+23,y-25,17,'#55c965','#fff3a1');sprite(29,x+23,y-25,27)}
  }
 }
 const [px,py]=[gx(a.p[0]),gy(a.p[1])];
 shadow(px,py+32,75);sprite(1,px,py-6+Math.sin(t*4)*2,88,a.face<0);
 const center=861;
 box(762,151,200,366,'#21112adb','#ffca67',18);
 word(a.awake?'AWAKE!':snore?'SNORING':angry?'DANGER':'ASLEEP',center,189,26,angry?'#ff8573':snore?'#9fffbc':'#fff3af');
 sprite(a.awake?34:angry&&!snore?33:32,center,294,174+Math.sin(t*3)*5);
 if(!angry)word('z Z',center+45,226+Math.sin(t*3)*5,24);
 box(779,391,164,20,'#190d24','#ffe9ca');if(state.chaos>0)box(779,391,164*state.chaos/100,20,angry?'#ff6655':'#f4c743',null,7);
 word('NOISE '+Math.ceil(state.chaos)+'%',center,441,23);
 word(a.awake?'OOPS!':snore?'MOVE NOW':angry?'WAIT!':'QUIETLY…',center,482,21,snore?'#89ffba':'#ffe8b2');
 if(!a.started)hint('Hide the rings · Swipe or use arrows',67);
 else if(a.delay>0)hint(a.awake?'You woke him!':a.room?'All rings hidden!':'Next room · Two crates',66);
 else hint(a.stuck?'Stuck? Undo your last push':snore?'Snoring! Move now · '+(5.9-a.snooze).toFixed(1)+'s':(angry?'Wait! Snore in ':'Next snore in ')+Math.max(0,(mayhem?4.8:3.35)-a.snooze).toFixed(1)+'s',62)
}
// Evasive movement and timed invulnerability in the dragon arena.
function dash(){
 if(state.mode!=='running')return;
 const a=state.stage;if(a.dash>0)return;
 startMoving();a.boost=.18;a.dash=mayhem?3.6:3;a.invul=Math.max(a.invul,.5);sfx('freeze');cue(35,2)
}
function runBoss(a,dt){
 const t=a.elapsed,phase=state.rescues/state.total;
 a.bossX=500+Math.sin(t*.91)*248;
 a.dash=Math.max(0,a.dash-dt);a.boost=Math.max(0,a.boost-dt);
 const pressed=(k,alt)=>Number(keys.has(k)||keys.has(alt));
 let dx=pressed('d','arrowright')-pressed('a','arrowleft'),dy=pressed('s','arrowdown')-pressed('w','arrowup');
 if(a.tap){dx=clamp(a.tap[0],102,898)-a.x;dy=clamp(a.tap[1],235,560)-a.y}
 if(eventIs(0)){dx=-dx;dy=-dy}const len=Math.hypot(dx,dy);
 if(len>.01){
  a.vx=dx/len;a.vy=dy/len;if(dx)a.dir=Math.sign(dx);
 }
 if(len>.01||a.boost>0){
  const step=Math.min(a.tap&&len>.01?len:Infinity,(a.boost>0?836:308)*dt);
  a.x=clamp(a.x+a.vx*step,102,898);a.y=clamp(a.y+a.vy*step,235,560);
  if(a.tap&&len<=step+.1){a.tap=null;a.boost=0}
 }
 a.shot-=dt;a.blast-=dt;
 if(a.shot<=0){
  const angle=Math.atan2(a.y-134,a.x-a.bossX),speed=(mayhem?240:196)+phase*61;
  const spread=mayhem||phase>=.45?[-.42,0,.42]:[0];
  for(const d of spread)a.fire.push({x:a.bossX,y:134,vx:Math.cos(angle+d)*speed,vy:Math.sin(angle+d)*speed});
  a.shot=(mayhem?1.13:1.39)-phase*.39
 }
 if(a.blast<=0){
  a.zones.push({x:a.x,y:a.y,t:mayhem?1.05:1.4,size:mayhem?125:103});
  if(mayhem)a.zones.push({x:rr(180,820),y:rr(280,510),t:1.32,size:105});
  a.blast=(mayhem?3:4.1)-phase*.75;cue(36,2)
 }
 for(const z of a.zones){
  z.t-=dt;if(z.t<=0&&!z.fired){z.fired=true;if(Math.hypot(a.x-z.x,a.y-z.y)<z.size)hitPlayer(a,a.x,a.y-52)}
 }
 a.zones=a.zones.filter(z=>z.t>-.36);
 for(const f of a.fire){
  f.x+=dt*f.vx;f.y+=dt*f.vy;
  if(Math.hypot(f.x-a.x,f.y-a.y)<44){f.gone=true;hitPlayer(a,a.x,a.y-53)}
 }
 a.fire=a.fire.filter(f=>!f.gone&&f.x>-30&&f.x<1030&&f.y<660);
 if(state.mode!=='running')return;
 if(a.gem&&Math.hypot(a.x-a.gem[0],a.y-a.gem[1])<62){
  state.rescues++;gain(180,a.x,a.y-63,[0,28,18,39,38,10,26,21,4][state.rescues]);a.bolts.push({x:a.x,y:a.y,t:0});
  if(state.rescues>=state.total){a.gem=null;a.invul=2}
  else{
   const right=a.x<500;
   a.gem=[right?rr(662,856):rr(145,338),rr(264,520)]
  }
 }
 for(const b of a.bolts){
  b.t+=dt*2.25;
  if(b.t>=1&&!b.done){
   a.blink=.23;b.done=true;sfx('flip');
   if(!a.gem){finish(true);return}
  }
 }
 a.bolts=a.bolts.filter(b=>!b.done);a.blink=Math.max(0,(a.blink||0)-dt)
}
function drawBoss(a){
 const t=performance.now()/1000;
 for(const z of a.zones){
  disk(z.x,z.y,z.size,z.fired?'#ffb635bd':'#ff382e55','#ff4b35');
  if(z.t>0)disk(z.x,z.y,z.size*Math.max(.02,1-z.t/1.45),'#ff493944','#ffcc4e');
  word(z.fired?'BOOM!':'!',z.x,z.y,46)
 }
 shadow(a.bossX,182,182);if(a.blink)ctx.globalAlpha=.52;
 sprite(36,a.bossX,108+Math.sin(t*3)*8,200);ctx.globalAlpha=1;
 if(a.gem){
  const [x,y]=a.gem;
  disk(x,y,52+4*Math.sin(t*4),'#7af6ff30','#a5fdff');sprite(39,x,y+Math.sin(t*4)*6,82);
  if(!a.started)word('COLLECT',x,y+74,22,'#85fcff')
 }
 for(const f of a.fire){
  disk(f.x,f.y,28,'#ff8c2444');sprite(37,f.x,f.y,63,false,Math.atan2(f.vy,f.vx)-2.36)
 }
 for(const b of a.bolts)sprite(39,b.x*(1-b.t)+a.bossX*b.t,b.y*(1-b.t)+103*b.t,55,false,b.t*4);
 if(a.tap)disk(...a.tap,13,'#83fff866','#fff3b5');
 shadow(a.x,a.y+35,82);
 if(a.invul>0)disk(a.x,a.y,57,'#83efff55','#9bfff8');
 sprite(1,a.x,a.y,90,a.dir<0);if(!a.started)hint('Drag to run or use WASD',571)
}
// Keep line tension within the moving band long enough to release each fish.
function fishHold(held){
 if(state.mode!=='running')return;
 const a=state.stage;if(held&&a.delay<=0)startMoving();
 a.held=held;if(held)sfx('pick')
}
function runLake(a,dt){
 if(a.delay>0){
  a.delay-=dt;if(a.delay<=0){
   if(state.rescues===3){finish(true);return}
   a.progress=0;a.tension=39;a.wave=0;a.stress=0;a.target=50;
   state.chaos=Math.max(0,state.chaos-15);cue(state.rescues===1?30:39,3)
  }
  return
 }
 a.wave+=dt;
 const k=state.rescues,accel=mayhem?1.25:1;
 const rate=(k*.32+.85)*accel;
 a.target=50+(10+k*4)*Math.sin(a.wave*rate)+k*3*Math.sin(a.wave*2.1);
 a.tension=clamp(a.tension+dt*((a.held!==eventIs(0)?35:-27)*accel+Math.sin(a.wave*4)*(3+4*k)),0,100);
 a.inside=Math.abs(a.tension-a.target)<=bandWidth();
 if(a.inside){
  a.progress=Math.min(1,a.progress+dt/(3.6+k*.75));a.stress=0;state.chaos=Math.max(0,state.chaos-dt*3)
 }else{
  a.stress+=dt;
  const extreme=a.tension<6||a.tension>94;
  state.chaos=Math.min(100,state.chaos+dt*(extreme?32:mayhem?15:10));
  if(a.stress>1.1&&!a.alert){
   a.alert=true;state.misses++;state.combo=0;cue(a.tension>a.target?14:31,3);sfx('bad')
  }
  if(state.chaos>=100){finish(false,a.tension<50?'Too loose! Hold to raise the marker into the green band.':'The line snapped! Release sooner to bring the marker down.');return}
 }
 if(a.stress===0)a.alert=false;
 if(a.progress>=1){
  state.rescues++;gain(330,620,302,[0,10,21,28][state.rescues]);a.delay=1.45;
  a.held=false
 }
}
function bandWidth(){return (mayhem?13:17)-1.8*Math.min(state.rescues,2)}
function drawLake(a){
 const t=performance.now()/1000,fishX=660+Math.sin(t*1.6)*115,fishY=386+Math.sin(t*4)*17;
 const endX=fishX+(a.delay>0?460*(1-a.delay/1.45):0);
 sprite(0,165,372,132);sprite(1,74,427,106);
 ctx.beginPath();ctx.moveTo(217,382);ctx.quadraticCurveTo(315,216+a.tension*.5,416,225);ctx.lineWidth=8;ctx.strokeStyle='#351826';ctx.stroke();ctx.strokeStyle='#f6b26a';ctx.lineWidth=4;ctx.stroke();
 if(a.delay<=0){
  ctx.beginPath();ctx.moveTo(416,225);ctx.quadraticCurveTo(fishX-120,368-a.tension,fishX-38,fishY);ctx.lineWidth=3;ctx.strokeStyle='#fcf9cb';ctx.stroke();sprite(47,fishX-37,fishY-37,42)
 }
 ctx.strokeStyle='#c3fcff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(endX,fishY+25,82+Math.sin(t*3)*9,17,0,0,Math.PI*2);ctx.stroke();
 sprite(state.rescues-(a.delay>0?1:0)>=2?45:44,endX,fishY-(a.delay>0?97*Math.sin((1-a.delay/1.45)*Math.PI):0),126,a.delay>0,Math.sin(t*6)*.13);
 box(253,28,494,84,'#211532ee','#ffcd64');
 word(a.delay>0?'FREED!':'FISH '+(1+state.rescues)+'  /  3',500,55,25);
 box(283,79,434,15,'#100d28',null,6);if(a.progress>0)box(283,79,434*a.progress,15,'#84e6ff',null,5);
 box(87,469,826,129,'#1e1536f0','#ffcc56',15);
 const center=139+7.22*a.target,w=bandWidth()*7.22;
 box(139,537,722,31,'#913547','#f3d3a0',10);box(center-w,537,w*2,31,'#63db64','#c8ff90',6);
 const px=139+a.tension*7.22;box(px-7,527,14,52,'#fff9e4','#422130',5);
 word(!a.started?'Hold to raise · Release to lower':a.delay>0?'Fish escaped!':a.inside?'Perfect! Stay in green':a.tension>a.target?'Release!':'Hold!',500,503,28,a.inside?'#b8ff8c':'#fff0af')
}
