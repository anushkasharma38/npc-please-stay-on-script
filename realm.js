'use strict';
let profile={tier:mayhem?1:0,chaos:false,style:0,tint:0,decisions:{},daily:{},likes:{},cards:[],badges:[],secrets:[],endings:[],aura:0};
try{Object.assign(profile,JSON.parse(localStorage.getItem('npc-revolution')||'{}'))}catch{}
const persist=()=>{try{localStorage.setItem('npc-revolution',JSON.stringify(profile))}catch{}};
const tiers=['Normal','Mayhem','Indian Parents Difficulty'],tierName=()=>tiers[profile.tier];
function setTier(n){profile.tier=n;mayhem=n>0;persist();save()}
mayhem=profile.tier>0;
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
function dailyIndex(){return (Math.floor((Date.now()+19800000)/86400000)*7+5)%12}
const medalCount=()=>Object.values(stars).reduce((n,k)=>n+k,0);
const outfits=['Ranger','Wedding guest','Wizard','Monarch'],requirements=[0,2,7,16];
function costume(){return 60+profile.style}
function badge(name){
 if(profile.badges.includes(name))return;
 profile.badges.push(name);persist();state.earned?.push(name)
}
const badgeList={'Certified Clown':'Lose a chapter','Professional Liar':'Send the hero on a fake quest','Zero Aura':'Fall below zero aura','Good Dog':'Like a live comment','Footloose':'Win a dance battle','Secret Keeper':'Open a hidden room','Chaos Coordinator':'Win with Chaos on','Topper':'Win on Indian Parents Difficulty','On a Roll':'Win a daily challenge','Union Leader':'Finish the revolution'};
const mapPoints=[[15,79],[38,80],[63,79],[86,79],[86,51],[63,51],[38,51],[14,51],[86,24],[63,24],[38,24],[15,24]];
function renderChapters(){
 const day=dailyIndex();
 let pins=mapPoints.map(([x,y],i)=>'<button style="left:'+x+'%;top:'+y+'%" data-go="'+i+'" class="pin '+(stars[i]?'cleared':'')+'" aria-label="'+(i+1)+'. '+LEVELS[i].name+'">'+(i+1)+(stars[i]?'<span>'+'★'.repeat(stars[i])+'</span>':'')+'</button>').join('');
 let rows=LEVELS.slice(0,12).map((l,i)=>'<button data-go="'+i+'"><b>'+(i+1)+'</b>'+l.name+(stars[i]?'<span>'+'★'.repeat(stars[i])+'</span>':'')+'</button>').join('');
 let buttons=tiers.map((s,i)=>'<button data-tier="'+i+'" aria-pressed="'+(profile.tier===i)+'">'+s+'</button>').join('');
 showPanel('Kingdom map',28,'<div class="worldModes">'+buttons+'<button id="toggleChaos" aria-pressed="'+profile.chaos+'">Chaos '+(profile.chaos?'ON':'OFF')+'</button></div><div class="worldGrid"><div id="kingdom">'+pins+'</div><div class="guide">'+rows+'</div></div><div class="worldFoot"><button id="daily">'+icon(29)+(profile.daily[today()]?'Daily cleared':'Daily challenge')+' · '+LEVELS[day].name+'</button><button id="wardrobe">'+icon(costume())+'My NPC</button><button id="train">Tutorial</button></div>','atlas');
 const menu=$('modalContent');menu.scrollTop=0;
 menu.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>cinema(+b.dataset.go));
 menu.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{setTier(+b.dataset.tier);menu.querySelectorAll('[data-tier]').forEach((t,i)=>t.setAttribute('aria-pressed',i===profile.tier));sfx('pick')});
 $('toggleChaos').onclick=()=>{profile.chaos=!profile.chaos;persist();label('toggleChaos','Chaos '+(profile.chaos?'ON':'OFF'));$('toggleChaos').setAttribute('aria-pressed',profile.chaos);sfx('flip')};
 $('wardrobe').onclick=()=>journal();$('train').onclick=()=>launch(0,true);$('daily').onclick=()=>cinema(day,true)
}
const intros=[
 ['Can I keep the village?','Take the doors first.','Rent it by the minute.'],
 ['I just freed the royal poultry.','Tell them it’s a parade.','Offer them stock options.'],
 ['Will the ogre be my best man?','Only if you whisper.','Borrow his rings. Quietly.'],
 ['Can the dragon sign my sword?','Ask for a fireproof pen.','Use him to roast papad.'],
 ['I’m a professional fisherman now.','Let the fish review you.','Hire a fish as your agent.'],
 ['One selfie with the ghost?','Smile like you’re alive.','Ask her to split the rent.'],
 ['I proposed with a washer. She said yes!','Invite her entire contact list.','Say the horse objected.'],
 ['Is this hot spring free?','Only the first swim.','Put it on the king’s tab.'],
 ['I doubled our money. We owe twice as much.','Pay them in compliments.','Call it a surprise deposit.'],
 ['I think I’m allergic to monsters.','Sneeze in lowercase.','Blame the echo.'],
 ['I borrowed the king’s horse forever.','Return it by speed post.','Teach it to parallel park.'],
 ['Everyone knows we’re in a game. Who gets the crown?','Give all the NPCs paid leave.','Crown the dog. He has a plan.'],
 ['Even ghosts have better footwork than me.','Blame your shoes.','Challenge the DJ.'],
 ['It’s raining tax refunds!','Open the royal umbrella.','Get a bigger pocket.']
];
function cinema(i,daily=false){
 const l=LEVELS[i],q=intros[i],xy=mapPoints[i]||[50,50];
 showPanel(l.name,l.art,'<div class="movie" style="--city:'+xy[0]+'% '+Math.max(0,xy[1]-12)+'%">'+icon(0)+icon(i===6?61:costume())+'<div>“'+q[0]+'”</div></div><p class="brief">'+l.desc+'</p><div class="filmLabel">'+(daily?'DAILY · CHAOS ON · WIN FOR +300 AURA':(i<12?'CHAPTER '+numeral[i]:'SECRET STAGE')+' · '+tierName()+(profile.chaos?' · CHAOS':''))+'</div><p>Pick your reply to start</p><div id="replies">'+[0,1].map(j=>'<button data-choice="'+j+'">'+q[j+1]+'<strong>'+(j?'Double opening score':i===1?'Two more waves':'Time bonus')+'</strong></button>').join('')+'</div><button id="toRealm" class="link">Kingdom map</button>','cinematic');
 $('modalContent').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>launch(i,false,+b.dataset.choice,daily));$('toRealm').onclick=$('close').onclick=renderChapters
}
function journal(tab=0){
 const count=medalCount(),menu=['Outfits','Meme cards','Badges','Secrets'];
 let body='<div class="tabs">'+menu.map((s,i)=>'<button data-tab="'+i+'" aria-pressed="'+(tab===i)+'">'+s+'</button>').join('')+'</div>';
 if(tab===0)body+='<p>★ '+count+' stars earned · '+profile.aura.toLocaleString()+' lifetime aura</p><div class="suits">'+outfits.map((s,i)=>'<button data-style="'+i+'" '+(count<requirements[i]?'disabled':'')+' aria-pressed="'+(profile.style===i)+'">'+icon(60+i)+s+'<small>'+(count<requirements[i]?requirements[i]+' stars':profile.style===i?'Equipped':'Wear')+'</small></button>').join('')+'</div><p>Choose your colours</p><div class="tints">'+['Original','Ice','Rose','Amber'].map((s,i)=>'<button aria-pressed="'+(profile.tint===i)+'" data-tint="'+i+'">'+s+'</button>').join('')+'</div><p>Earn up to three stars per chapter. Wedding disguises and riding gear are mission-specific.</p>';
 if(tab===1)body+='<p>'+profile.cards.length+' / 40 collected · Find these reactions during play.</p><div class="deck">'+lines.map((s,i)=>'<button '+(profile.cards.includes(i+1)?'data-sound="'+(i+1)+'"':'disabled')+'><small>#'+(i+1)+'</small>'+icon(profile.cards.includes(i+1)?[27,2,55,3,0,49,54][i%7]:31)+(profile.cards.includes(i+1)?s:'Undiscovered')+'</button>').join('')+'</div>';
 if(tab===2)body+='<div class="awards">'+Object.entries(badgeList).map(([s,h])=>'<div class="'+(profile.badges.includes(s)?'earned':'')+'">'+icon(profile.badges.includes(s)?29:31)+'<div><strong>'+s+'</strong><br>'+h+'</div></div>').join('')+'</div>';
 if(tab===3)body+='<p>Walk into a violet sparkle to open a secret passage.</p><div class="suits">'+[12,13].map((i,k)=>'<button data-secret="'+i+'" '+(profile.secrets.includes(i)?'':'disabled')+'>'+icon(i===12?48:59)+(profile.secrets.includes(i)?LEVELS[i].name:k?'Search the bank':'Search the hotel')+'</button>').join('')+'</div><p>Endings found · '+profile.endings.length+' / 3</p>'+profile.endings.map(k=>'<p class="brief">'+epilogues[k]+'</p>').join('')+'<p>Chapter XII weighs your last reply and the choices in chapters you’ve cleared.</p>';
 showPanel('My NPC',costume(),body+'<button class="link" id="journalMap">Kingdom map</button>','journal');
 const el=$('modalContent');el.scrollTop=0;
 for(let [key,fn] of Object.entries({tab:journal,style:n=>{profile.style=n;persist();journal()},tint:n=>{profile.tint=n;persist();journal()},sound:n=>playEffect(n,true),secret:n=>cinema(n)}))el.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>fn(+b.dataset[key]));
 el.querySelectorAll('.suits .sprite').forEach(el=>el.style.filter=paint());
 $('journalMap').onclick=renderChapters
}
const paint=()=>['none','hue-rotate(102deg)','hue-rotate(242deg)','sepia(.65) saturate(1.6)'][profile.tint];
function help(){
 showPanel('How to play',19,'<div class="instructions">'+[[60,'You’re the NPC. The blue knight makes terrible decisions. Pick any landmark and answer his question to start.'],[4,'In the village, drag orange items to green chests. Tap signs to flip them. Every chapter has its own controls below the scene.'],[51,'Choose Normal to learn. Mayhem makes enemies faster. Indian Parents Difficulty tightens the clock even further.'],[3,'Turn on Chaos for surprises every 20–30 seconds. The countdown carries between chapters.'],[54,'Tap the comment bubble to pause and replay reactions. Visit My NPC to equip outfits, see badges and enter hidden levels.']].map(([n,s])=>'<div>'+icon(n)+'<span>'+s+'</span></div>').join('')+'</div><button id="teach" class="button gold mini">Try Tutorial</button>');
 $('teach').onclick=()=>launch(0,true)
}
const epilogues=['The NPC Republic · Everyone gets weekends off. The hero is now a background extra.','King Biscuit I · Your dog abolishes fetch and makes the hero Minister of Walkies.','The Great Resignation · Your pranks broke the script. The cast starts a dance school.'];
function endingFor(choice){
 const trouble=Object.entries(profile.decisions).filter(([i,v])=>+i<11&&v===1).length;
 return choice?1:trouble>=3?2:0
}
function setupRun(choice,daily){
 const chaos=profile.chaos||daily;
 Object.assign(state,{choice,daily,day:today(),chaosOn:chaos,earned:[],aura:0,credited:0,mishaps:0,log:[],dog:pt(170,488),nextBark:6,roll:[],reel:[],cam:0,record:0,fxTime:0,nextDance:rr(9,19),party:Math.random()<.4,drama:0});
 $('dance').hidden=true;$('aura').classList.remove('bad');$('shout').hidden=true;$('random').hidden=!chaos;label('random','Chaos · '+Math.ceil(chaosTimer)+'s');label('aura','✦ 0 aura');$('game').classList.toggle('expanded',state.level>=5);
 $('game').classList.toggle('glitch',state.level===11);$('game').style.setProperty('--scene',sceneURL(state.level));
}
function afterLaunch(){
 const i=state.level;
 if(profile.tier===2&&i<5){state.time*=.86;if(i===1)state.total=12;if(i===3)state.total=9}
 if(state.choice===0){
  if(i===1)state.stage.count+=2;else state.time+=5
 }
 if(!i)label('goalText',tierName()+' · Village rescue');
 if(i===1)label('clockLabel','Waves');updateHUD()
}
function clearShow(){
 $('map').style.transform='';$('map').classList.remove('drama');$('overlay').innerHTML='';$('shout').hidden=true;
 $('game').classList.remove('glitch');label('toast','');$('game').inert=false;
}
function findSecret(a,id){
 if(!a.secret||gap(a,a.secret)>53||a.found)return;
 a.found=true;const was=profile.secrets.includes(id);
 if(!was){profile.secrets.push(id);badge('Secret Keeper');persist()}
 gain(250,a.x,a.y-25,39);state.mode='hiddenRoom';keys.clear();releaseControl();mix();$('game').inert=true;
 $('overlay').classList.remove('hidden');
 $('overlay').innerHTML='<div class="panel room"><h2>Secret room!</h2>'+icon(id===12?48:59)+'<p>'+LEVELS[id].name+' is now open in My NPC. You found a hidden stash of 250 points.</p><button id="stayHere" class="button gold mini">Keep playing</button><button id="goSecret" class="link">Leave and enter bonus level</button></div>';
 pocketRoom(id);$('stayHere').onclick=()=>{state.mode='paused';resume()};
 $('goSecret').onclick=()=>{goHome();cinema(id)}
}
function secretArt(a,t){
 if(!a.found){const p=a.secret;disk(p.x,p.y,19+Math.sin(t*4)*3,'#951ffe44','#cc98ff');word('✦',p.x,p.y,30,'#fac3ff')}
}
const players=['@quest_aunty','@chai_knight','@loot_lassi','@sasta_wizard','@king_on_leave','@dragon.exe','@npc_067','@blacksmith_bae','@no_plot_armour'];
function social(id){
 const handle=id?players[(id*7+state.level)%players.length]:'@biscuit_says';
 const likes=(id*37+state.level*29)%320+12+state.combo*8;
 return {handle,id,likes,text:id?lines[id-1]:''}
}
function reaction(id,message){
 let c=social(id);if(message)c.text=message;
 if(!state.log)return;state.current=c;state.log.push(c);
 if(id&&!profile.cards.includes(id)){profile.cards.push(id);persist()}
 label('author',c.handle);likeDisplay()
}
function likeDisplay(){let c=state.current;if(!c)return;let liked=!!profile.likes[c.text];label('love',(liked?'♥ ':'♡ ')+(c.likes+Number(liked)));$('love').setAttribute('aria-pressed',liked)}
$('love').onclick=()=>{let c=state.current;if(!c)return;profile.likes[c.text]=!profile.likes[c.text];if(profile.likes[c.text])badge('Good Dog');likeDisplay();persist();sfx('pick')};
function dogTalk(text,force=false){
 if(!memesOn||!force&&performance.now()-lastComment<1700)return;
 reaction(0,text);html('commentIcon',icon(54));label('banter',text);$('banter').className='live long';lastComment=performance.now();nextCue=lastComment+2450;
 $('history').innerHTML=icon(31)+'<b>'+state.log.length+'</b>';sfx('flip')
}
function showLog(){
 const live=state.mode==='running';if(live)pause();$('overlay').classList.add('hidden');
 showPanel('Village chat',31,'<div id="lineList">'+state.log.slice().reverse().map(c=>'<div class="line"><button class="preview" data-num="'+c.id+'">'+icon(c.id?speaker(c.id):54)+'<span><strong>'+c.handle+' · ♥ '+(c.likes+Number(!!profile.likes[c.text]))+'</strong><br>'+c.text+'</span></button></div>').join('')+'</div><p id="clipNote">Tap a comment to replay the sound.</p><button class="button gold mini" id="backToGame">'+(live?'Resume':'Results')+'</button>','log');
 $('lineList').onclick=e=>{const b=e.target.closest('button');if(b)+b.dataset.num?playEffect(+b.dataset.num,true):sfx('flip')};
 $('backToGame').onclick=$('close').onclick=()=>{closePanel();if(live)resume();else $('overlay').classList.remove('hidden')}
}
function aura(n){
 state.aura+=n;profile.aura+=n;if(state.aura<0)badge('Zero Aura');persist();
 label('aura','✦ '+(state.aura>0?'+':'')+state.aura+' aura');$('aura').classList.toggle('bad',state.aura<0)
}
function account(){
 let a=state;
 const credit=a.level===10?Math.floor(a.rescues/20):a.rescues;
 if(credit>a.credited){aura(100*(credit-a.credited));a.credited=credit}
 if(a.misses>a.mishaps){aura(-500*(a.misses-a.mishaps));a.mishaps=a.misses}
}
const roasts=['Outsmarted by a chair.','Colonel, your chickens escaped.','Stealth rating of a pressure cooker.','Congratulations, you’re tandoori.','The fish filed a restraining order.','Congratulations, you’re the new ghost.','Auntie has forwarded the footage.','You are now a limited-edition pakora.','Even the coins saw you coming.','A dhol would have been quieter.','Your horse gave you one star.','The extras fired their manager.','Even the furniture had better rhythm.','You owe the rain money.'];
function report(won,rank,reason){
 const i=state.level,lastStage=i>=11,l=level();account();$('dance').hidden=true;
 $('game').inert=true;mix();cue(won?'victory':'fail',6);
 let outcome=won?l.ending:reason;
 if(won){
  profile.decisions[i]=state.choice;
  if(state.chaosOn)badge('Chaos Coordinator');if(profile.tier===2)badge('Topper');
  if(i===12)badge('Footloose');
  if(state.daily&&!profile.daily[state.day]){profile.daily[state.day]=true;badge('On a Roll');aura(300);state.earned.push('Daily +300')}
  if(i===11){
   badge('Union Leader');let k=endingFor(state.choice);outcome=epilogues[k];if(!profile.endings.includes(k))profile.endings.push(k)
  }
 }else{
  if(!state.misses)aura(-500);badge('Certified Clown');state.reel=state.roll.slice()
 }
 persist();const show=state.reel.length>1;
 const title=won?(i===11?'The End':i>=12?'Secret cleared!':'Plot saved!'):roasts[i];
 $('overlay').classList.remove('hidden');$('overlay').innerHTML='<div class="panel results"><small>'+l.name+'</small><h2>'+title+'</h2><div class="stars">'+(won?[1,2,3].map(j=>'<span class="'+(j>rank?'grey':'')+'">'+icon(29)+'</span>').join(''):icon(54))+'</div>'+(won?'':'<p class="taunt">'+personalRoast(i)+'</p>')+'<p>'+outcome+'</p><div class="stats"><div>'+state.score+'<small>Score</small></div><div>'+state.aura+'<small>Aura</small></div><div>'+state.maxCombo+'×<small>Streak</small></div></div>'+(state.earned.length?'<p class="goldText">Unlocked · '+state.earned.join(' · ')+'</p>':'')+'<button class="button gold mini" id="resultAction">'+(won?(lastStage?'Kingdom map':'Next Chapter'):'Try Again')+'</button><div id="lastJoke"></div><div class="links">'+(show?'<button class="link" id="slow">Slow-mo replay</button>':'')+'<button id="recap" class="link">Comments</button><button class="link" id="resultMenu">Map</button></div></div>';
 $('resultAction').onclick=()=>{if(won){goHome();lastStage?renderChapters():cinema(i+1)}else launch(i,false,state.choice,state.daily)};
 $('resultMenu').onclick=()=>{goHome();renderChapters()};$('recap').hidden=!state.log.length;$('recap').onclick=showLog;
 label('lastJoke',memesOn?lines[previousCue-1]:'');if(show)$('slow').onclick=replay
}

