'use strict';
const $=id=>document.getElementById(id);
const W=1000,H=625;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const LOC = {
 castle:[528,140], inn:[260,184], cave:[830,171], forge:[225,350], market:[238,493], pond:[747,471], square:[490,355], road:[412,260], south:[475,424], east:[661,350], well:[548,325]
};
const EVENTS = {
 chair:{name:'Grand Theft Chair',tool:'move',icon:'🪑',pos:'market',quote:'“Ooh! A free chair. I’m taking it!”',hint:'Move the chair before it becomes royal property.',win:'The chair has been relocated to a witness protection program.',fail:'He stole a chair. The merchant demands reparations.'},
 wall:{name:'A Very Solid Door',tool:'sign',icon:'🪧',pos:'road',quote:'“This wall MUST be a secret entrance!”',hint:'Flip the misleading sign toward the actual road.',win:'The hero has discovered an advanced concept: doors.',fail:'He headbutted a wall. The wall won.'},
 question:{name:'Dialogue Loop',tool:'quest',icon:'💬',pos:'square',quote:'“What is the quest? What is the quest? What is the—”',hint:'Give him a shiny new fake quest to break the dialogue loop.',win:'He accepted a quest to stop asking about quests.',fail:'He asked the same question 43 times.'},
 barrel:{name:'Barrel Appreciation',tool:'move',icon:'🛢️',pos:'inn',quote:'“I need this barrel for... lore reasons.”',hint:'Move the valuable barrel away.',win:'The barrel is safe. It did not consent to adventure.',fail:'The innkeeper is missing an entire barrel.'},
 potion:{name:'Forbidden Smoothie',tool:'hide',icon:'🧪',pos:'well',quote:'“Free green juice! The skull label is probably fine.”',hint:'Hide the suspicious potion before he drinks it.',win:'Mystery potion confiscated. Hero still alive.',fail:'He drank the potion and insists he is a frog.'},
 chickens:{name:'Chicken Diplomacy',tool:'quest',icon:'🐔',pos:'market',quote:'“I shall unite the chickens under one banner!”',hint:'Give him a fake royal chicken inspection elsewhere.',win:'He has been appointed Minister of Not Here.',fail:'The chicken uprising has delayed the storyline.'},
 sword:{name:'Not a Toy',tool:'hide',icon:'⚔️',pos:'forge',quote:'“I wonder if I can juggle three swords!”',hint:'Hide the sharp objects before his demonstration.',win:'The swords are secured. Everyone still has eyebrows.',fail:'The blacksmith banned him from the forge.'},
 anvil:{name:'Anvil Inventory',tool:'move',icon:'🪨',pos:'forge',quote:'“An anvil is just a very heavy collectible.”',hint:'Move the anvil away from the hero.',win:'The anvil will not be joining the adventure.',fail:'He tried to carry the anvil and fell over.'},
 wedding:{name:'Unexpected Romance',tool:'quest',icon:'💍',pos:'forge',quote:'“Forget the dragon. I shall marry the blacksmith!”',hint:'Distract him with an urgent fake royal engagement quest.',win:'Wedding canceled. Saving the kingdom is back on.',fail:'He booked a wedding venue. There were deposits.'},
 tavern:{name:'Wrong Way to Glory',tool:'sign',icon:'🪧',pos:'inn',quote:'“The sign says Dragon Tavern. That must be the dragon.”',hint:'Flip the sign toward the real cave.',win:'A rare case of correct navigation has occurred.',fail:'He ordered seventeen root beers instead.'},
 cave:{name:'Dragon Performance Review',tool:'quest',icon:'🐉',pos:'cave',quote:'“Can I challenge the dragon to a dance battle?”',hint:'Offer a fake quest: inspect the dragon’s treasure first.',win:'He agreed to approach the dragon, with minimal choreography.',fail:'The dragon is deeply offended by his dance moves.'},
 fishing:{name:'Professional Fisherman',tool:'hide',icon:'🎣',pos:'pond',quote:'“An epic kingdom-saving quest? Sorry, the fish are biting.”',hint:'Hide the fishing rod before he casts it.',win:'He has reluctantly retired from professional fishing.',fail:'He founded the Bramblewick Angling Club.'},
 bait:{name:'The Legendary Bait',tool:'move',icon:'🪱',pos:'pond',quote:'“THAT worm is my destiny.”',hint:'Move the bait box far from the fishing dock.',win:'The worms are safe and the plot lives another day.',fail:'He bought enough bait for an entire fiscal year.'},
 fishsign:{name:'Fisherman’s Shortcut',tool:'sign',icon:'🪧',pos:'east',quote:'“This sign says EPIC LOOT at the pond. Bye!”',hint:'Flip the sign back toward the castle.',win:'The legendary loot is now conveniently at the castle.',fail:'He went to the pond again. Of course.'},
 crown:{name:'Royal Relocation',tool:'hide',icon:'👑',pos:'castle',quote:'“The king won’t miss this shiny hat.”',hint:'Hide the crown before he loots the throne.',win:'The crown is safe, and the king remains king.',fail:'He is attempting to become the king via inventory.'},
 cat:{name:'Side Quest: Cat',tool:'quest',icon:'🐈',pos:'south',quote:'“I will pet this cat until my quest log updates.”',hint:'Give him a fake quest to issue a royal petting permit.',win:'The cat was spared an endless petting session.',fail:'He spent the whole afternoon petting the cat.'}
};
const ROADS=[[490,355],[475,424],[380,453],[238,493],[265,383],[225,350],[362,344],[412,260],[324,220],[260,184],[530,235],[528,140],[658,280],[745,219],[830,171],[661,350],[690,421],[747,471],[548,325],[540,394],[465,518],[609,506]];
const LINKS=[[0,1],[0,6],[0,18],[0,19],[1,2],[1,19],[1,20],[2,3],[2,4],[4,5],[4,6],[6,7],[7,8],[8,9],[7,10],[10,11],[10,12],[12,13],[13,14],[12,15],[15,16],[15,19],[16,17],[16,21],[19,21],[20,21],[18,15]];
function nearest(x,y){let n=0;for(let i=1;i<ROADS.length;i++)if(dist([x,y],ROADS[i])<dist([x,y],ROADS[n]))n=i;return n}
function route(actor,x,y){let a=nearest(actor.x,actor.y),b=nearest(x,y),cost=Array(ROADS.length).fill(Infinity), prev=Array(ROADS.length).fill(-1), visited=new Set();cost[a]=0;while(visited.size<ROADS.length){let curr=-1;for(let i=0;i<cost.length;i++)if(!visited.has(i)&&(curr===-1||cost[i]<cost[curr]))curr=i;if(curr===-1||!Number.isFinite(cost[curr]))break;if(curr===b)break;visited.add(curr);for(const [v,w] of LINKS){let n=v===curr?w:w===curr?v:-1;if(n<0)continue;let c=cost[curr]+dist(ROADS[curr],ROADS[n]);if(c<cost[n]){cost[n]=c;prev[n]=curr}}}let path=[],i=b;while(i!==-1){path.unshift(ROADS[i]);if(i===a)break;i=prev[i]}if(path.length&&dist([actor.x,actor.y],path[0])<15)path.shift();actor.route=[...path,[x,y]]}
function moveActor(a,dt){if(!a.route.length)return;let [x,y]=a.route[0],dx=x-a.x,dy=y-a.y, d=Math.hypot(dx,dy);if(Math.abs(dx)>1)a.face=dx<0?-1:1;let step=a.speed*dt;if(d<=step){a.x=x;a.y=y;a.route.shift()}else{a.x+=dx/d*step;a.y+=dy/d*step}a.walk+=dt*10}
/* A real-time village chase. The hero's physical route, not a hidden timer,
   determines whether he catches a temptation. */
