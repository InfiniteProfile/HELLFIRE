'use strict';
/* HELLFIRE prototype data layer: profiles are generated deterministically from their permanent ID,
   so IDs/identities persist across refreshes with no stored universe. Follows/reactions use localStorage.
   This is NOT a production database or shared backend. */
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
function seed(str){let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const A=['Va','Ke','Mor','Il','Thar','Sael','Dro','Nyx','Or','Bal','Zer','Cae','Hel','Um','Ry'],B=['zeth','lan','dric','mara','vok','shen','ruun','thos','vael','gorn','ith','kess'],
 C=['of the Ash Gate','Emberborn','the Quiet','Blackwater','of Cinder Reach','Hollowmark','the Younger','Vantollo','Seven-Scars','Dunmere'];
const PLACES=['Cinderhold','the Obsidian Reach','Vael Marrow','the Ninth Furnace','Ash Cathedral','Gravewind Pass','Saltglass Flats','Fort Kharn','the Sunken Foundry'];
const AFF=['Crimson Vanguard','Order of the Cold Flame','Ledger Corps','Ashen Cartographers','Free Wardens of Dross','Ninth Furnace Guild','Unaffiliated'];
const ROLES={
 Commander:{c:'#b3121f',ranks:['Warlord','Legion Marshal','Ember Captain'],o:['Hold the line, I said.','Roll call came back short today.','The Reach fell silent at dusk.','I wrote the orders twice before sending them.'],m:['We lost the eastern ridge near {p} and I will not dress that up.','Three hundred marched from {p}; I counted the ones who walked back.','Our supply carts are burning, yet the men sing.','A scout reported movement at {p} that matches no banner I know.'],e:['Tomorrow we advance anyway.','Sleep is a luxury I have no rank to claim.','Remember their names.','The fire does not care who is right.']},
 Engineer:{c:'#e07a1f',ranks:['Chief Forgewright','Siege Tinker','Boiler-Mage'],o:['Ok, hot take:','Third furnace blew again, shocking nobody.','Day nine of the gear shortage.','Nobody asked, but I fixed it.'],m:['The pressure valve at {p} was installed backwards by someone who clearly hated me.','I rebuilt a ballista crank from a cathedral bell. It sings when fired.','Blackened steel remembers every strain you put on it.','Specs say 40 bars. {p} says it will do 70 once, loudly.'],e:['Send coffee and bolts.','Do not touch the red lever.','Measure twice, curse once.','It works. Do not ask how.']},
 Historian:{c:'#a89877',ranks:['Keeper of Annals','Lorewarden','Scribe-Elder'],o:['It is recorded, though poorly, that','Few remember that','A fragment surfaced in the vaults today:','Consider the Third Collapse, which'],m:['the king of {p} burned his own library to deny the enemy its maps.','the treaty tablets disagree with one another by exactly one clause.','a farmer\'s diary outlived the empire that taxed him.','every chronicle of {p} was written by the victors, and they flatter themselves badly.'],e:['History is a wound that scabs over wrongly.','I will cross-check the ledgers.','More when the ink dries.','Truth is whatever survives the fire.']},
 Medic:{c:'#c9c4c0',ranks:['Field Surgeon','Mender of the Pale Ward','Triage Warden'],o:['Quiet night, finally.','Nobody warns you about the smell.','I stitched until my hands stopped shaking.','Small mercy today:'],m:['a boy from {p} lived who should not have.','we ran out of clean linen and used banners.','I treat both sides here; the wounds look identical.','The ward sleeps. I do not, but the ward does.'],e:['Wash your hands, soldiers.','Be kind, it is cheap.','I will do it again tomorrow.','Pray for dull days.']},
 Scout:{c:'#d4642a',ranks:['Ridge Walker','Ashrunner','Far Eye'],o:['Crossed the {p} ash dunes alone.','Tracks again.','Report from the high ground:','Nothing moves out here, which is the problem.'],m:['I found a chimney standing with no house around it.','the wind carries iron and old smoke from the north.','my water ran out two valleys ago; the ash tastes of cloves.','campfires in the dark form a shape I did not like.'],e:['Heading further in.','Do not follow my trail.','Maps will be wrong by morning.','Back when I am back.']},
 Archivist:{c:'#8c8f98',ranks:['Cipher-Reader','Vault Custodian','Dust Clerk'],o:['Catalogue note 4417:','Misfiled again.','The vault door sticks in {p} weather.','Decoded tonight:'],m:['a transmission with no sender, repeating a name backwards.','a ration ledger that doubles as a love letter.','seals broken from the inside.','the index lists a room that has no door.'],e:['Filed under unresolved.','Handle with gloves and respect.','I keep the copy.','Query the stacks if you dare.']},
 Artist:{c:'#9a4a55',ranks:['Charcoal Painter','Banner-Maker','Street Sculptor'],o:['Drew the market today.','I miss colours.','Soot is a fine pigment, actually.','They asked me to paint a hero.'],m:['I painted the baker of {p} instead, flour on his arms.','ash on wet plaster dries to a quiet grey.','children recognised the sketch of their street and went silent.','a general paid me to leave out the dead, so I left out the general.'],e:['Art is how we keep the lights on inside.','Come see it before the rain.','Unfinished, as ever.','I sign nothing.']},
 Wanderer:{c:'#7d7f88',ranks:['Nameless','Road-Singer','Pilgrim of Nowhere'],o:['Walked all night.','A stranger asked my name; I lied.','No allegiance, no map.','Fire at the crossroads again.'],m:['{p} has a well that answers back, politely.','I trade songs for bread and bread for silence.','the war has been here and gone and nobody told the goats.','someone carved my face on a door in {p}. I have never been there.'],e:['Moving on.','I was never here.','Ask the wind.','Peace is just a very long pause.']}};
const RK=Object.keys(ROLES);
const profCache=new Map();
function profile(id){ // id: decimal string
 if(profCache.has(id))return profCache.get(id);
 const r=rng(seed('H'+id)),role=RK[Math.floor(r()*RK.length)],R=ROLES[role];
 const first=pick(r,A)+pick(r,B),name=first+(r()<.6?' '+pick(r,C):''),
  p={id,role,name,username:(first.toLowerCase()+'_'+BigInt(id).toString(36)),rank:pick(r,R.ranks),loc:pick(r,PLACES),aff:role==='Wanderer'?'Unaffiliated':pick(r,AFF),
   acc:R.c,verified:r()<.07,followers:Math.floor(r()*r()*9000),joined:1200+Math.floor(r()*300),interests:[pick(r,['maps','siege craft','bells','poison lore','ash gardening','cipher games','old songs','blackened steel'])]};
 p.bio=`${p.rank} of ${p.aff}, stationed at ${p.loc}. ${pick(r,R.o).replace('{p}',p.loc)}`;
 let _p;Object.defineProperty(p,'posts',{get(){return _p||(_p=makePosts(p,r,R))}});profCache.set(id,p);if(profCache.size>400)profCache.delete(profCache.keys().next().value);return p}
function makePosts(p,r,R){const out=[],used=new Set(),opens=new Set();let a=0;
 while(out.length<5&&a++<40){const o=pick(r,R.o).replace('{p}',p.loc),m=pick(r,R.m).replace('{p}',pick(r,PLACES)),e=pick(r,R.e),t=`${o} ${m} ${e}`;
  if(used.has(t)||opens.has(o))continue;used.add(t);opens.add(o);
  out.push({id:`${p.id}-${out.length+1}`,author:p.id,username:p.username,name:p.name,text:t,day:1480-out.length*(3+Math.floor(r()*20)),reactions:Math.floor(r()*r()*400)})}
 return out}
const seenText=new Set(); /* global duplicate check: skip identical text across profiles */
const fmtDay=d=>`Day ${d} of the Cinder Calendar`;
const follows=new Set(store.get('hf_follow',[])),reacted=new Set(store.get('hf_react',[]));
const card=(p,big)=>`<article class="card ${big?'big':''}" style="--acc:${p.acc}"><div class="row"><div class="av" aria-hidden="true">${esc(p.name[0])}</div><div><${big?'h1':'h2'}><a href="#/p/${p.id}">${esc(p.name)}</a>${p.verified?' <span title="Verified by the Ledger Corps">✔</span>':''}</${big?'h1':'h2'}>
<div class="meta">@${esc(p.username)} · ID ${p.id} · ${esc(p.rank)} · ${esc(p.loc)}</div></div></div><p>${esc(p.bio)}</p><span class="tag">${esc(p.role)}</span><span class="tag">${esc(p.aff)}</span></article>`;
/* ---- Discovery feed: cursor = next numeric ID, batches of 10, IntersectionObserver ---- */
let cursor=1n,loading=false,io=null;
function feed(){app.innerHTML='<div id="list"></div><div id="sentinel"></div><div class="state" id="st" role="status"></div>';cursor=1n;
 io&&io.disconnect();const s=$('#sentinel');
 if('IntersectionObserver'in window){io=new IntersectionObserver(e=>e[0].isIntersecting&&more(),{rootMargin:'900px'});io.observe(s)}else addEventListener('scroll',function f(){if(!$('#sentinel'))return removeEventListener('scroll',f);innerHeight+scrollY>document.body.scrollHeight-900&&more()},{passive:true});more()}
function more(){if(loading)return;loading=true;const st=$('#st');if(!st){loading=false;return}st.textContent='Summoning more souls…';
 try{const frag=document.createDocumentFragment(),t=document.createElement('template');let h='';for(let i=0;i<10;i++){h+=card(profile(String(cursor++)))}t.innerHTML=h;frag.append(t.content);$('#list').append(frag);st.textContent=''}
 catch(e){st.innerHTML='Failed to load. <button id="rt">Retry</button>';$('#rt').onclick=()=>{loading=false;more()};}
 finally{loading=false}}
/* ---- Profile view ---- */
function view(id){const p=profile(id);io&&io.disconnect();
 app.innerHTML=`<p><a href="#/">← Universe</a></p>${card(p,true)}<div class="card" style="--acc:${p.acc}"><div class="row"><button id="fo" aria-pressed="${follows.has(id)}">${follows.has(id)?'Following':'Follow'}</button><button disabled title="Messaging needs a backend that this prototype does not have">Message (needs backend)</button></div>
 <p class="meta">${p.followers+(follows.has(id)?1:0)} followers · joined year ${p.joined} · interests: ${esc(p.interests.join(', '))}</p></div>
 <section aria-label="Posts" class="card" style="--acc:${p.acc}"><h3>Archive</h3>${p.posts.map(x=>`<div class="post"><p>${esc(x.text)}</p><div class="meta">Post ${x.id} · ${fmtDay(x.day)} · <button data-r="${x.id}" aria-pressed="${reacted.has(x.id)}" style="min-height:32px">🔥 ${x.reactions+(reacted.has(x.id)?1:0)}</button></div></div>`).join('')}</section>`;
 $('#fo').onclick=e=>{follows.has(id)?follows.delete(id):follows.add(id);store.set('hf_follow',[...follows]);view(id)};
 app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const k=b.dataset.r;reacted.has(k)?reacted.delete(k):reacted.add(k);store.set('hf_react',[...reacted]);view(id)});app.focus({preventScroll:true})}
