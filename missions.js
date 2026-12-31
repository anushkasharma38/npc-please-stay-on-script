'use strict';
const backdrop=new Image();backdrop.src='assets/scenes.png';
const content=[
 ['The Haunted Hotel','Room service','Find three keys, then reach the exit. Hide from the ghost.',48,32,'Three keys, one selfie and a lifetime ban from room service.','Fear','Keys',3,74],
 ['Stop the Wedding','Undercover guest','Swap the rings, cut the garlands and redirect the groom.',49,15,'The ceremony is cancelled. The blacksmith married her career.','Suspicion','Pranks',3,60],
 ['The Floor Is Actually Lava','Volcano rescue','Climb the collapsing bridge and swing up to the hero.',36,35,'You rescued Sir Clueless. He rated the volcano “too spicy”.','Lava','Climb',6,52],
 ['The Great Bank Robbery','Reverse heist','Read the runes, cross the lasers and deposit his loot.',59,16,'All the gold is back. He asked for cashback.','Alarm','Runes',3,75],
 ['Don’t Make a Sound','Echo dungeon','Get the sneezing knight to the door. Fool the blind beast with stones.',51,14,'You got him out before his next sneeze. The monster got an allergy test.','Noise','Gates',3,67],
 ['The Drunk Horse Race','Royal pursuit','Steer through carrots and jump the fences to catch the king’s horse.',52,37,'The king got his horse back. The horse wants a lawyer.','Bruises','Pursuit',100,59],
 ['The NPC Revolution','Final patch','Fix three broken scripts while the villagers hunt you.',55,34,'','Glitches','Fixes',3,80],
 ['The Midnight Disco','Secret show','Copy the villagers’ dance steps before the beat runs out.',54,39,'The ghosts gave you a standing ovation. None of them have legs.','Misses','Steps',12,50],
 ['The Coin Monsoon','Secret treasury','Bounce the royal coins into your bag. Dodge the cursed ones.',9,1,'You turned a rainy day into a payday.','Curses','Coins',12,47]
];
content.forEach(([name,short,desc,art,meme,ending,risk,unit,total,time])=>LEVELS.push({name,short,desc,art,meme,ending,risk,unit,total,time,props:[],goal:'castle',speed:90}));
LEVELS[3].name='Dragon on Duty';LEVELS[4].ending='Three fish are free. The knight has booked a very cheap hotel.';
const numeral='I II III IV V VI VII VIII IX X XI XII ✦ ✦'.split(' ');
const modeFactor=()=>[1,1.22,1.44][profile.tier];
const pt=(x,y)=>({x,y}),gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function approach(a,b,v){let d=gap(a,b);if(!d)return;if(Math.abs(b.x-a.x)>2)a.dir=Math.sign(b.x-a.x);a.x+=(b.x-a.x)*Math.min(1,v/d);a.y+=(b.y-a.y)*Math.min(1,v/d)}
function buttonPad(labels){
 $('special').innerHTML=labels.map((s,i)=>'<button class="power" id="ability'+i+'">'+s+'</button>').join('');
 labels.forEach((s,i)=>{const b=$('ability'+i);b.onclick=()=>act(i)})
}
function holdButton(n,on,off){
 let b=$('ability'+n);b.onclick=null;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);on()};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=off
}
function beginMission(i){
 let f=modeFactor(),l=level();
 let a=state.stage={x:98,y:517,started:false,elapsed:0,dir:1,pointer:null,fx:[],flash:0,invul:0,tap:null,held:false,cd:0,horizontal:0,vertical:0};
 state.mode='running';state.time=Math.round(l.time/f);state.total=l.total;state.chaos=0;
 $('overlay').classList.add('hidden');$('speech').classList.add('hidden');
 label('risk',l.risk);label('goalLabel',l.unit);label('goalText',tierName()+' · '+l.short);
 html('intentIcon',icon(l.art));
 switch(i){
 case 5:
  Object.assign(a,{ghost:pt(826,258),battery:100,lit:true,items:[pt(174,222),pt(513,449),pt(864,527)],spots:[pt(315,367),pt(683,260),pt(732,530),pt(142,423)],escape:pt(891,207),knight:pt(701,204),scare:0,secret:pt(472,187)});
  buttonPad(['Light','Hide']);break;
 case 6:
  Object.assign(a,{aunts:[pt(370,320),pt(715,420),pt(600,198)].slice(0,mayhem?3:2),jobs:[pt(228,220),pt(790,494),pt(531,241)],work:0,pose:false});
  buttonPad(['Blend in','Hold to act']);holdButton(1,()=>{a.held=true;startMoving()},()=>a.held=false);break;
 case 7:
  Object.assign(a,{x:84,y:553,vy:0,vx:0,jumps:2,land:0,lava:620,platforms:[[93,553,164],[282,477,128],[477,404,141],[801,329,148],[562,225,136],[308,155,143],[112,114,128]].map(([x,y,w])=>({x,y,w,base:x,fall:0})),ropes:[pt(640,349),pt(423,189)],grip:-1,loose:0});
  buttonPad(['Left','Jump','Right']);[0,2].forEach(n=>holdButton(n,()=>{a.horizontal=n-1;startMoving()},()=>a.horizontal=0));break;
 case 8:
  Object.assign(a,{vault:pt(890,225),secret:pt(150,208),guards:[pt(378,442),pt(692,240)],beams:[295,598,798],seq:[],entry:[],runes:[pt(158,390),pt(443,240),pt(690,517)],code:false});
  for(let n=0;n<3+profile.tier;n++)a.seq.push(Math.floor(rr(0,3)));
  buttonPad(['Dash','Vault']);break;
 case 9:
  Object.assign(a,{x:72,y:325,beast:pt(500,286),patrol:0,listen:0,ring:0,sneeze:rr(6,10),tiptoe:true,aim:false,stones:5,walk:0,trail:[],doors:[pt(334,170),pt(662,490),pt(927,243)],traps:[[174,315,0],[231,206,1],[259,466,2],[441,178,2],[496,377,1],[544,485,0],[612,257,2],[725,340,0],[791,515,2],[854,215,1]].map(([x,y,k])=>({x,y,k,cool:0}))});
  buttonPad(['Sneak','Throw stone']);break;
 case 10:
  Object.assign(a,{x:214,y:484,z:0,vy:0,miles:0,wobble:0,next:2,objects:[],spawn:1.1,order:0,lead:100,pace:0});
  buttonPad(['Up','Jump','Down']);[0,2].forEach(n=>holdButton(n,()=>{a.vertical=n-1;startMoving()},()=>a.vertical=0));break;
 case 11:
  Object.assign(a,{mobs:[pt(820,234),pt(510,420),pt(920,400)],nodes:[pt(152,190),pt(858,494),pt(525,205)],index:0,repair:0,burst:0});
  buttonPad(['Stun','Hold to fix']);holdButton(1,()=>{a.held=true;startMoving()},()=>a.held=false);break;
 case 12:
  a.x=500;a.y=388;a.beat=1.6;a.steps=Array.from({length:12},()=>Math.floor(rr(0,4)));buttonPad(directions);break;
 case 13:
  a.x=500;a.y=540;a.rain=[];a.next=0;a.order=0;buttonPad(['Left','Right']);[0,1].forEach(n=>holdButton(n,()=>{a.horizontal=n*2-1;startMoving()},()=>a.horizontal=0));break
 }
 cue(l.meme,6);mix();missionHUD();missionDraw()
}
const directions=['Left','Up','Down','Right'],arrows=['◀','▲','▼','▶'],glyphs=['☀','◆','☾'],colors=['#ffd363','#68fcff','#e1afff'];
function axis(neg,pos){return +pos.some(k=>keys.has(k))-+neg.some(k=>keys.has(k))}
const horizontal=()=>axis(['a','arrowleft'],['d','arrowright']),vertical=()=>axis(['w','arrowup'],['s','arrowdown']);
function missionKey(e,k){
 const a=state.stage,i=state.level;
 const d=['a','w','s','d'].indexOf(k),idx=d<0?['arrowleft','arrowup','arrowdown','arrowright'].indexOf(k):d;
 const action=[' ','e','q','f','1','2','3'].includes(k);
 if(idx<0&&!action)return false;
 e.preventDefault();if(e.repeat)return true;
 if(i===12){if(idx>=0)act(eventIs(0)?3-idx:idx);return true}
 if(i===8&&a.code){if(['1','2','3'].includes(k))rune(+k-1);else if(k==='q')closeVault(a);return true}
 if(i===7&&idx===1){act(1);return true}
 if(idx>=0){keys.add(k);a.tap=null;startMoving()}
 else if(i===6||i===11){if(k==='q'||k==='f')act(0);else if(k===' '||k==='e'){a.held=true;startMoving()}}
 else if(i!==13)act(i===7||i===10||k==='e'||k===' '?'1':0);
 return true
}
document.addEventListener('keyup',e=>{if([6,11].includes(state.level)&&state.stage&&[' ','e'].includes(e.key.toLowerCase()))state.stage.held=false});
function missionTouch(a,x,y,down){
 const i=state.level;
 if(i===8&&a.code)return;
 if(i===9&&a.aim){if(down){toss(a,x,y);a.throwing=true}return}if(a.throwing)return;
 if(i===12){if(down)act(clamp(Math.floor((eventIs(0)?1000-x:x)/250),0,3));return}
 startMoving();
 if(i===7){a.horizontal=Math.abs(x-a.x)<18?0:Math.sign(x-a.x);if(down&&y<a.y-34)act(1)}
 else if(i===10){a.tap=[x,clamp(y,405,556)];if(down&&y<360)act(1)}
 else a.tap=[x,y]
}
function touchEnd(a){a.throwing=false;a.horizontal=0;a.vertical=0}
function act(idx){
 if(state.mode!=='running')return;
 idx=+idx;const i=state.level,a=state.stage;
 if(i===8&&a.code){if(idx===3)closeVault(a);else rune(idx);return}
 if(i===12){danceStep(a,idx);return}
 if(i===7||i===10){if(idx===1){startMoving();jump(a)}return}
 if(i===9&&idx===1){if(a.stones){a.aim=!a.aim;showToast(a.aim?'Tap the floor to lure the monster.':'Stone put away.')}else showToast('Out of stones. Walk slowly.');return}
 startMoving();
 if(i===5){
  if(!idx){if(a.battery>0)a.lit=!a.lit;else showToast('Battery dead. Hide to recharge.')}
  else if(a.hidden){a.hidden=false;a.invul=.8;a.tap=null}
  else{let spot=a.spots.find(s=>gap(a,s)<87);if(spot){a.hidden=spot;a.tap=null;a.ghostTarget=pt(a.x<500?852:140,rr(230,525));cue(6,2)}else showToast('Stand beside a bed or cupboard.')}
 }
 if(i===6&&!idx){a.pose=!a.pose;a.work=0}
 if(i===8){
  if(!idx&&a.cd<=0){a.cd=3.2;a.fast=.27;a.invul=.56;sfx('freeze')}
  if(idx){if(gap(a,a.vault)>105)return showToast('Get closer to the vault.');
   if(state.rescues<3)return showToast('Read all three scrolls first.');
   a.tap=null;a.code=true;keys.clear();buttonPad([...glyphs,'Exit']);cue(19,4)}
 }
 if(i===9&&!idx)a.tiptoe=!a.tiptoe;
 if(i===11&&!idx&&a.cd<=0){a.cd=5.5;a.burst=2.16;sfx('freeze');cue(23,4)}
}
function walk(a,dt,speed,minY=175){
 let dx=horizontal(),dy=vertical(),s=speed*dt;
 if(a.tap){dx=a.tap[0]-a.x;dy=a.tap[1]-a.y;if(Math.hypot(dx,dy)<s+1){s=Math.min(s,Math.hypot(dx,dy));a.tap=null}}
 const len=Math.hypot(dx,dy)||1;if(eventIs(0)){dx=-dx;dy=-dy}
 let x=a.x,y=a.y;a.x=clamp(a.x+s*dx/len,49,951);a.y=clamp(a.y+s*dy/len,minY,568);
 if(dx)a.dir=Math.sign(dx);a.moving=Math.hypot(x-a.x,y-a.y);return a.moving
}
function completeStep(a,id,points=225){
 state.rescues++;gain(points,a.x,a.y-68,id);
}
function failHit(a,message,amount=mayhem?50:34){
 if(a.invul>0)return;
 a.invul=1.55;a.flash=.3;state.misses++;state.combo=0;state.chaos=Math.min(100,state.chaos+amount);
 pop('OUCH!',a.x,a.y-58,'#ff826f');sfx('bad');drama(a.x,a.y);cue(29,5);
 if(state.chaos>=100)finish(false,message)
}
function missionFrame(dt){
 const a=state.stage;
 if(a.started){
  for(let key of ['cd','flash','invul'])a[key]=Math.max(0,a[key]-dt);
  a.elapsed+=dt;state.elapsed+=dt;state.time=Math.max(0,state.time-dt);
  if(state.time<=0&&!a.sent)return finish(false,'Out of time. '+level().desc);
  if(state.time<10&&!a.warn){a.warn=true;cue(3,5)}
  ;[hotel,wedding,volcano,robbery,dungeon,race,revolt,disco,shower][state.level-5](a,dt)
 }
 if(state.mode!=='running')return;
 for(let f of a.fx){f.t-=dt;f.y-=40*dt}a.fx=a.fx.filter(f=>f.t>0);
 missionDraw();if(++frame%3===0)missionHUD()
}
function hotel(a,dt){
 const f=modeFactor();
 if(!a.hidden){
  walk(a,dt,215,194);
  a.battery=clamp(a.battery-dt*(a.lit?5*f:0),0,100);if(a.battery===0)a.lit=false;
  for(let key of a.items)if(!key.done&&gap(a,key)<42){key.done=true;completeStep(a,2);a.scare=1.25}
  if(gap(a,a.escape)<47&&state.rescues===3)return finish(true);
  findSecret(a,12);if(state.mode!=='running')return;
 }else{a.battery=Math.min(100,a.battery+dt*14);a.tap=null}
 a.scare-=dt;const g=a.ghost;
 if(a.hidden||a.scare>0)approach(g,a.ghostTarget||a.knight,150*dt);
 else approach(g,a,(a.lit?109:66)*f*dt);
 approach(a.knight,pt(g.x-72,g.y+24),dt*107);
 if(!a.hidden&&gap(a,g)<48&&a.scare<=0){failHit(a,'The ghost photobombed your obituary. Hide in a cupboard to lose it.');a.scare=2.5;a.ghostTarget=pt(500,245)}
}
function wedding(a,dt){
 if(a.sent){a.sent-=dt;if(a.sent<=0)return finish(true);return}
 let t=a.elapsed*modeFactor(),job=a.jobs[state.rescues];
 walk(a,dt,a.pose?97:217,145);
 let seen=false;
 a.aunts.forEach((p,i)=>{
  p.x=[339,688,502][i]+Math.sin(t*.83+i)*118;p.y=[305,390,213][i]+Math.sin(t*.72+i)*92;
  p.angle=t*(i%2?-.96:1.03)+i*2;
  let d=gap(a,p),dot=Math.cos(Math.atan2(a.y-p.y,a.x-p.x)-p.angle);
  if(d<52||d<202&&dot>.77)seen=true
 });
 a.seen=seen&&!a.pose;
 state.chaos=clamp(state.chaos+dt*(a.seen?(a.held?57:40)*modeFactor():-14),0,100);
 if(state.chaos>=100)return finish(false,'Auntie recognised you. Blend in before crossing her golden cone.');
 if(!a.pose&&a.held&&gap(a,job)<80){
  a.work+=dt/1.32;
  if(a.work>=1){
   a.work=0;pop(['Rings swapped!','Garlands cut!','Groom rerouted!'][state.rescues],job.x,job.y+64,'#fff2a1');
   completeStep(a,[11,33,15][state.rescues]);if(state.rescues===3){a.sent=1.55;a.seen=false;cue(15,6)}
  }
 }else a.work=Math.max(0,a.work-dt*.42)
}
function jump(a){
 if(state.level===10){if(a.z<=0){a.vy=557;sfx('pick')}return}
 if(a.grip!==-1){a.grip=-1;a.loose=.52;a.jumps=2}
 if(a.jumps<=0)return;
 a.land=-1;a.jumps--;a.vy=-546;sfx('pick')
}
function volcano(a,dt){
 let t=a.elapsed;const f=modeFactor();
 a.lava=620-t*(480/level().time)*f;state.chaos=clamp((620-a.lava)/5,0,100);a.loose-=dt;
 a.platforms.forEach((p,i)=>{
  p.x=p.base+(i===2||i===4?Math.sin(t*1.9+i)*55:0);
  if(p.fall>0){p.fall+=dt;if(p.fall>.93){p.y+=dt*420;if(i===a.land)a.land=-1}}
 });
 a.ropes.forEach((r,i)=>{let len=i?152:268,theta=Math.sin(t*2.5+i)*.47;r.x=(i?423:640)+Math.sin(theta)*len;r.y=(i?25:71)+Math.cos(theta)*len});
 let dir=horizontal()||a.horizontal;if(eventIs(0))dir=-dir;
 if(dir)a.dir=dir;
 if(a.grip>=0){const r=a.ropes[a.grip];a.x=r.x;a.y=r.y+39;if(a.y>a.lava+4)finish(false,'That rope was not fireproof.');return}
 if(a.land!==-1){
  const p=a.platforms[a.land];a.x+=p.x-(p.lastX??p.x);a.y=p.y
 }
 a.x=clamp(a.x+dir*318*dt,28,972);
 for(const p of a.platforms)p.lastX=p.x;
 if(a.land!==-1&&Math.abs(a.x-a.platforms[a.land].x)>a.platforms[a.land].w/2+13){a.land=-1;a.jumps=1}
 if(a.land===-1){
  const prev=a.y;a.vy+=dt*(eventIs(6)?720:1160);a.y+=a.vy*dt;if(a.y<55){a.y=55;a.vy=Math.max(a.vy,0)}
  if(a.vy>=0){
   a.platforms.forEach((p,i)=>{if(prev<=p.y+1&&a.y>=p.y&&Math.abs(p.x-a.x)<p.w/2+13&&p.fall<.93){
    a.y=p.y;a.vy=0;a.land=i;a.jumps=2;
    if((i===1||i===5)&&!p.fall)p.fall=.01;
    if(i>state.rescues){state.rescues=i;gain(115,p.x,p.y-65,35)}
   }});
   if(a.loose<=0&&a.land<0)a.ropes.forEach((r,i)=>{if(Math.hypot(r.x-a.x,r.y+38-a.y)<48){a.grip=i;sfx('flip');cue(35,2)}})
  }
 }
 if(a.land===6&&a.y<a.lava)return finish(true);
 if(a.y>a.lava+4)finish(false,'Freshly toasted. Jump twice and catch a gold ring on the way down.')
}
function closeVault(a){a.code=false;buttonPad(['Dash','Vault'])}
function rune(n){
 let a=state.stage;
 if(a.seq[a.seq.length-1-a.entry.length]!==n){a.entry=[];failHit(a,'Wrong magic. The seal is a mirror. Read the symbols from right to left.');return}
 a.entry.push(n);sfx('good');
 if(a.entry.length===a.seq.length){gain(500,500,305,1);finish(true)}
}
function robbery(a,dt){
 if(a.code)return;
 a.fast=Math.max(0,(a.fast||0)-dt);
 walk(a,dt,a.fast?685:222,193);findSecret(a,13);if(state.mode!=='running')return;
 a.guards.forEach((g,i)=>{g.x=[391,703][i]+92*Math.cos(a.elapsed*1.4+i);g.y=374+Math.sin(a.elapsed*1.87*modeFactor()+i)*166});
 if(a.guards.some(g=>gap(a,g)<54)||a.beams.some((b,j)=>beamOn(a,j)&&Math.abs(b-a.x)<13)){failHit(a,'Caught on the royal CCTV. Dash through live beams or wait for the gaps.',profile.tier===2?44:mayhem?36:26);if(state.mode!=='running')return}
 a.runes.forEach((p,i)=>{if(!p.done&&gap(a,p)<43){p.done=true;completeStep(a,19);pop(glyphs[a.seq[i]],p.x,p.y-70,colors[a.seq[i]])}});
 if(state.rescues===3&&gap(a,a.vault)<66)act(1)
}
function beamOn(a,i){return (a.elapsed*modeFactor()+i*1.41)%3.5<2.04}
function noise(a,p,amount,life){
 const loud=gap(a.beast,p)<(amount<=3?98:360+amount*5);
 if(p===a)state.chaos=clamp(state.chaos+amount,0,100);
 a.echo={...pt(p.x,p.y),t:.8};
 if(loud||p!==a){a.target=pt(p.x,p.y);a.listen=life}
}
function toss(a,x,y){
 if(!a.stones)return;startMoving();a.aim=false;a.stones--;a.tap=null;
 const p=pt(x,y);noise(a,p,100,3.55);a.stone=p;cue(24,4);sfx('flip');gain(35,a.x,a.y-52)
}
function dungeon(a,dt){
 const ox=a.x,oy=a.y,s=walk(a,dt,a.tiptoe?97:223,99);for(const p of a.doors.slice(0,2)){if(Math.abs(a.y-p.y)>78&&Math.abs(a.x-p.x)<40){if(Math.abs(ox-p.x)>=40)a.x=ox;else a.y=oy}}
 state.chaos=Math.max(0,state.chaos-dt*14);
 a.walk+=s;a.listen-=dt;if(a.echo)a.echo.t-=dt;
 if(a.walk>28){a.walk=0;noise(a,a,a.tiptoe?3:13,a.tiptoe?.6:2.8)}
 a.sneeze-=dt;
 if(a.sneeze<=0){a.sneeze=rr(5,10);noise(a,a,48,3.6);pop('ACHHOO!',a.x,a.y-74);cue(14,6);drama(a.x,a.y)}
 for(const tr of a.traps){tr.cool-=dt;if(tr.cool<=0&&Math.abs(tr.x-a.x)<37&&Math.abs(tr.y-a.y)<36){tr.cool=2.4;noise(a,a,[53,32,65][tr.k],3.2);cue(17,5);sfx('bad')}}
 if(state.chaos>=100){a.listen=3;a.target=pt(a.x,a.y);state.chaos=95}
 const tour=[pt(528,142),pt(841,419),pt(545,550),pt(250,338)];
 const to=a.listen>0?a.target:tour[a.patrol];
 let waypoint=to;
 for(const gate of a.doors.slice(0,2).sort((a1,b1)=>Math.abs(a1.x-a.beast.x)-Math.abs(b1.x-a.beast.x))){
  if((a.beast.x-gate.x)*(to.x-gate.x)<0&&Math.abs(a.beast.y-gate.y)>43){
   waypoint=pt(gate.x+Math.sign(a.beast.x-gate.x)*43,gate.y);break
  }
 }
 approach(a.beast,waypoint,dt*(a.listen>0?163:77)*modeFactor());
 if(a.listen<=0&&gap(a.beast,to)<7)a.patrol=(a.patrol+1)%4;
 if(gap(a.beast,a)<47)return finish(false,'The blind monster heard you. Throw a stone far behind it before crossing.');
 if(gap(a,a.doors[state.rescues])<64){completeStep(a,6);if(state.rescues===3)finish(true)}
}