// Secret rooms can be searched once per visit without spending mission time.
function pocketRoom(id){
 const panel=$('overlay').querySelector('.room');
 const hotel=id===12,lookFor=hotel?58:9;
 const props=hotel?[57,56,7,54,21,13,17,58,29,35,3,31]:[59,42,40,56,13,35,7,58,17,22,9,29];
 for(let j=props.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[props[j],props[k]]=[props[k],props[j]]}
 panel.querySelector('h2').textContent=hotel?'Suite 404':'The Back Vault';
 panel.querySelector('.sprite').remove();
 panel.querySelector('p').innerHTML='<b>'+LEVELS[id].name+' unlocked · +250</b><br>Find the '+(hotel?'spare key':'single coin')+' for a bonus.';
 let stage=document.createElement('div');stage.className='pocket '+(hotel?'suite':'treasury');
 stage.innerHTML=props.map((n,j)=>'<button style="left:'+(6+j%6*15)+'%;top:'+(j<6?22:58)+'%" data-find="'+n+'" aria-label="'+({57:'Bed',56:'Wardrobe',7:'Scroll',54:'Dog',21:'Anvil',13:'Barrel',17:'Book',58:'Key',29:'Star',35:'Bell',3:'Chicken',31:'Speech bubble',59:'Vault',42:'Chest',40:'Crate',22:'Ring',9:'Coin'})[n]+'">'+icon(n)+'</button>').join('');
 panel.querySelector('p').after(stage);
 stage.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  b.disabled=true;
  if(+b.dataset.find===lookFor){
   stage.querySelectorAll('button').forEach(t=>t.disabled=true);
   b.className='found';aura(100);sfx('win');
   if(hotel){state.stage.battery=100;state.stage.lit=true}
   else state.chaos=0;
   label('score',state.score.toLocaleString());panel.querySelector('p').textContent=hotel?'Battery refilled! +100 aura':'Alarm reset! +100 aura'
  }else sfx('pick')
 }
}
function personalRoast(i){
 const n=state.rescues,m=state.misses,a=state.stage;
 const tally=[
  'You saved '+n+' plots. The furniture is unionising.',
  n+' chickens caught. The rest are reviewing your CV.',
  n+' crates parked. Your next job is bubble wrapping bells.',
  n+' crystals. One very smug dragon.',
  n+' fish freed. The lake has unfollowed you.',
  n+' keys. '+(a?.battery<5?'No battery.':'Still no room service.'),
  n+' pranks. The family group chat has screenshots.',
  n+' of 6 ledges. At least the landing was warm.',
  n+' clues. The piggy bank is judging you.',
  n+' gates. I heard you from the main menu.',
  n+'% pursuit. The horse wants to drive.',
  n+' repairs. Did you try turning the kingdom off and on?',
  n+' steps. '+m+' missed beats. The DJ needs a break.',
  n+' coins. I buried more than that on Tuesday.'
 ];
 return 'Biscuit says “'+tally[i]+'”'
}