const LEVELS=[
 {name:'A Hero’s First Day',short:'First Day',goal:'castle',time:49,speed:92,chaos:35,props:['chair','wall','potion','question','barrel','cat','chair'],ending:'The king has met His Cluelessness. Barely.'},
 {name:'Grand Theft Furniture',short:'Furniture',goal:'castle',time:52,speed:112,chaos:30,props:['chair','anvil','barrel','potion','wall','chickens','chair'],ending:'Nobody had to replace their dining set. Well done.'},
 {name:'A Very Unwanted Wedding',short:'Wedding',goal:'castle',time:55,speed:122,chaos:31,props:['wedding','sword','anvil','tavern','cat','question','chair','crown'],ending:'The blacksmith remains happily unmarried.'},
 {name:'The Dragon Is Waiting',short:'Dragon',goal:'cave',time:58,speed:135,chaos:33,props:['tavern','cave','sword','chickens','potion','wall','wedding','barrel','anvil'],ending:'The dragon has finally been given the hero’s undivided attention.'},
 {name:'The Fish-pocalypse',short:'Fishing',goal:'castle',time:60,speed:145,chaos:34,props:['fishing','bait','fishsign','cat','crown','fishing','wedding','potion','cave','bait'],ending:'Kingdom: saved. Fish caught: zero. Hero: deeply disappointed.'}
];
const STASHES=[[105,541],[894,349]];
// These locations lie on walkable paths, not on buildings or in the pond.
const POS={chair:[320,484],wall:[412,258],question:[487,355],potion:[571,328],barrel:[282,218],anvil:[258,355],chickens:[193,510],sword:[333,343],wedding:[225,400],tavern:[323,252],cave:[782,215],fishing:[752,471],bait:[674,425],fishsign:[662,350],crown:[528,233],cat:[477,522]};
const hero={x:475,y:488,route:[],face:-1,walk:0,speed:92,type:'hero'};
const npc={x:389,y:452,route:[],face:1,walk:0,speed:220,type:'npc'};
const villagers=[{x:658,y:280,face:1,type:"dog",route:[],walk:0},{x:261,y:193,route:[],face:1,walk:0,speed:24,type:'villager',colors:['#8a473d','#dca16e']},{x:214,y:353,route:[],face:1,walk:0,speed:26,type:'smith'},{x:236,y:476,route:[],face:1,walk:0,speed:25,type:'villager',colors:['#5a7585','#dcb77c']}];
const canvas=$('world'), ctx=canvas.getContext('2d'); ctx.imageSmoothingEnabled=false;
let data;try{data=JSON.parse(localStorage.getItem('npc-bramblewick-v4')||'{}')}catch{data={}}
let oldData;try{oldData=JSON.parse(localStorage.getItem('npc-bramblewick-v3')||'{}')}catch{oldData={}}
let best=Number(data.best)||0, unlocked=Math.max(0,Math.min(4,Number(data.unlocked??oldData.unlocked)||0)),stars=data.stars||{},soundOn=data.sound!==false,trained=data.trained===true,mayhem=data.mayhem===true;
let state={}, props=[],pending=[],nextID=0,particles=[],floaters=[],effects=[],last=performance.now(),audioCtx=null,drag=null,selected=null,keys=new Set(),noticeUntil=0,frame=0;
function save(){try{localStorage.setItem('npc-bramblewick-v4',JSON.stringify({best,unlocked,stars,sound:soundOn,trained,mayhem,music:musicOn,chatEnabled:memesOn}))}catch{}}
function fmt(n){let t=Math.max(0,Math.ceil(n));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function sfx(kind){if(!soundOn)return;try{audioCtx ||= new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();let t=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();let tones={snore:[125,53],good:[550,1100],bad:[160,85],pick:[340,570],flip:[370,740],freeze:[850,1850],lure:[330,880],win:[500,1550]};let [a,b]=tones[kind]||tones.pick;o.type=kind==='snore'?'sawtooth':kind==='bad'?'triangle':'sine';o.frequency.setValueAtTime(a,t);const len=kind==='snore'?1:.24;o.frequency.exponentialRampToValueAtTime(b,t+len*.75);g.gain.setValueAtTime(kind==='snore'? .02:.075,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+len+.02)}catch{}}
const level=()=>LEVELS[state.level];
const findProp=id=>props.find(p=>p.id===id);
const propType=p=>p.tool==='sign'?'sign':p.tool==='quest'?'quest':'drag';
const propAction=p=>propType(p)==='sign'?'TAP TO FLIP':propType(p)==='quest'?'TAP TO DISTRACT':'DRAG TO STASH';
function showToast(msg,bad=false){$('toast').textContent=msg;$('toast').className='toast show'+(bad?' bad':'');noticeUntil=performance.now()+1700}
function speech(msg,duration=3){$('speechText').textContent=msg;state.speech=duration;$('speech').classList.remove('hidden')}
function burst(x,y,color,n=24){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,s=25+Math.random()*120;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-25,life:.5+Math.random()*.7,size:3+Math.random()*4,color})}}
function float(x,y,text,color='#ffe9a0'){floaters.push({x,y,text,color,life:1.45})}
function setPos(el,x,y){
 const left=(x*.1).toFixed(2)+'%',top=(y*.16).toFixed(2)+'%';
 if(el.style.left!==left)el.style.left=left;if(el.style.top!==top)el.style.top=top
}
const tiles={chair:4,wall:6,question:31,barrel:13,potion:12,chickens:3,sword:20,anvil:21,wedding:22,tavern:6,cave:15,fishing:24,bait:25,fishsign:6,crown:23,cat:14};
let musicOn=data.music!==false,memesOn=data.chatEnabled!==false;
const sheets=['characters','items','boss','cast'].map(src=>{const img=new Image();img.src='assets/'+src+'.png';return img});
function iconStyle(n){
 n%=16;
 return 'background-position:'+((n%4)*100/3)+'% '+(Math.floor(n/4)*100/3)+'%'
}
function icon(n){return '<i class="sprite '+(n>47?'cast':n>31?'boss':n>15?'items':'')+'" aria-hidden="true" style="'+iconStyle(n)+'"></i>'}
function tile(c,n,x,y,size){
 if(n===0&&eventIs(2))return;if(n===0&&eventIs(5))size*=2;const dressed=n===1;if(dressed)n=costume();const img=sheets[n>>4];if(!img?.naturalWidth)return;
 const a=img.naturalWidth/4,s=a*.019;
 if(dressed&&profile.tint){c.save();c.filter=paint()}c.drawImage(img,n%4*a+s,Math.floor(n%16/4)*a+s,a-2*s,a-2*s,-size*.5+x,y-size*.5,size,size);if(dressed&&profile.tint)c.restore()
}
function drawSprite(c,a){
 const isHero=a===hero,isNPC=a===npc,frozen=isHero&&state.freezeTime>0;
 const n=isHero?0:isNPC?1:a.type==='smith'?2:a.type==='dog'?27:3;
 if(isHero&&eventIs(2))return;const w=isHero?96:isNPC?82:n===2?66:n===27?61:46;
 const moving=(a.route.length||isNPC&&keys.size)&&!frozen;
 const t=performance.now()/1000;
 const bounce=moving?Math.abs(Math.sin(a.walk*1.15))*7:Math.sin(t*3+a.x)*1.8;
 c.save();c.translate(Math.round(a.x),Math.round(a.y));
 c.fillStyle='#24132666';c.beginPath();c.ellipse(0,-3,w*.33,w*.09,0,0,2*Math.PI);c.fill();
 if(isHero||isNPC){c.lineWidth=3;c.strokeStyle=isHero?'#88e5ff':'#adff63';c.stroke()}
 if(eventIs(4))c.rotate(Math.sin(t*13)*.3);c.translate(0,4-bounce);c.scale(a.face,1);c.rotate(moving?Math.sin(a.walk*1.15)*.094:0);
 tile(c,n,0,-w*.48,w);c.restore()
}
function menuActions(){
 document.querySelectorAll('[data-art]').forEach(el=>el.outerHTML=icon(+el.dataset.art));
 $('play').onclick=renderChapters;$('levels').onclick=()=>journal();
 $('settings').onclick=settings;$('help').onclick=help;$('memes').onclick=memeBox;
 $('sound').onclick=$('homeSound').onclick=()=>{soundOn=!soundOn;refreshSound();if(soundOn)sfx('pick');else silence();mix();save()};
 $('pause').onclick=pause;$('clip').onchange=receiveClip;
 $('modal').onclick=e=>{if(e.target===$('modal'))closePanel()};
 document.querySelector('.fireflies').innerHTML=Array.from({length:26},(_,i)=>'<i style="left:'+(i*43%99)+'%;top:'+(30+i*67%69)+'%;animation-delay:-'+(i%9*.81)+'s"></i>').join('');
 refreshSound();loadClips()
}
function refreshSound(){
 for(const id of ['homeSound','sound']){
  const button=$(id);button.title=soundOn?'Mute sound':'Enable sound';button.setAttribute('aria-label',button.title);
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffda70" d="M1 8h5V6h2V4h2V2h3v20h-3v-2H8v-2H6v-2H1z"/><path fill="none" stroke="#fff2ad" stroke-width="2.4" d="'+(soundOn?'M15 8h1v2h1v4h-1v2h-1M18 4h1v2h2v3h1v6h-1v3h-2v2h-1':'M15 8l8 8m0-8l-8 8')+'"/></svg>'
 }
}
function showPanel(title,n,body,cls=''){
 sfx('pick');$('modal').classList.remove('hidden');$('home').inert=true;
 $('modalContent').className='panel '+cls;$('modalContent').innerHTML='<button id="close" aria-label="Close" class="close">×</button><h2 id="modalTitle">'+icon(n)+title+'</h2>'+body;
 $('close').onclick=closePanel;$('close').focus({preventScroll:true})
}
function closePanel(){silence();$('modal').classList.add('hidden');$('modalContent').innerHTML='';$('home').inert=false}
function launch(i,tutorial=false,choice=0,daily=false){
 clearShow();closePanel();$('home').hidden=true;$('game').hidden=false;$('game').inert=false;
 init(i);prepareBoard(i);setupRun(choice,daily);if(i>=5)beginMission(i);else if(i)beginAdventure(i);else start(tutorial);afterLaunch();last=performance.now()
}
function goHome(){clearShow();state.mode='home';state.stage=null;keys.clear();silence();$('overlay').classList.add('hidden');$('home').hidden=false;$('game').hidden=true}
function settings(){
 showPanel('Settings',18,'<div id="switches"></div><button class="button gold mini" id="done">Done</button>');
 $('done').onclick=closePanel;
 const refresh=()=>{
  const items=[['Sound',soundOn],['Music',musicOn],['Meme reactions',memesOn],['Difficulty',tierName()]];
  $('switches').innerHTML=items.map(([name,v],i)=>'<button class="switch" data-i="'+i+'">'+name+'<b>'+(i===3?v:v?'On':'Off')+'</b></button>').join('')+'<p>'+(mayhem?'Mayhem adds traffic, makes the ogre a light sleeper and speeds up the dragon and fish.':'Normal gives you more time to keep him out of trouble.')+'</p>'
 };
 $('switches').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  switch(+b.dataset.i){case 0:soundOn=!soundOn;break;case 1:musicOn=!musicOn;break;case 2:memesOn=!memesOn;break;case 3:setTier((profile.tier+1)%3);break}
  refreshSound();refresh();sfx('pick');save()
 };refresh()
}
function pause(){
 if(state.mode!=='running')return;state.mode='paused';releaseControl();silence();keys.clear();
 if(drag){findProp(drag.id)?.el.classList.remove('dragging');drag=null}updateStash();$('game').inert=true;
 $('overlay').classList.remove('hidden');$('overlay').innerHTML='<div class="panel"><h2>'+icon(10)+'Paused</h2><p>'+level().name+'</p><button class="button gold mini" id="resume">Resume</button><button class="link" id="restartPause">Restart chapter</button><button class="link" id="toChapters">Switch chapter</button><button class="link" id="toMenu">Main menu</button></div>';
 $('toChapters').onclick=()=>{goHome();renderChapters()};$('resume').onclick=resume;$('restartPause').onclick=()=>launch(state.level,false,state.choice,state.daily);$('toMenu').onclick=goHome;updateHUD()
}
function resume(){
 if(state.mode!=='paused')return;state.mode='running';$('game').inert=false;$('overlay').classList.add('hidden');last=performance.now();mix();updateHUD()
}
function actionTag(p){return {drag:'DRAG',sign:'FLIP',quest:'TAP'}[propType(p)]}
const finaleKeys=['chair','chickens','wedding','cave','fishing'];
function finale(){
 state.encore=true;const p=spawn(finaleKeys[state.level]);state.target=p.id;p.catch=state.grabTime;beginPanic(p)
}