function race(a,dt){
 const f=modeFactor();a.next-=dt;a.spawn-=dt;a.miles+=dt*325*f;
 if(a.next<=0){a.next=rr(1.5,3);a.wobble=rr(-104,104)}
 a.wobble*=Math.exp(-dt*.91);
 let dy=vertical()||a.vertical;if(a.tap){dy=clamp((a.tap[1]-a.y)/14,-1,1);if(Math.abs(a.tap[1]-a.y)<2)a.tap=null}
 a.y=clamp(a.y+dt*(dy*(eventIs(0)?-232:232)+a.wobble),397,561);
 a.z=Math.max(0,a.z+a.vy*dt);a.vy-=dt*(eventIs(6)?720:1240);
 if(a.spawn<=0){
  const type=['carrot','fence','guest','carrot','fence','carrot','guest'][a.order++%7],y=rr(416,550);
  a.objects.push({x:1083,y,type});a.spawn=rr(1.45,1.89)/f
 }
 a.lead-=dt*(2.28/f);
 for(let o of a.objects){
  const prev=o.x;o.x-=dt*329*f;
  if(prev>a.x&&o.x<=a.x){
   const near=Math.abs(o.y-a.y)<54;
   if(o.type==='carrot'){if(near&&a.z<68){o.gone=true;a.lead-=10;gain(135,a.x,272,28)}}
   else if(o.type==='fence'&&a.z>40){gain(110,a.x,246,18);a.lead-=5}
   else if(o.type==='fence'||near){
    if(a.invul<=0)a.lead=Math.min(100,a.lead+7);
    failHit(a,'The horse has requested a sober NPC. Jump early and steer around villagers.',[25,34,50][profile.tier]);if(state.mode!=='running')return
   }
  }
 }
 a.objects=a.objects.filter(o=>!o.gone&&o.x>-95);state.rescues=clamp(Math.floor(100-a.lead),0,100);
 if(a.lead<=0)finish(true)
}
function revolt(a,dt){
 let f=modeFactor();a.burst-=dt;
 walk(a,dt,250,142);
 const node=a.nodes[state.rescues],close=gap(node,a)<79;
 if(a.burst<=0)a.mobs.forEach((m,i)=>{
  const phase=a.elapsed*2+i*2.09;
  approach(m,pt(a.x+51*Math.sin(phase),a.y+46*Math.cos(phase)),dt*(74+14*i+state.rescues*14)*f);
  if(gap(m,a)<41&&a.invul<=0){failHit(a,'You were voted out by the extras. Stun the crowd before a long repair.',profile.tier===2?45:mayhem?34:26);m.x=m.x>500?52:944;m.y=325}
 });
 if(state.mode!=='running')return;
 if(close&&a.held){
  a.repair+=dt/(1.34+state.rescues*.31);
  if(a.repair>=1){a.repair=0;completeStep(a,34,305);a.burst=1.12;a.cd=Math.min(a.cd,2.25);
   if(state.rescues===3)return finish(true);
   a.mobs.push(pt(a.x<500?942:62,240));a.nodes.forEach((p,i)=>{if(i===2)p.x=rr(385,642)})}
 }else a.repair=Math.max(0,a.repair-dt*.084)
}
function danceStep(a,n){
 startMoving();a.beat=1.62/modeFactor();a.spin=.4;
 if(n===a.steps[state.rescues]){completeStep(a,22,121);if(state.rescues===state.total)finish(true)}
 else{a.invul=0;failHit(a,'The DJ just put you on mute. Follow the arrows.',25)}
}
function disco(a,dt){
 a.spin=Math.max(0,(a.spin||0)-dt);if((a.beat-=dt)<=0)danceStep(a,-1)
}
function shower(a,dt){
 let dx=horizontal()||a.horizontal;if(a.tap)dx=clamp((a.tap[0]-a.x)/14,-1,1);
 a.x=clamp(a.x+dx*455*dt*(eventIs(0)?-1:1),50,950);a.dir=Math.sign(dx)||a.dir;
 if((a.next-=dt)<0){a.next=.83/modeFactor();a.rain.push({x:rr(100,900),y:44,bad:a.order++%3===2})}
 a.rain.forEach(r=>{
  r.y+=dt*245*modeFactor()*(eventIs(6)?.56:1);
  if(!r.gone&&Math.abs(r.y-a.y)<38&&Math.abs(r.x-a.x)<73&&state.mode==='running'){
   r.gone=true;if(r.bad)failHit(a,'Cursed gold. The bank has blocked your account.');
   else{completeStep(a,1);if(state.rescues===state.total)finish(true)}
  }
 });
 a.rain=a.rain.filter(r=>r.y<677&&!r.gone)
}
function missionHUD(){
 const a=state.stage,i=state.level;if(!a)return;
 const risk=clamp(Math.ceil(state.chaos),0,100);
 label('score',state.score.toLocaleString());label('rescues',state.rescues+' / '+state.total);label('chaosText',risk+'%');label('time',fmt(state.time));
 $('time').style.color=state.time<11?'#ff8960':'';
 $('chaosFill').style.width=risk+'%';$('chaosFill').style.background=risk>=65?'#ff5755':'#e9b14b';
 $('game').classList.toggle('danger-zone',risk>=65);
 let name=level().short,task=level().desc,tip='Move with WASD or drag on the scene.';
 const cd=()=>a.cd>0?Math.ceil(a.cd)+'s':'';
 switch(i){
 case 5:name='Battery '+Math.ceil(a.battery)+'% · '+(a.hidden?'Hiding':a.lit?'Light on':'Light off');
  task=a.hidden?'You’re safe. Let the ghost pass.':state.rescues<3?'Collect three keys. Avoid the ghost!':'Reach the green exit!';
  tip='Drag or WASD. Q toggles light. Space hides near furniture and recharges.';label('ability0',a.lit?'Light off':'Light on');label('ability1',a.hidden?'Leave':'Hide');break;
 case 6:name=a.pose?'Guest disguise · Safe':a.seen?'Auntie is watching!':'Out of sight';
  task=a.pose?'Leave cover to tamper with the wedding.':['Swap the rings.','Cut the garlands.','Redirect the groom!'][state.rescues]||'Groom diverted!';
  tip='Drag or WASD. Q blends in. Hold Space near the gold marker to act.';label('ability0',a.pose?'Leave cover':'Blend in');break;
 case 7:task=a.grip>=0?'Jump off the rope at the top of its swing.':'Climb to the stranded hero!';
  tip='A / D to move. Space jumps twice. Catch rings as you fall. Red boards break!';break;
 case 8:name=a.code?'Magic seal':'Reverse heist · '+(a.invul>0?'Shielded':'Under surveillance');
  task=a.code?'Enter the symbols backwards to return the gold.':state.rescues===3?'Reach the vault with the stolen money!':'Collect all three numbered clues.';
  tip=a.code?'Tap the runes or press 1, 2, 3. Q closes the lock.':'Drag or WASD. Q dashes through beams. Dodge guards and red lasers.';
  if(!a.code)label('ability0',cd()||'Dash');break;
 case 9:name='Sneeze in '+Math.ceil(a.sneeze)+'s · '+(a.tiptoe?'Sneaking':'Running');
  task=a.aim?'Tap the floor to throw your stone.':'Lead him through the glowing gates.';
  tip='Drag or WASD. Q switches speed. Space aims a stone. Avoid glass, bells and boards.';label('ability0',a.tiptoe?'Run':'Sneak');label('ability1',a.aim?'Cancel':'Stones ×'+a.stones);break;
 case 10:task='Catch the king’s horse. Carrots give a boost!';
  tip='Drag or W / S to steer. Space jumps fences. Ride around villagers.';break;
 case 11:name=['Inventory.exe','Dialogue.exe','Reality.exe'][state.rescues]||'All systems go';
  task='Repair the glowing console. Escape the mob!';
  tip='Drag or WASD. Hold Space to fix. Q stuns the crowd for a moment.';label('ability0',cd()||'Stun');break;
 case 12:task='Copy the highlighted dance step!';tip='Use the arrow keys or tap the matching direction.';break;
 case 13:task='Catch gold coins. Avoid red curses.';tip='Move with A / D or drag across the vault.';break;
 }
 label('intentLabel',name);label('intentText',task);label('intentHint',tip)
}
// Each arena is drawn in logical 1000 × 625 world units.
function scenery(n,offset=0){
 if(!backdrop.naturalWidth)return;
 let w=backdrop.naturalWidth/2,h=backdrop.naturalHeight*.444,y=n>1?h+2:1;
 if(n>1)h=backdrop.naturalHeight-y;
 const draw=x=>ctx.drawImage(backdrop,n%2*w+1,y,w-2,h-2,x,0,1001,625);
 draw(-offset);if(offset)draw(1000-offset)
}
function stroke(x,y,X,Y,color,w=3){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
}
function actor(n,p,w=82,flip=false,bounce=1,spin=0){
 const t=performance.now()/1000;
 shadow(p.x,p.y+3,w*(1+Math.sin(t*4+p.x)*.047));
 sprite(n,p.x,p.y-w*.45-Math.abs(Math.sin(t*(bounce===1?3:10)+p.x*.014))*bounce,w,flip,spin)
}
function player(a,n=1){
 if(a.invul>0&&Math.sin(a.elapsed*27)<-.15)ctx.globalAlpha=.48;
 actor(n,a,state.level===7?61:78,a.dir<0,a.moving||horizontal()||a.land<0?6:1,a.flash?.24:0);ctx.globalAlpha=1;
 if(!a.started)word('YOU',a.x,a.y-(state.level===7?76:95),19,'#ceff8c')
}
function target(p,title,n,size=61,isOn=true){
 let r=size*.64+4*Math.sin(performance.now()/189);
 disk(p.x,p.y,r,isOn?'#9f5e1288':'#24163493',isOn?'#ffd969':'#c6adcc');
 if(n>=0)sprite(n,p.x,p.y,size);
 if(title)word(title,p.x,p.y-r-17,20,isOn?'#ffe794':'#d5cbe9')
}
function progressBar(x,y,t,w=142,c='#8dff9e'){
 x=clamp(x,w/2+5,995-w/2);box(x-w/2,y,w,15,'#241731','#f9d889',6);
 if(t>0)box(x-w/2+3,y+3,(w-6)*Math.min(1,t),9,c,null,4)
}
function petals(t,rain=false){
 for(let i=0;i<(rain?75:26);i++){
  let x=(i*367-t*(rain?146:24)+24000)%1000,y=(i*83+t*(rain?495:54))%650;
  if(rain)stroke(x,y,x-6,y+18,'#99dfff68',2);else{ctx.fillStyle=i%2?'#ffc6f0':'#fff1b3';ctx.fillRect(x+Math.sin(t+i)*12,y,7,5)}
 }
}
function flames(x,y,t,n=16){
 for(let i=0;i<n;i++){
  const f=(i*.136+t*.93)%1;disk(x+(i%5-2)*5+Math.sin(i+t)*6,y-f*52,(1-f)*10,i%2?'#ff702b':'#ffdd63')
 }
}
function missionDraw(){
 const a=state.stage;ctx.clearRect(0,0,W,H);
 ctx.save();[hauntArt,weddingArt,lavaArt,bankArt,dungeonArt,raceArt,revoltArt,discoArt,coinArt][state.level-5](a,performance.now()/1000);
 for(let f of a.fx){ctx.globalAlpha=Math.min(1,f.t*3);word(f.str,f.x,f.y,27,f.col)}ctx.globalAlpha=1;
 if(a.flash){ctx.fillStyle='rgba(255,30,35,'+a.flash*.63+')';ctx.fillRect(0,0,W,H)}
 ctx.restore()
}
function hauntArt(a,t){
 scenery(2);
 a.spots.forEach((p,i)=>{actor(56+i%2,p,108);if(gap(a,p)<86)word(a.hidden===p?'SAFE':'HIDE',p.x,p.y-121,21,'#afffa3')});
 for(const p of a.items)if(!p.done)target(p,'',58,49);
 actor(0,a.knight,68,false,4);
 let x=a.knight.x+30,y=a.knight.y-49;
 box(x,y,16,28,'#1b1132','#b4ffff',3);if(t%4<.21)disk(x+8,y+2,22,'#fffadbc2');
 actor(48,a.ghost,104,true,11);
 if(!a.hidden)player(a);
 const g=ctx.createRadialGradient(a.x,a.y-46,32,a.x,a.y-46,a.lit?249:106);g.addColorStop(0,'#14124500');g.addColorStop(.6,'#100e3842');g.addColorStop(1,'#080922cc');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(const p of a.items)if(!p.done)word('✦',p.x,p.y,30,'#fff392');
 const p=a.escape;box(849,111,84,107,'#210d2a9c',state.rescues===3?'#aaff8b':'#b595b2');word('EXIT',p.x,164,24,state.rescues===3?'#aaff8b':'#eac0a7');
 secretArt(a,t);sprite(48,a.ghost.x,a.ghost.y-53+Math.sin(t*4)*9,84,true);
 if(!eventIs(2))word('Selfie?',a.knight.x,a.knight.y-94,19);
 if(!a.started)hint('Follow the gold sparkles · Drag to move',54);
 else{progressBar(154,51,a.battery/100,174);word('BATTERY',154,32,18);if(a.hidden)word('HIDING',a.hidden.x,a.hidden.y-67,22,'#afffa3')}
}
function weddingArt(a,t){
 ctx.fillStyle='#356934cf';ctx.fillRect(0,120,W,505);
 box(65,145,870,445,'#72a449ea','#e1dc72',28);
 box(459,120,142,505,'#98254a','#f7c967',4);
 for(let i=0;i<11;i++){sprite(43,51,147+i*46,69);sprite(43,951,147+i*46,69)}
 for(let i=0;i<8;i++){for(const x of [472,589])disk(x,165+60*i,5,'#ffdb62')}
 a.aunts.forEach(p=>{ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.arc(p.x,p.y,202,(p.angle||0)-.69,(p.angle||0)+.69);ctx.closePath();ctx.fillStyle=a.seen?'#ff4f3278':'#ffe66482';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#ffeb82';ctx.stroke()});
 actor(2,pt(613,155),68,true);actor(0,pt(454-(a.sent?235*(1.55-a.sent):0),156+(a.sent?234*(1.55-a.sent):0)),77,true,a.sent?6:1);
 a.jobs.forEach((p,i)=>{if(i>=state.rescues)target(p,['RINGS','GARLANDS','GROOM'][i],[22,35,6][i],65,i===state.rescues);else sprite(29,p.x,p.y,39)});
 a.aunts.forEach(p=>actor(49,p,94,Math.cos(p.angle)<0,3));
 player(a,61);petals(t);
 if(a.work)progressBar(a.x,a.y-109,a.work);
 if(a.pose)word('Just a guest',a.x,a.y-86,19,'#afffa3');
 if(!a.started)hint('Avoid the watchful aunties',40);if(a.sent)hint('Free buffet this way! · Groom diverted',50)
}
function lavaArt(a,t){
 scenery(0);
 for(const [i,p] of a.platforms.entries()){
  const b=i===1||i===5;
  box(p.x-p.w/2,p.y,p.w,26,b?'#ad4836':'#554262',b?'#ff9563':'#b49fb5',5);
  for(let x=0;x<p.w-8;x+=22)box(p.x-p.w/2+x,p.y,20,11,b?'#fa825a':'#ab8d9e',null,3);
  if(b)word('!',p.x,p.y+16,21);
 }
 for(const [i,r] of a.ropes.entries()){
  stroke(i?423:640,i?25:71,r.x,r.y,'#47263a',10);stroke(i?423:640,i?25:71,r.x,r.y,'#ffbc57',5);disk(r.x,r.y,19,'#a53505aa','#ffdc51')
 }
 actor(0,pt(109,113),64);player(a);
 const y=a.lava;ctx.fillStyle='#ec3e13';ctx.fillRect(0,y,W,625-y);
 for(let i=0;i<58;i++){let h=y+5*Math.sin(t*5+i*.32);disk(i*18,h,13,'#ffda49');if(i%6===0)flames(i*18,h+5,t+i,8)}
 if(!a.started)hint('Double jump · Climb back to the left',74);
 if(a.grip>=0)word('JUMP!',a.x,a.y-82,24)
}
function bankArt(a,t){
 scenery(3);
 for(const [i,x] of a.beams.entries()){
  let hot=beamOn(a,i);stroke(x,176,x,581,hot?'#ff2d4d77':'#73ffa449',14);stroke(x,176,x,581,hot?'#ffaba0':'#67ffab68',4);
  for(let y of [175,581])disk(x,y,9,hot?'#ff3553':'#83ee9a','#27143e')
 }
 secretArt(a,t);actor(59,a.vault,108);word('VAULT',888,98,22);
 a.guards.forEach(p=>actor(50,p,89,p.dir<0,5));
 a.runes.forEach((p,i)=>{if(!p.done){target(p,'CLUE '+(i+1),7,73)}});
 player(a);box(246,22,508,83,'#1c102fed','#ffdf76');
 word('Royal seal',351,62,25);
 a.seq.forEach((q,i)=>{let known=a.runes[i%3].done;word(known?glyphs[q]:'?',476+i*57,62,36,known?colors[q]:'#a4a5bc')});
 if(a.code){
  ctx.fillStyle='#1a1133c4';ctx.fillRect(0,0,1000,625);
  box(165,127,670,338,'#221934','#ffcf6d',18);word('Return the stolen gold',500,183,32);
  word('Mirror lock · Read the seal from RIGHT to LEFT',500,231,22);
  a.seq.forEach((q,i)=>{let x=500+(i-(a.seq.length-1)*.5)*88;word(glyphs[q],x,304,51,colors[q]);word(i>=a.seq.length-a.entry.length?'✓':'–',x,367,36,i>=a.seq.length-a.entry.length?'#acff85':'#fff3b6')});
  word('1  ☀      2  ◆      3  ☾',500,422,26)
 }
}

function dungeonArt(a,t){
 ctx.fillStyle='#1e152b';ctx.fillRect(0,0,W,H);
 for(let j=0;j<11;j++)for(let k=-1;k<12;k++){let x=k*96+(j%2)*48,y=j*60;
  box(x+1,y+1,93,56,['#342b4a','#393450','#413552','#342f4d'][(k*7+j*3+12)%4],null,6);
  stroke(x+9,y+4,x+86,y+4,'#66526d66',4)
 }
 for(let x of [52,259,751,946]){for(let y of [90,606]){disk(x,y-22,68,'#f96c201f');box(x-6,y-22,12,32,'#955645','#2c182f');flames(x,y-12,t+x)}}
 for(let j=0;j<2;j++){const x=334+j*328;for(let y=0;y<640;y+=60){
  if(Math.abs(y-a.doors[j].y)<88)continue;
  box(x-25,y,51,57,'#68617c','#211731',7);box(x-20,y+4,39,7,'#968cac',null,3)
 }}
 a.doors.forEach((p,i)=>{if(i>=state.rescues)target(p,i===2?'EXIT':'GATE '+(i+1),i===2?28:58,58,i===state.rescues);else sprite(29,p.x,p.y,34)});
 for(let o of a.traps){
  if(o.cool>0)ctx.globalAlpha=.42;
  if(o.k===0){disk(o.x,o.y,31,'#72c4e12a','#94eaff');
   for(let i=0;i<7;i++){let x=o.x+Math.sin(i*6.92)*18,y=o.y+Math.cos(i*12.09)*16;ctx.beginPath();ctx.moveTo(x-7,y+5);ctx.lineTo(x+4,y-11);ctx.lineTo(x+9,y+2);ctx.fillStyle='#c1f3ff';ctx.fill()}
  }else if(o.k===1){for(let i=0;i<4;i++)box(o.x-34,o.y-25+i*13,68,13,i%2?'#935a37':'#c98c50','#381e32',2)}
  else{stroke(o.x,o.y-60,o.x,o.y-13,'#caa884',4);sprite(35,o.x,o.y-8,61)}
  ctx.globalAlpha=1
 }
 if(a.echo?.t>0)disk(a.echo.x,a.echo.y,20+(.8-a.echo.t)*107,'#fff1bd13','#ffe4a687');
 if(a.stone&&a.listen>0)disk(a.stone.x,a.stone.y,11,'#868397','#fbf6d7');
 actor(0,pt(a.x>111?a.x-60:a.x+61,a.y-20),60,false,2);
 actor(51,a.beast,137,a.beast.dir<0,6);word(a.listen>0?'I HEAR YOU':'?',a.beast.x,a.beast.y-142,21,'#ffcf71');
 player(a);
 if(a.sneeze<2.3)word('Aaaah…',a.x,a.y-108,23,'#ff9972');
 if(!a.started||a.aim)hint(a.aim?'Tap anywhere to distract it':'Quiet steps · Distract it with stones',51)
}
function raceArt(a,t){
 scenery(1,a.miles*.076%1000);
 ctx.fillStyle='#a56338';ctx.fillRect(0,387,1000,193);
 for(let k=0;k<36;k++){
  let x=(k*31-a.miles+53000)%1100-50;
  for(let y of [394,569]){let v=5+Math.sin(k*99)*3;box(x,y,32,v,'#c68441',null,2)}
 }
 for(let j=0;j<236;j++){
  let x=(j*73-a.miles+76000)%1091-42,y=395+(j*j*43+j*17)%176,v=4+((j*7)%17);
  ctx.fillStyle=['#90512b','#b7763f','#ca8a49','#844629','#cb9454'][j%5];ctx.fillRect(x,y,v,2+(j%4));
  if(j%7===1){ctx.fillStyle='#d79a61';ctx.fillRect(x+3,y-2,v*.6,3)}
 }
 for(let y of [387,577])stroke(0,y,1000,y,'#efc16c',6);
 for(let o of a.objects){
  if(o.type==='fence'){
   for(let y of [409,481,553]){
    box(o.x-11,y-64,22,82,'#8d4823','#412032',4);box(o.x-32,y-55,64,28,'#e7b169','#43223a',6);
    word('!',o.x,y-40,21)
   }
  }else if(o.type==='guest')actor(49,o,88);
  else{
   disk(o.x,o.y-20,32,'#532e28ba','#fbe55e');
   for(let i=-1;i<2;i++)stroke(o.x,o.y-28,o.x+8*i,o.y-44,'#96e249',7);
   for(let i=0;i<8;i++)stroke(o.x-i,o.y-27+i*3,o.x+16-i*3,o.y-27+i*3,'#ff8e22',5)
  }
 }
 if(!eventIs(2))actor(53,pt(a.x+94+a.lead*5.7,426+Math.sin(t*1.9)*24),eventIs(5)?214:132,false,9,Math.sin(t*13)*.054);
 shadow(a.x,a.y,133);sprite(52,a.x,a.y-a.z-62-Math.abs(Math.sin(t*8))*9,158,false,Math.sin(t*12)*.063-a.vy*.00015*(a.z>0));
 if(!a.started)hint('Steer up and down · Jump wooden fences',76);
 else if(Math.abs(a.wobble)>43)word('WHOA!',a.x,a.y-a.z-162,26,'#ffe080')
}
function revoltArt(a,t){
 ctx.fillStyle='#2a144d73';ctx.fillRect(0,0,W,H);
 box(45,124,910,470,'#211744a3','#91ecff',20);
 for(let i=0;i<11;i++)stroke(58,135+i*44,945,135+i*44,'#badeff25',2);
 ['ITEMS','DIALOGUE','REALITY'].forEach((s,i)=>{
  const p=a.nodes[i];
  box(p.x-67,p.y-37,134,75,'#21132f',i===state.rescues?'#99ffdb':i<state.rescues?'#4aa185':'#ed85be');
  word(s,p.x,p.y-15,18);
  word(i===state.rescues?'FIX ME':i<state.rescues?'OK':'404',p.x,p.y+13,22,i<=state.rescues?'#a1ffbe':'#ff647d')
 });
 actor(0,pt(925,148),71);
 for(let [i,m] of a.mobs.entries()){
  actor([55,2,49,55,50][i],m,76,m.dir<0,5);
  word(a.burst>0?'✦ ✦':(['I QUIT!','NO MORE QUESTS','I’M CODE?!','NO LOOT','UNION!'])[i],clamp(m.x,90,910),m.y-91,17,a.burst>0?'#9df9ff':'#ffa893')
 }
 player(a);if(a.repair)progressBar(a.x,a.y-109,a.repair);
 if(t%2.35<.31)for(let j=0;j<13;j++){let y=(Math.floor(t*24)*27+j*79)%610;ctx.drawImage(canvas,0,y,960,8,j%2?30:-17,y,960,8);stroke(312,y,677,y,j%2?'#74fdfa77':'#ff6ee991',3)}
 if(!a.started)hint('The villagers just read the source code',62)
}
function discoArt(a,t){
 scenery(2);
 for(let j=0;j<5;j++)for(let i=0;i<9;i++)box(i*112,j*54+349,108,50,['#cf4980','#358da9','#6231b9','#ec9a54'][(i+j+Math.floor(t*3))%4]);
 actor(55,pt(300,410),203,false,14,Math.sin(t*5)*.23);actor(1,pt(700,410),189,true,14,Math.sin(t*6)*.28);
 word('Mirror the villagers',500,68,33);progressBar(500,122,a.beat*modeFactor()/1.62,500);
 for(let j=0;j<4;j++){let x=j*250+125,on=a.steps[state.rescues]===j;disk(x,514,62,on?'#ffbf35':'#1f1534',on?'white':'#ab96cb');word(arrows[j],x,513,46)}
}
function coinArt(a,t){
 scenery(3);for(let o of a.rain){if(o.bad)disk(o.x,o.y,32,'#e02534','#ffbcb2');sprite(o.bad?12:9,o.x,o.y,57,false,t*2)}
 player(a);sprite(5,a.x,a.y+4,79);if(!a.started)hint('Catch the gold · Dodge red potions',82)
}
