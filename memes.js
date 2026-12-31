'use strict';
const lines=[
'Money follows my brother, money follows!','Pehchaan!','Jaldi the late!','Pure desh ko pagla dunga!','Home from work!',
'Maun vrat!','Hmmmm… better do it!','NEET akhbaar!','Aayein? Baigan?','Just looking like a wow!',
'So beautiful, so elegant, just looking like a wow!','Moye Moye!','Ye bik gayi hai Gormint!','Control Uday, control!','Babu bhaiya, ye kya ho raha hai?',
'25 din mein paisa double!','O bhai, maaro mujhe maaro!','Thoda sa confidence hai, thoda sa overconfidence hai.','Aap chronology samajhiye.','Arre kehna kya chahte ho?',
'67!','Skibidi!','English or Spanish?','What the dog doin?','Bro is NOT him.',
'Let him cook!',"It's giving...",'Aura farming!','Negative aura!','Only in Ohio!',
'Main toh thak gaya bhaisahab.','Mujhe ghar jaana hai.','Ye kya bawasir bana diye ho?','System hang ho gaya hai.','Aaj kuch toofani karte hain.',
'Mereko toh aisa dhak-dhak horela hai.','Bhai kya kar raha hai tu?','Hum pe toh hai hi na.','Ab maza aayega na bhidu!','Arey bolna kya chahte ho?'];
const cues={
 door:[2,5], cash:[1,16], hurry:[3], chaos:[4,15,33], question:[9,20,40,6], lure:[7,8,16],
 wedding:[11,27], victory:[10,28,38], fail:[12,32,31], crown:[13], panic:[14,37,17], clutch:[36,38],
 wall:[25,18,37], sign:[19,9], combo:[28,21,1], chickens:[22,30], freeze:[23,34,6], dog:[24], forge:[26],
 cat:[10,27], miss:[29,25,17], fishing:[32,31,30], potion:[33,22], start:[35,39], dragon:[39,36], well:[9,34],
 chair:[37,14,15], saved:[38,28], go:[39,35], barrel:[5,2], sword:[18,14], bait:[30,25]};