function spawn(key){let e=EVENTS[key],base=POS[key]||LOC[e.pos],x=base[0],y=base[1];let options=[[0,0],[107,7],[-105,6],[0,-110],[0,103],[118,-83],[-110,-100]];for(let [dx,dy] of options){let xx=x+dx,yy=y+dy;if(xx>130&&xx<850&&yy<555&&yy>155&&props.every(p=>dist([xx,yy],[p.x,p.y])>98)){x=xx;y=yy;break}}let p={...e,id:++nextID,key,x,y,catch:0,target:false,born:state.elapsed};props.push(p);const el=document.createElement('button');el.className='prop type-'+propType(p);el.dataset.id=p.id;el.setAttribute('aria-label',p.name+', '+propAction(p));el.innerHTML='<span class="disc">'+icon(tiles[p.key])+'</span><span class="prop-action">'+actionTag(p)+'</span>';p.el=el;setPos(el,x,y);$('props').appendChild(el);
 if(propType(p)==='drag'){
  el.addEventListener('pointerdown',ev=>beginDrag(ev,p));el.addEventListener('pointermove',ev=>moveDrag(ev,p));el.addEventListener('pointerup',ev=>endDrag(ev,p));el.addEventListener('pointercancel',()=>cancelDrag(p));
  el.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.code==='Space'){ev.preventDefault();ev.stopPropagation();pick(p)}});
 }else el.addEventListener('click',ev=>{ev.stopPropagation();if(state.mode==='running')resolve(p,propType(p))});
 return p}