/* ---- Search: digits = exact ID (BigInt-safe); text keeps scanning IDs in small time slices until matches are found ---- */
let sq=null;
function search(q){q=q.trim();io&&io.disconnect();sq=null;if(!q)return location.hash='#/';
 const head=`<p><a href="#/">← Universe</a></p>`;
 if(/^\d+$/.test(q)){const id=BigInt(q).toString();app.innerHTML=head+(id==='0'?'<div class="state">No profile has ID 0.</div>':card(profile(id)));return}
 const tokens=q.toLowerCase().replace(/^@/,'').split(/\s+/).filter(Boolean);
 app.innerHTML=head+'<div id="sres"></div><div class="state" id="sst" role="status"></div>';
 sq={tokens,next:1,limit:100000,found:0};scan(sq)}
function scan(s){if(sq!==s||!$('#sres'))return;const t0=performance.now(),box=$('#sres'),st=$('#sst');let h='';
 while(s.next<=s.limit&&performance.now()-t0<12){const p=profile(String(s.next++));
  const hay=[p.name,p.username,p.id,p.rank,p.loc,p.aff,p.role,p.interests[0]].join(' ').toLowerCase();
  if(s.tokens.every(t=>hay.includes(t))){s.found++;h+=card(p)}}
 if(h){const t=document.createElement('template');t.innerHTML=h;box.append(t.content)}
 if(s.found>=12||s.next>s.limit){const done=s.next>s.limit;
  st.innerHTML=(s.found?s.found+' match(es) found. ':'No match yet. ')+'Searched profile IDs up to '+(s.next-1)+'. <button id="sm">Keep searching</button>';
  $('#sm').onclick=()=>{s.limit=s.next-1+100000;if(s.found>=12)s.found=0;st.textContent='Searching…';scan(s)};return}
 st.textContent='Searching… checked '+(s.next-1)+' profiles, '+s.found+' found';setTimeout(()=>scan(s),0)}
function route(){const m=location.hash.match(/^#\/p\/(\d+)$/);m&&m[1]!=='0'?view(BigInt(m[1]).toString()):feed()}
addEventListener('hashchange',route);$('#sf').onsubmit=e=>{e.preventDefault();search($('#q').value)};route();
/* ---- Embers: ~30 canvas particles, paused when hidden or reduced motion ---- */
(()=>{const c=$('#embers'),x=c.getContext('2d');if(!x||matchMedia('(prefers-reduced-motion:reduce)').matches)return;let w,h,P=[];
 const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);
 for(let i=0;i<30;i++)P.push({x:Math.random()*w,y:Math.random()*h,s:Math.random()*1.6+.4,v:Math.random()*.4+.15});
 (function t(){if(!document.hidden){x.clearRect(0,0,w,h);for(const p of P){p.y-=p.v;p.x+=Math.sin(p.y/40)*.3;if(p.y<0){p.y=h;p.x=Math.random()*w}x.fillStyle='rgba(220,70,30,.55)';x.fillRect(p.x,p.y,p.s,p.s)}}requestAnimationFrame(t)})()})();