const fxFor=['coins','door','spring','yelp','door','snap','boing','spring','boing','coins','coins','fail','fail','spring','boing','coins','yelp','boing','snap','spring','boing','spring','snap','yelp','fail','boing','spring','coins','fail','boing','fail','yelp','spring','snap','boing','spring','yelp','coins','spring','boing'];
const snippets=new Map(), counts={}, soundtrack=new Audio('assets/village.mp3');
soundtrack.loop=true;soundtrack.volume=.17;
const sounds={};
for(const name of new Set(fxFor)){sounds[name]=new Audio('assets/'+name+'.mp3');sounds[name].preload='auto'}
let activeAudio,muter,captionTimer,nextCue=0,previousCue=0,priority=0,uploadId,bank=null;
function mix(){
 if(!soundOn||!musicOn||document.hidden||state.mode!=='running'){soundtrack.pause();return}
 soundtrack.volume=activeAudio?.paused===false ? .06 : .18;
 if(soundtrack.paused)soundtrack.play().catch(()=>{});
}
function silence(){
 clearTimeout(muter);clearTimeout(captionTimer);
 if(activeAudio)activeAudio.pause();activeAudio=null;
 commentQueue=[];nextCue=0;priority=0;mix();
}
function playEffect(id,preview=false,forceBase=false){
 if(activeAudio)activeAudio.pause();
 clearTimeout(muter);
 if(!soundOn){if(preview&&$('clipNote'))$('clipNote').textContent='Sound is muted. Turn it on in the main menu.';return}
 const custom=!forceBase&&snippets.get(id);
 const a=activeAudio=custom?custom.audio:sounds[fxFor[id-1]];
 a.currentTime=0;a.volume=custom ? .83 : .66;
 if(!custom)a.playbackRate=preview?1:.96+Math.random()*.12;
 const done=()=>{if(a===activeAudio){a.pause();activeAudio=null;mix()}};
 a.onended=done;
 a.play().catch(()=>{if(a!==activeAudio)return;if(custom)playEffect(id,preview,true);else done()});
 muter=setTimeout(done,5000);mix()
}
let commentQueue=[],lastComment=0;
const speaker=id=>[2,27,14,0,3,1,32,15][(id+state.level)%8];
function present(id,rank){
 previousCue=id;reaction(id);priority=rank;lastComment=performance.now();
 nextCue=lastComment+Math.min(3600,1630+lines[id-1].length*32);
 const el=$('banter');el.textContent=lines[id-1];el.className='';void el.offsetWidth;
 el.className='live'+(lines[id-1].length>34?' long':'');
 $('commentIcon').innerHTML=icon(speaker(id));playEffect(id)
}
function cue(event,rank=1){
 if(!memesOn||state.mode==='paused')return;
 const pool=typeof event==='number'?[event]:cues[event];if(!pool)return;
 let n=counts[event]||0,id=pool[n%pool.length];
 if(id===previousCue&&pool.length>1)id=pool[++n%pool.length];
 const now=performance.now();
 state.quips??=[];
 if(id===state.quips.at(-1)&&rank<5)return;
 counts[event]=n+1;state.quips.push(id);
 $('history').innerHTML=icon(31)+'<b>'+((state.log?.length||0)+1)+'</b>';
 if(rank>=5||now>=nextCue||rank>priority&&now-lastComment>=900){
  commentQueue=[];present(id,rank)
 }else{
  commentQueue.push({id,rank,t:now});if(commentQueue.length>3)commentQueue.shift()
 }
}
function pumpComments(){
 if(!memesOn||!commentQueue.length||performance.now()<nextCue)return;
 const ready=commentQueue.filter(x=>performance.now()-x.t<4200).sort((a,b)=>b.rank-a.rank||b.t-a.t);commentQueue=[];
 if(ready.length)present(ready[0].id,ready[0].rank)
}
const spots=[['door',260,184,70],['door',528,140,54],['dog',657,280,54],['forge',225,350,52],['cash',238,493,46],['fishing',747,471,64],['dragon',830,171,69],['well',548,325,40]];
function proximity(dt){
 if(state.mode!=='running'||state.final||state.panic)return;
 if(!state.zones)state.zones=spots.map(()=>({inside:false,cool:0}));
 for(const [i,[name,x,y,r]] of spots.entries()){
  const z=state.zones[i],d=Math.hypot(npc.x-x,npc.y-y);z.cool-=dt;
  if(d>r+32)z.inside=false;
  if(!z.inside&&d<r&&z.cool<=0){
   z.inside=true;z.cool=6;
   cue(name,['door','dog'].includes(name)?3:1);burst(x,y-28,'#fff291',12);
   if((name==='dog'||i===0)&&!z.rewarded){z.rewarded=true;state.score+=67;float(x,y-70,'+67','#fff5ac');updateHUD()}
  }
 }
 if(!state.tutorial&&!state.warned&&state.time<=10){state.warned=true;cue('hurry',3)}
}
function rescueCue(p,kind,close){
 if(kind==='rescue'){cue('saved',4);return}
 if(state.tutorial){cue(p.key==='wall'?'sign':p.key,4);return}
 if(close){cue('clutch',2);return}
 if(state.combo%3===0){cue('combo',2);return}
 cue(({anvil:'forge',cave:'dragon',tavern:'sign',fishsign:'sign'})[p.key]||p.key,1)
}
// Optional recordings stay in this browser. Each numbered line has its own slot.
function setRecording(id,file){
 const prev=snippets.get(id);if(prev){prev.audio.pause();URL.revokeObjectURL(prev.url);snippets.delete(id)}
 if(file){const url=URL.createObjectURL(file);snippets.set(id,{url,audio:new Audio(url)})}
}
function loadClips(){
 try{
  const req=indexedDB.open('bramblewick-reactions',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('clips');
  req.onsuccess=()=>{bank=req.result;const q=bank.transaction('clips').objectStore('clips').openCursor();
   q.onsuccess=()=>{const row=q.result;if(row){setRecording(row.key,row.value);row.continue()}else if($('search'))renderLines()}
  }
 }catch{}
}
function storeRecording(id,file){
 setRecording(id,file);renderLines();const note=$('clipNote');
 if(!note)return;
 note.textContent='Only available until you close this page.';
 try{
  const tx=bank.transaction('clips','readwrite'),s=tx.objectStore('clips');
  if(file)s.put(file,id);else s.delete(id);
  tx.oncomplete=()=>note.textContent=file?'Clip saved in this browser.':'Comic effect restored.'
 }catch{}
}
function receiveClip(){
 const file=$('clip').files[0],id=uploadId;$('clip').value='';if(!file)return;
 const msg=$('clipNote'),url=URL.createObjectURL(file),test=new Audio();
 const error=()=>{URL.revokeObjectURL(url);msg.textContent='Choose a playable audio clip up to 5 seconds and 4 MB.'};
 if(file.size>4194304){error();return}
 test.onerror=error;test.onloadedmetadata=()=>{if(!Number.isFinite(test.duration)||test.duration>5.05){error();return}
 URL.revokeObjectURL(url);storeRecording(id,file)};test.src=url
}
function renderLines(){
 const q=$('search').value.trim().toLowerCase();
 $('lineList').innerHTML=lines.map((l,i)=>{
  const id=i+1,custom=snippets.has(id);
  return (id+' '+l).toLowerCase().includes(q)?'<div class="line"><button class="preview" data-preview="'+id+'"><small>'+String(id).padStart(2,'0')+'</small><i class="tri"></i><span>'+l+'</span></button><button class="add" data-add="'+id+'">'+(custom?'Replace':'+ Clip')+'</button>'+(custom?'<button class="add" data-remove="'+id+'" aria-label="Remove recording">×</button>':'')+'</div>':''
 }).join('')||'<p>No matching memes.</p>'
}
function memeBox(){
 showPanel('Meme Box',17,'<p>Tap a line to hear its effect. Add your own clips up to 5 seconds each, saved only in this browser.</p><input id="search" type="search" placeholder="Find a meme…" aria-label="Search memes"><div id="clipNote" role="status"></div><div id="lineList"></div>','library');
 renderLines();$('search').oninput=renderLines;
 $('lineList').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.preview){document.querySelectorAll('.playing').forEach(el=>el.classList.remove('playing'));b.classList.add('playing');playEffect(+b.dataset.preview,true);setTimeout(()=>b.classList.remove('playing'),1550)}
  if(b.dataset.add){uploadId=+b.dataset.add;$('clip').click()}
  if(b.dataset.remove)storeRecording(+b.dataset.remove,null)
 }
}