const NAMES={chair:'STOLEN CHAIR',wall:'WRONG WAY!',question:'ENDLESS DIALOGUE',barrel:'BARREL',potion:'POISON POTION',chickens:'CHICKEN ARMY',sword:'DANGEROUS SWORD',anvil:'ANVIL',wedding:'WEDDING?!',tavern:'WRONG TURN!',cave:'DANCE BATTLE',fishing:'FISHING ROD',bait:'FISH BAIT',fishsign:'FISH SIGN',crown:'ROYAL CROWN',cat:'CUTE CAT'};
function shortName(p){return NAMES[p.key]||p.name}
function mapPoint(e){let r=$('map').getBoundingClientRect();return [Math.max(20,Math.min(W-20,(e.clientX-r.left)/r.width*W)),Math.max(24,Math.min(H-24,(e.clientY-r.top)/r.height*H))]}
function inStash(x,y){let r=$('map').getBoundingClientRect(),box=$('stashLeft').getBoundingClientRect(),rx=(box.width/r.width*W)/2,ry=(box.height/r.height*H)/2;return STASHES.findIndex(([sx,sy])=>Math.abs(x-sx)<=rx+14&&Math.abs(y-sy)<=ry+14)}
function updateStash(x,y){let active=!!(drag||selected),index=x==null?-1:inStash(x,y);['stashLeft','stashRight'].forEach((id,i)=>{$(id).classList.toggle('hot',active);$(id).classList.toggle('hover',active&&index===i)})}
function pick(p){if(state.mode!=='running'||!findProp(p.id))return;if(selected&&findProp(selected))findProp(selected).el.classList.remove('selected');selected=p.id;p.el.classList.add('selected');route(npc,p.x,p.y);updateStash();showToast('Now tap a green chest!');sfx('pick')}
function beginDrag(e,p){if(state.mode!=='running'||e.button>0)return;e.preventDefault();e.stopPropagation();if(drag)return;const [x,y]=mapPoint(e);drag={id:p.id,pointer:e.pointerId,x,y,originX:p.x,originY:p.y,moved:false};if(selected&&findProp(selected))findProp(selected).el.classList.remove('selected');selected=null;p.el.setPointerCapture?.(e.pointerId);p.el.classList.add('dragging');updateStash(x,y);sfx('pick')}
function moveDrag(e,p){if(!drag||drag.id!==p.id||drag.pointer!==e.pointerId||state.mode!=='running')return;e.preventDefault();e.stopPropagation();const[x,y]=mapPoint(e);if(dist([x,y],[drag.x,drag.y])>9)drag.moved=true;if(!drag.moved)return;p.x=x;p.y=y;setPos(p.el,x,y);updateStash(x,y);npc.route=[[x,y+22]];if(state.target===p.id){p.catch=0;state.repath=0}}
function endDrag(e,p){if(!drag||drag.id!==p.id||drag.pointer!==e.pointerId)return;e.preventDefault();e.stopPropagation();const[x,y]=mapPoint(e),moved=drag.moved;drag=null;p.el.classList.remove('dragging');if(!findProp(p.id))return;if(moved){p.x=x;p.y=y;p.relocated=true;setPos(p.el,x,y);let slot=inStash(x,y);if(slot>=0){stashProp(p,slot)}else{state.repath=0;showToast('He can still see it! Put it in a green stash.');p.el.classList.add('selected');selected=p.id}}else pick(p);updateStash()}
function cancelDrag(p){if(drag?.id===p.id){drag=null;p.el.classList.remove('dragging');updateStash()}}
function stashProp(p,slot){if(state.mode!=='running'||!findProp(p.id))return;const [x,y]=STASHES[slot];route(npc,x,y+30);p.x=x;p.y=y;resolve(p,'drag');$('stash'+(slot===0?'Left':'Right')).classList.add('hover');setTimeout(()=>$('stash'+(slot===0?'Left':'Right')).classList.remove('hover'),220)}
function stashClick(slot){if(selected){let p=findProp(selected);if(p)stashProp(p,slot)}else if(state.mode==='running'){route(npc,...STASHES[slot]);showToast('Grab an orange item first!')}}
function removeProp(p){props=props.filter(v=>v.id!==p.id);if(drag?.id===p.id)drag=null;if(selected===p.id)selected=null;p.el.remove();updateStash();if(state.target===p.id){state.target=null;hero.route=[];state.repath=0}}
function chooseTarget(){if(state.mode!=='running'||state.distraction>0||state.lureActive>0||state.panic)return;let old=findProp(state.target);if(old)return old;if(!props.length&&pending.length)spawn(pending.shift());if(!props.length&&!state.encore){finale();return}if(props.length){let p=[...props].sort((a,b)=>dist([hero.x,hero.y],[a.x,a.y])-dist([hero.x,hero.y],[b.x,b.y])+(a.tool==='quest'?-18:0)-(b.tool==='quest'?-18:0))[0];state.target=p.id;p.catch=0;hero.speed=state.heroSpeed;route(hero,p.x,p.y);speech(p.quote,3.8);state.repath=.4;return p}
 state.target=null;state.final=true;hero.speed=state.heroSpeed*1.25;route(hero,...LOC[level().goal]);speech('“Wait... I actually have a quest!”',4);showToast('Path clear! He’s on his way.');return null}
function finishTutorialStep(p){if(!state.tutorial)return false;if(state.tutorial==='drag'&&p.key==='chair'){state.tutorial='sign';const s=spawn('wall');state.target=s.id;hero.speed=55;route(hero,s.x,s.y);speech('“That sign says secret entrance!”',8);return true}
 if(state.tutorial==='sign'&&p.key==='wall'){state.tutorial='quest';const q=spawn('question');state.target=q.id;hero.speed=55;route(hero,q.x,q.y);speech('“But what is my quest? But what is my quest?”',8);return true}
 if(state.tutorial==='quest'&&p.key==='question'){state.tutorial=null;trained=true;save();state.grace=1.6;for(let i=Math.min(3,pending.length);i>0;i--)spawn(pending.shift());showToast('You’re ready! Stop the next distraction.');chooseTarget();return true}return false}
function resolve(p,kind){if(state.mode!=='running'||!findProp(p.id))return;const isThreat=state.target===p.id,d=dist([hero.x,hero.y],[p.x,p.y]),lastSecond=isThreat&&(p.catch>0||d<86),pts=(kind==='rescue'?70:100)+(lastSecond?75:0)+Math.min(state.combo*18,90);state.score+=pts;state.rescues++;state.combo++;state.maxCombo=Math.max(state.maxCombo,state.combo);state.chaos=Math.max(0,state.chaos-3);
 const isPractice=!!state.tutorial;if(state.choice&&state.rescues===1)state.score+=pts;const oldX=p.x,oldY=p.y;removeProp(p);burst(oldX,oldY,kind==='sign'?'#a3eafb':kind==='quest'?'#f8b9ff':'#ddff9b',28);float(oldX,oldY-22,'+'+pts+(lastSecond?' CLUTCH!':''));if(kind==='sign')effects.push({x:oldX,y:oldY,icon:'↪',life:1.3,color:'#a2f5ff'});else if(kind==='quest')effects.push({x:oldX,y:oldY,icon:'📜',life:1.3,color:'#e4b7ff'});
 if(!isPractice){if(state.combo>=3){$('combo').textContent=state.combo+'× PLOT COMBO!';$('combo').classList.remove('hidden');state.comboFlash=2.2}if(state.combo%3===0){state.freezeCD=Math.max(0,state.freezeCD-5);showToast('Combo! Freeze cooldown reduced.')}else showToast(lastSecond?'Just in time! +'+pts:p.win);speech(kind==='rescue'?'“I was THIS close to a legendary side quest!”':kind==='drag'?'“HEY! Where did it go?!”':kind==='sign'?'“This sign is definitely correct now.”':'“Ooh! A new quest!”',2.2)}
 rescueCue(p,kind,lastSecond);sfx(kind==='sign'?'flip':'good');route(npc,oldX,oldY+20);
 if(finishTutorialStep(p)){updateHUD();return}
 if(kind==='quest')badge('Professional Liar');if(kind==='quest'&&isThreat){state.distraction=.7;hero.route=[]}
 if(isThreat){state.target=null;state.repath=0;hero.route=[]}
 if(!props.length&&pending.length)spawn(pending.shift());
 if(state.distraction<=0)chooseTarget();updateHUD();
}
function beginPanic(p){
 const configs={chickens:{icon:'🐔',title:'CHICKEN JAILBREAK!',text:'Tap three runaway chickens before he recruits them.',need:3},chair:{icon:'🪑',title:'CATCH THAT CHAIR THIEF!',text:'Tap the moving chair twice before he escapes.',need:2},fishing:{icon:'🐟',title:'STOP THE FISHING TRIP!',text:'Tap the jumping fish three times to scare them away.',need:3},wedding:{icon:'💔',title:'STOP THE WEDDING!',text:'Tap the hearts three times before he proposes.',need:3},cave:{icon:'🐉',title:'NO DRAGON DANCE BATTLE!',text:'Tap the dragon three times to end the dance.',need:3}};
 let cfg=configs[p.key];if(!cfg){miss(p);return}
 cue(p.key==='wedding'?'wedding':p.key==='chickens'?'chickens':p.key==='fishing'?'fishing':'panic',4);state.panic={...cfg,id:p.id,key:p.key,time:mayhem?4.5:7,taps:0,x:p.x,y:p.y};p.el.style.display='none';if(drag?.id===p.id)drag=null;if(selected===p.id)selected=null;updateStash();hero.route=[];state.heroFX={icon:p.icon,life:6};speech(p.key==='chair'?'“MY LEGENDARY CHAIR! Catch me if you can!”':p.quote,6);$('toast').classList.remove('show');sfx('bad');if(p.key==='chair'){hero.speed=state.heroSpeed*1.1;route(hero,...LOC.inn)}
 $('panicTarget').classList.remove('hidden');$('panicBanner').classList.remove('hidden');placePanic();renderPanic();updateHUD();
}
function placePanic(){const m=state.panic;if(!m)return;if(m.key==='chickens'){m.x=200+Math.random()*510;m.y=260+Math.random()*229}else if(m.key==='chair'){m.x=Math.min(930,hero.x+30);m.y=Math.max(150,hero.y-67)}else if(m.key==='fishing'){m.x=780+Math.random()*120;m.y=477+Math.random()*64}else if(m.key==='wedding'){m.x=Math.max(90,Math.min(900,hero.x+(Math.random()-.5)*160));m.y=Math.max(154,hero.y-55+(Math.random()-.5)*90)}else{m.x=hero.x+(Math.random()-.5)*100;m.y=Math.max(150,hero.y-35+(Math.random()-.5)*80)}setPos($('panicTarget'),m.x,m.y)}
function renderPanic(){const m=state.panic;if(!m)return;if($('panicIcon').dataset.key!==m.key){$('panicIcon').innerHTML=icon(({wedding:11,fishing:26})[m.key]??tiles[m.key]);$('panicIcon').dataset.key=m.key;}label('panicCount',m.taps+' / '+m.need);html('panicBanner','<span>'+m.text+' <b>'+Math.max(0,m.time).toFixed(1)+'s</b></span>')}
function endPanic(success){let m=state.panic;if(!m)return;let p=findProp(m.id);state.panic=null;$('panicTarget').classList.add('hidden');$('panicBanner').classList.add('hidden');state.heroFX=null;if(!p)return;if(success){p.catch=state.grabTime;resolve(p,'rescue');showToast(({chair:'Chair returned. The shopkeeper is pressing charges.',chickens:'Three chickens. Zero recruits.',wedding:'The blacksmith has blocked him.',cave:'Dance battle cancelled. Dragon relieved.',fishing:'Fishing career over. The kingdom has a chance.'})[m.key]);burst(hero.x,hero.y,'#fff4b1',35)}else miss(p)}
function panicTap(e){e.stopPropagation();if(state.mode!=='running'||!state.panic)return;let m=state.panic;m.taps++;burst(m.x,m.y,'#ffdda4',14);sfx('good');if(m.taps>=m.need)endPanic(true);else{placePanic();renderPanic()}}
function miss(p){if(!findProp(p.id)||state.tutorial)return;const x=p.x,y=p.y;state.misses++;drama(hero.x,hero.y);cue(state.misses>=3?'chaos':p.key==='wall'?'wall':p.key==='question'?'question':'miss',3);state.combo=0;$('combo').classList.add('hidden');state.chaos=Math.min(100,state.chaos+level().chaos+(mayhem?15:0));state.distraction=p.key==='fishing'?3.2:1.8;state.heroFX={icon:p.key==='potion'?'🐸':p.key==='wedding'?'💞':p.icon,life:state.distraction};hero.route=[];removeProp(p);burst(x,y,'#ff9870',34);float(x,y-28,'+'+(level().chaos+(mayhem?15:0))+'% CHAOS','#ffa67b');speech(p.fail,3.7);showToast(p.key==='fishing'?'HE IS FISHING!':p.key==='chair'?'HE STOLE THE CHAIR!':'OH NO! '+shortName(p),true);sfx('bad');$('map').classList.remove('shake');void $('map').offsetWidth;$('map').classList.add('shake');if(state.chaos>=100){finish(false,'The storyline is now an unsalvageable disaster.');return}if(!props.length&&pending.length)spawn(pending.shift());updateHUD()}
function updatePropUI(){for(const p of props){if(!p.el)continue;let isTarget=state.target===p.id;p.el.classList.toggle('target',isTarget);p.el.classList.toggle('danger',isTarget&&p.catch>0);let text=p.el.querySelector('.prop-action');const tag=p.catch>0&&isTarget?'! '+Math.max(.1,+(state.grabTime-p.catch).toFixed(1))+'s':actionTag(p);if(text&&text.textContent!==tag)text.textContent=tag}}
function updateIntent(){
 const p=findProp(state.target);
 function say(n,heading,title,tip){
  if($('intentIcon').dataset.n!==String(n)){$('intentIcon').innerHTML=icon(n);$('intentIcon').dataset.n=n}
  label('intentLabel',heading);label('intentText',title);label('intentHint',tip)
 }
 if(state.panic)return say(tiles[state.panic.key],'Quick rescue',state.panic.title,state.panic.text);
 if(state.tutorial){
  if(state.tutorial==='drag')return say(1,'You’re the NPC · Practice 1 / 3','Stop him from stealing the chair!',selected?'Now tap a green chest to hide it.':'Drag the chair to a green chest, or tap the chair and then the chest.');
  if(state.tutorial==='sign')return say(6,'Practice 2 / 3 · No timer','He’s walking into a wall!','Tap the blue sign to turn him around.');
  return say(31,'Practice 3 / 3 · No timer','He’s stuck in a dialogue loop!','Tap the purple bubble to distract him. The chase starts next.')
 }
 if(state.distraction>0&&state.heroFX)return say(0,'Off script!','He got distracted!','Clear the next temptation while he’s busy.');
 if(state.freezeTime>0)return say(8,'Frozen for '+state.freezeTime.toFixed(1)+' seconds','Quick, clear the path!','Hide orange items and tap blue or purple targets.');
 if(state.lureActive>0)return say(7,'Fake quest','He fell for it!','Clear more distractions while he chases the scroll.');
 if(p)return say(tiles[p.key],p.catch>0?'Quick! He’s grabbing it':'Stop the hero',p.name,propType(p)==='drag'?(selected?'Tap a green chest to hide the item.':'Drag the item into a green chest before he grabs it.'):propType(p)==='sign'?'Tap the blue sign to turn him around.':'Tap the purple target to distract him.');
 say(28,'Path clear',level().goal==='castle'?'Off to the castle!':'Off to the dragon!','You did it. Watch him finish his quest.')
}
function label(id,val){const el=$(id);if(el.textContent!==val)el.textContent=val}
function html(id,val){const el=$(id);if(el.innerHTML!==val)el.innerHTML=val}
function updateHUD(){if(state.stage)return stageHUD();if(!state.mode)return;label('time',state.tutorial?'PAUSED':fmt(state.time));$('time').style.color=state.time<=12&&!state.tutorial?'#ff947f':'';label('rescues',state.rescues+' / '+state.total);label('score',state.score.toLocaleString());label('chaosText',Math.round(state.chaos)+'%');$('chaosFill').style.width=state.chaos+'%';$('chaosText').style.color=state.chaos>60?'#ff9c7b':'#cedaaf';$('map').classList.toggle('practicing',state.tutorial==='drag');$('freeze').disabled=state.mode!=='running'||state.freezeCD>0||!!state.tutorial||state.final;$('lure').disabled=state.mode!=='running'||state.lureCD>0||!!state.tutorial||state.final||!!state.panic;html('freezeStatus',state.freezeCD>0?'Ready in '+Math.ceil(state.freezeCD)+'s':'3 sec <kbd>SPACE</kbd>');html('lureStatus',state.lureCD>0?'Ready in '+Math.ceil(state.lureCD)+'s':'Detour <kbd>Q</kbd>');$('freezeCD').style.width=Math.min(100,state.freezeCD/12*100)+'%';$('lureCD').style.width=Math.min(100,state.lureCD/10*100)+'%';$('freezeOverlay').classList.toggle('hidden',state.freezeTime<=0);updateIntent();updatePropUI()}
function freeze(){if(state.mode!=='running'||state.freezeCD>0||state.tutorial||state.final)return;cue("freeze",3);state.freezeTime=3;state.freezeCD=12;burst(hero.x,hero.y-25,'#bbf4ff',42);speech('“Brrrr... did my game freeze?”',3);showToast('HERO FROZEN! Clear the path.');sfx('freeze');updateHUD()}
function lure(){if(state.mode!=='running'||state.lureCD>0||state.tutorial||state.final||state.panic)return;badge('Professional Liar');cue("lure",3);state.lureCD=10;state.lureActive=3.5;state.repath=0;state.distraction=0;state.heroFX=null;let p=findProp(state.target);if(p)p.catch=0;state.target=null;const goal=LOC[level().goal];let node=ROADS.reduce((best,n)=>dist(n,goal)<dist(best,goal)?n:best,ROADS[0]);state.bait=[node[0],node[1]+28];hero.speed=state.heroSpeed*1.35;route(hero,...state.bait);effects.push({x:state.bait[0],y:state.bait[1],icon:'📜',life:3.5,color:'#f3c3ff'});speech('“A new quest! A shiny new quest!”',3.5);showToast('FAKE QUEST! He’s chasing a scroll.');sfx('lure');updateHUD()}
function init(i){const l=LEVELS[i];state={level:i,mode:'ready',panic:null,time:l.time-(mayhem?8:0),heroSpeed:l.speed*(mayhem?1.3:1),chaos:0,score:0,rescues:0,total:l.props.length+1+(mayhem?2:0),combo:0,maxCombo:0,misses:0,elapsed:0,repath:0,target:null,final:false,distraction:0,heroFX:null,lureActive:0,bait:null,freezeTime:0,freezeCD:0,lureCD:0,comboFlash:0,tutorial:null,spawnClock:0,grabTime:mayhem?1:1.65,speech:1,grace:0};
 props=[];pending=[];particles=[];floaters=[];effects=[];drag=null;selected=null;keys.clear();$('props').innerHTML='';$('panicTarget').classList.add('hidden');$('panicBanner').classList.add('hidden');hero.x=474;hero.y=486;hero.route=[];hero.face=-1;hero.speed=state.heroSpeed;npc.x=338;npc.y=365;npc.route=[];npc.face=1;state.speech=999;$('speechText').textContent='“I definitely know what I’m doing.”';$('speech').classList.remove('hidden');$('combo').classList.add('hidden');$('toast').classList.remove('show');$('freezeOverlay').classList.add('hidden');$('levelTitle').textContent=l.name;$('chapterLabel').textContent='CHAPTER '+numeral[i];$('goalText').textContent=l.goal==='cave'?'Get him to the dragon!':'Get him to the castle!';setPos($('goal'),...LOC[l.goal]);$('goal').querySelector('b').textContent=l.goal==='cave'?'DRAGON’S DEN':'CASTLE';setPos($('stashLeft'),...STASHES[0]);setPos($('stashRight'),...STASHES[1]);updateStash();updateHUD();draw()}
function start(forceTutorial=false){if(state.mode!=='ready')return;state.mode='running';mix();cue('start',0);$('overlay').classList.add('hidden');state.speech=4;state.spawnClock=2.3;state.final=false;let l=level(),keys=[...l.props];if(mayhem)keys.push('cat','barrel');
 if(state.level===0&&(!trained||forceTutorial)){state.tutorial='drag';state.total=keys.length+1;pending=keys.filter((x,i)=>!['chair','wall','question'].includes(x)||keys.indexOf(x)!==i);const p=spawn('chair');state.target=p.id;hero.speed=56;route(hero,p.x,p.y);speech(p.quote,8);}
 else{pending=keys;for(let i=Math.min(3,pending.length);i>0;i--)spawn(pending.shift());chooseTarget()}
 sfx('pick');updateHUD()}
function finish(won,reason){if(state.mode!=='running')return;state.mode=won?'won':'lost';props.forEach(p=>p.el.remove());props=[];pending=[];drag=null;selected=null;state.target=null;state.panic=null;$('panicTarget').classList.add('hidden');$('panicBanner').classList.add('hidden');state.freezeTime=0;state.lureActive=0;state.distraction=0;hero.route=[];$('speech').classList.add('hidden');$('combo').classList.add('hidden');updateStash();let rank=0;if(won){state.score+=Math.floor(state.time*4)+Math.round((100-state.chaos)*2);rank=state.misses===0?3:state.chaos<=50?2:1;stars[state.level]=Math.max(stars[state.level]||0,rank);unlocked=Math.max(unlocked,Math.min(4,state.level+1));burst(hero.x,hero.y,'#ffdc7f',85);sfx('win')}else sfx('bad');best=Math.max(best,state.score);save();updateHUD();report(won,rank,reason)}
function draw(){
 ctx.clearRect(0,0,W,H);
 const t=performance.now()/1000,p=findProp(state.target),goal=LOC[level().goal];
 // Path guidance: the hero's actual destination and current travel path.
 if(state.mode==='running'&&!state.panic&&(p||state.final||state.lureActive>0)&&hero.route.length){
  ctx.save();ctx.strokeStyle=state.final?'#eaff9aca':state.lureActive>0?'#ecc1ffdb':'#ffb037';ctx.lineWidth=5;ctx.setLineDash([10,9]);ctx.lineDashOffset=-t*26;ctx.beginPath();ctx.moveTo(hero.x,hero.y+2);for(const [x,y] of hero.route)ctx.lineTo(x,y);const col=ctx.strokeStyle;ctx.lineWidth=8;ctx.strokeStyle='#442530b0';ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle=col;ctx.stroke();ctx.restore();
 }
 // Guide line is only shown for the drag tutorial or an item held by the player.
 let held=drag?findProp(drag.id):selected?findProp(selected):null;
 if(!held&&state.tutorial==='drag')held=props.find(p=>p.key==='chair');
 if(held&&state.mode==='running'){
  let dest=STASHES.reduce((a,b)=>dist([held.x,held.y],a)<dist([held.x,held.y],b)?a:b);
  ctx.save();ctx.strokeStyle='#c8ff8be8';ctx.lineWidth=5;ctx.setLineDash([9,8]);ctx.lineDashOffset=-t*28;ctx.beginPath();ctx.moveTo(held.x,held.y);ctx.lineTo(dest[0],dest[1]);ctx.strokeStyle='#365613';ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle='#dbff88';ctx.lineWidth=5;ctx.stroke();ctx.setLineDash([]);let angle=Math.atan2(dest[1]-held.y,dest[0]-held.x);ctx.fillStyle='#d8ff9c';ctx.translate(dest[0],dest[1]);ctx.rotate(angle);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-17,-9);ctx.lineTo(-17,9);ctx.closePath();ctx.fill();ctx.restore();
 }
 ctx.strokeStyle=state.final?'#eeff9e':'#ffde8dcb';ctx.lineWidth=4;ctx.setLineDash([7,6]);ctx.beginPath();ctx.ellipse(goal[0],goal[1],30,14,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
 // Ambient pixel-sized sparks and bouncing fireflies.
 for(let i=0;i<18;i++){let x=65+((i*157+80)%870),y=70+((i*109+80)%470);ctx.fillStyle='rgba(255,242,182,'+(.13+(Math.sin(t*1.6+i)+1)*.25)+')';ctx.fillRect(Math.round(x+Math.sin(t+i)*8),Math.round(y+Math.cos(t+i)*5),3,3)}
 for(const a of [...villagers,hero,npc].sort((a,b)=>a.y-b.y)){
  if(a===hero&&state.freezeTime>0){ctx.fillStyle='#a4e5ff66';ctx.beginPath();ctx.ellipse(hero.x,hero.y-26,33,44,0,0,Math.PI*2);ctx.fill()}
  drawSprite(ctx,a);
 }
 if(state.heroFX&&!state.panic){ctx.save();ctx.font='38px system-ui';ctx.textAlign='center';ctx.translate(hero.x,hero.y-88);ctx.rotate(Math.sin(t*12)*.18);ctx.fillText(state.heroFX.icon,0,0);ctx.restore()}
 if(p&&p.catch>0&&!state.panic){const w=50;ctx.fillStyle='#30201b';ctx.fillRect(hero.x-w/2,hero.y-82,w,7);ctx.fillStyle='#ff664e';ctx.fillRect(hero.x-w/2+1,hero.y-81,(w-2)*Math.max(0,1-p.catch/state.grabTime),5);ctx.strokeStyle='#ffe5b9';ctx.lineWidth=1;ctx.strokeRect(hero.x-w/2,hero.y-82,w,7)}
 for(const e of effects){ctx.save();ctx.globalAlpha=Math.min(1,e.life*2);ctx.font='bold 37px system-ui';ctx.fillStyle=e.color;ctx.textAlign='center';ctx.fillText(e.icon,e.x,e.y-24+Math.sin(t*5)*5);ctx.restore()}
 for(const part of particles){ctx.globalAlpha=Math.min(1,part.life*2);ctx.fillStyle=part.color;ctx.fillRect(part.x,part.y,part.size,part.size)}ctx.globalAlpha=1;
 for(const f of floaters){ctx.globalAlpha=Math.min(1,f.life*2);ctx.font='bold 23px monospace';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#1d2c1c';ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y)}ctx.globalAlpha=1;
 setPos($('heroTag'),hero.x,hero.y+15);setPos($('npcTag'),npc.x,npc.y+15);
 if(state.speech>0){
  const bubble=$('speech'),sy=hero.y-103;
  const sx=[hero.x+86,hero.x-86,hero.x].map(x=>Math.max(174,Math.min(826,x))).find(x=>![...props,npc].some(a=>Math.abs(a.x-x)<178&&a.y>sy-148&&a.y<sy+81));
  bubble.style.visibility=state.panic||!sx||sy<148?'hidden':'';
  if(sx){setPos(bubble,sx,sy);bubble.style.setProperty?.('--tip',Math.max(10,Math.min(84,48+(hero.x-sx)*.37))+'%')}
 }
 $('heroTag').style.visibility=state.panic||eventIs(2)?'hidden':'';
}
function tick(now){let dt=Math.min(.077,Math.max(0,(now-last)/1000));last=now;if(state.mode!=='running'){requestAnimationFrame(tick);return}if(now>noticeUntil)$('toast').classList.remove('show');pumpComments();dt=showTick(dt);if(state.stage){stageFrame(dt);afterFrame();requestAnimationFrame(tick);return}
 if(state.mode==='running'){
  const practice=!!state.tutorial;state.elapsed+=practice?0:dt;
  if(!practice){state.time=Math.max(0,state.time-dt);state.freezeCD=Math.max(0,state.freezeCD-dt);state.lureCD=Math.max(0,state.lureCD-dt);state.spawnClock-=dt;state.freezeTime=Math.max(0,state.freezeTime-dt);state.grace=Math.max(0,state.grace-dt);if(state.spawnClock<=0&&pending.length&&props.length<(state.level>=3?5:4)){spawn(pending.shift());state.spawnClock=mayhem?1.5:2.6}if(state.comboFlash>0){state.comboFlash-=dt;if(state.comboFlash<=0)$('combo').classList.add('hidden')}}
  state.speech-=dt;if(state.speech<=0)$('speech').classList.add('hidden');
  if(state.panic){let m=state.panic;if(state.freezeTime<=0){m.time-=dt;if(m.key==='chair')moveActor(hero,dt)}if(m.key==='chair')placePanic();renderPanic();if(m.time<=0)endPanic(false)}
  else if(state.distraction>0){state.distraction-=dt;if(state.heroFX){state.heroFX.life-=dt;if(state.heroFX.life<=0)state.heroFX=null}if(state.distraction<=0){state.heroFX=null;chooseTarget()}}
  else if(state.lureActive>0){state.lureActive-=dt;if(state.freezeTime<=0)moveActor(hero,dt);if(state.lureActive<=0){state.bait=null;hero.route=[];chooseTarget()}}
  else{
   let p=findProp(state.target);if(!p&&!state.final&&state.grace<=0)p=chooseTarget();
   if(p){const d=dist([hero.x,hero.y],[p.x,p.y]);state.repath-=dt;
    if(state.repath<=0&&(drag?.id===p.id||p.relocated||['cat','chickens'].includes(p.key)||!hero.route.length&&d>48)){if(drag?.id===p.id||p.relocated||['cat','chickens'].includes(p.key))hero.route=[[p.x,p.y]];else route(hero,p.x,p.y);state.repath=.25}
    hero.speed=practice?55:state.heroSpeed;
    if(state.freezeTime<=0&&state.grace<=0){
     if(practice&&d<95){hero.route=[]}
     else if(!practice&&d<45){hero.route=[];p.catch+=dt;if(p.catch>=state.grabTime)beginPanic(p)}
     else{p.catch=0;moveActor(hero,dt)}
    }
   }else if(state.final){if(state.freezeTime<=0)moveActor(hero,dt);if(!hero.route.length&&dist([hero.x,hero.y],LOC[level().goal])<20)finish(true)}
  }
  if(keys.size){let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);if(eventIs(0)){dx=-dx;dy=-dy}if(dx||dy){let norm=Math.hypot(dx,dy);npc.route=[];npc.x=Math.max(30,Math.min(W-30,npc.x+dx/norm*200*dt));npc.y=Math.max(50,Math.min(H-30,npc.y+dy/norm*200*dt));if(dx)npc.face=Math.sign(dx);npc.walk+=dt*10}}
  else moveActor(npc,dt);proximity(dt);
  if(!practice){for(const p of props){if(['cat','chickens'].includes(p.key)&&p.catch<=0&&!state.panic){let base=POS[p.key];p.x=base[0]+Math.sin(state.elapsed*1.3+p.id)*48;p.y=base[1]+Math.cos(state.elapsed*1.5+p.id)*23;setPos(p.el,p.x,p.y);if(state.target===p.id&&state.repath<=0){hero.route=[[p.x,p.y]];state.repath=.22}}}for(const[i,v] of villagers.entries()){if(v.type==='dog')continue;if(!v.route.length&&Math.random()<dt*.15){let choices=i===1?[[261,193],[324,220]]:i===2?[[225,350],[265,383]]:[[238,493],[380,453]];route(v,...choices[Math.floor(Math.random()*2)])}moveActor(v,dt)}}
  if(state.time<=0&&state.mode==='running')finish(false,'Time ran out. His side quests have side quests.');
 }
 if(state.mode!=='paused'){for(const part of particles){part.life-=dt;part.x+=part.vx*dt;part.y+=part.vy*dt;part.vy+=110*dt}particles=particles.filter(p=>p.life>0);for(const f of floaters){f.life-=dt;f.y-=30*dt}floaters=floaters.filter(f=>f.life>0);for(const e of effects)e.life-=dt;effects=effects.filter(e=>e.life>0)}
 if(++frame%4===0)updateHUD();draw();afterFrame();requestAnimationFrame(tick)
}
$('stashLeft').addEventListener('click',e=>{e.stopPropagation();stashClick(0)});$('stashRight').addEventListener('click',e=>{e.stopPropagation();stashClick(1)});
for(const [i,id] of ['stashLeft','stashRight'].entries())$(id).addEventListener('keydown',e=>{if(e.key==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();stashClick(i)}});
$('map').addEventListener('click',e=>{if(state.stage||state.mode!=='running'||e.target.closest('button')||e.target.closest('.stash')||e.target.closest('.overlay'))return;let [x,y]=mapPoint(e);if(eventIs(0)){x=1000-x;y=625-y}if(selected){let p=findProp(selected);if(p){let slot=inStash(x,y);if(slot>=0){stashProp(p,slot);return}p.x=x;p.y=y;p.relocated=true;setPos(p.el,x,y);p.el.classList.remove('selected');selected=null;updateStash();state.repath=0;showToast('He can still see it! Drag to a safe stash.')}}const near=spots.find(([,a,b])=>Math.hypot(a-x,b-y)<70);route(npc,...(near?near.slice(1,3):ROADS[nearest(x,y)]));burst(x,y,'#f8fcbd',6)});
$('panicTarget').onclick=panicTap;$('freeze').onclick=freeze;$('lure').onclick=lure;
document.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(state.mode==='running'&&state.level>=5&&missionKey(e,k))return;if(state.stage&&state.mode==='running'&&stageKey(e,k))return;if(e.repeat&&k!=='w'&&k!=='a'&&k!=='s'&&k!=='d')return;if(!$('modal').classList.contains('hidden')){if(k==='escape')$('close')?.click();return}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)&&state.mode==='running'){keys.add(k);e.preventDefault()}else if(e.code==='Space'&&state.mode==='running'){e.preventDefault();freeze()}else if(k==='q'){lure()}else if(k==='p'||k==='escape'){if(state.mode==='running')pause();else if(state.mode==='paused')resume()}});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();releaseControl()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state.mode==='running')pause();else silence()}});
