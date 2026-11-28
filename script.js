'use strict';
/* HELLFIRE prototype. Profiles are generated deterministically from their permanent ID (no stored universe).
   Names are a BIJECTION of IDs, so name -> ID is computed directly (no scanning). Follows/reactions: localStorage only.
   Portraits are procedural CSS illustrations, not photos. NOT a production database. */
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
function seed(str){let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
/* ---------- name space (bijective with IDs) ---------- */
const A='Va Ke Mor Il Thar Sael Dro Nyx Or Bal Zer Cae Hel Um Ry Kor Ash Vey Lun Tir Gal Pyr Sor Ane Fen Ost Mal Rhe Jun Cor Ibe Tal Quo Ner Dus Hax Eld Wyr Sib Yth'.split(' ');
const B='zeth lan dric mara vok shen ruun thos vael gorn ith kess mir dun rax lune sel tov bane wick fall reth cael dren hild morn skar pyre lis quor'.split(' ');
const C=['','of the Ash Gate','Emberborn','the Quiet','Blackwater','of Cinder Reach','Hollowmark','the Younger','Vantollo','Seven-Scars','Dunmere','the Pale','Ironvein','of Kharn','Coldhand','the Lame','Fireward','Gravesong','of the Ninth Furnace','Saltmouth','the Unburnt','Longshadow','of Dross','Hollowbell','the Tallow','Redmantle','Cragborn','the Patient','Smokewright','of Vael Marrow','Ashmere','the Blind','Kettleblack','of the Sunken Foundry','Stillwater','the Penitent','Thornlight','Ninefold','the Forsaken','Cairnwatch'];
const NA=A.length,NB=B.length,NC=C.length,N=NA*NB*NC,OFF=12345;
const gcd=(a,b)=>b?gcd(b,a%b):a;let MUL=7919;while(gcd(MUL,N)!==1)MUL++;
function inv(a,m){let t=0,nt=1,r=m,nr=a%m;while(nr){const q=Math.floor(r/nr);[t,nt]=[nt,t-q*nt];[r,nr]=[nr,r-q*nr]}return(t%m+m)%m}
const MINV=inv(MUL,N);
const ROM=[['M',1000],['CM',900],['D',500],['CD',400],['C',100],['XC',90],['L',50],['XL',40],['X',10],['IX',9],['V',5],['IV',4],['I',1]];
const toRoman=n=>{let s='';for(const[r,v]of ROM)while(n>=v){s+=r;n-=v}return s};
const fromRoman=s=>{s=s.toUpperCase();for(let n=2;n<4000;n++)if(toRoman(n)===s)return n;return 0};
const parts=idx=>[Math.floor(idx/(NB*NC)),Math.floor(idx/NC)%NB,idx%NC];
const nameAt=idx=>{const[a,b,c]=parts(idx);return A[a]+B[b]+(C[c]?' '+C[c]:'')};
function nameOf(id){if(isCustom(id)){const c=decodeCustom(id)||{name:'?',twin:0n},n=c.name;return{name:titleCase(n),first:n.split(' ')[0],username:n.replace(/ /g,'_')+(c.twin?'__'+c.twin.toString(36):'')}}
 const j=BigInt(id)-1n,cyc=j/BigInt(N),k=Number(j%BigInt(N)),idx=(MUL*k+OFF)%N,[a,b]=parts(idx);
 let name=nameAt(idx);if(cyc>0n)name+=' '+(cyc<4000n?toRoman(Number(cyc)+1):(cyc+1n).toString());return{name,first:A[a]+B[b]}}
let NAMES=null;const names=()=>NAMES||(NAMES=Array.from({length:N},(_,i)=>nameAt(i).toLowerCase()));
function nameSearch(tokens){tokens=tokens.slice();let cyc=0,last=tokens[tokens.length-1];
 if(tokens.length>1&&/^[ivxlcdm]+$/i.test(last)){const n=fromRoman(last);if(n>=2){cyc=n-1;tokens.pop()}}
 const full=tokens.join(' '),all=names(),items=[];
 for(let i=0;i<N;i++){const n=all[i];if(!tokens.every(t=>n.includes(t)))continue;
  items.push({s:n===full?0:n.startsWith(full)?1:n.split(' ').some(w=>w.startsWith(tokens[0]))?2:3,k:(MINV*((i-OFF+N)%N))%N})}
 items.sort((x,y)=>x.s-y.s||x.k-y.k);const base=BigInt(cyc)*BigInt(N)+1n;return items.map(x=>(BigInt(x.k)+base).toString())}
const CBASE=10n**40n,CB=1114113n;
const isCustom=id=>BigInt(id)>=CBASE;
const cleanName=q=>q.normalize('NFC').replace(/^@/,'').trim().replace(/\s+/g,' ').toLowerCase();
const validName=q=>q.length>0&&q.length<=24&&/^[\p{L}\p{M}\p{N} '\-]+$/u.test(q);
const titleCase=n=>n.replace(/(^|[ \-'])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
/* Every possible name exists at a fixed place in the universe. ID = CBASE + t*CB^(len+1) + v,
   v = the name's characters read as base-CB digits (never 0), t = "twin number" (0 = plain @name, 1 = @name__1 ...).
   Finding a name = computing its place, so it takes the same few steps for "ab" or "fghytr". */
function customId(q,t=0){let v=0n,w=1n;for(const ch of q){v=v*CB+BigInt(ch.codePointAt(0)+1);w*=CB}return(CBASE+BigInt(t)*w*CB+v).toString()}
function decodeCustom(id){let v=BigInt(id)-CBASE;if(v<=0n)return null;const a=[];
 while(v>0n){const d=v%CB;if(d===0n)return a.length?{name:a.reverse().join(''),twin:v/CB}:null;a.push(String.fromCodePoint(Number(d)-1));v/=CB}
 return a.length?{name:a.reverse().join(''),twin:0n}:null}
const idOk=id=>{if(!isCustom(id))return true;const c=decodeCustom(id);return !!c&&validName(c.name)&&cleanName(c.name)===c.name};
const b36=s=>{let v=0n;for(const c of s.toLowerCase())v=v*36n+BigInt(parseInt(c,36));return v};
/* ---------- roles & content ---------- */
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
const HAIRS={Commander:['helm','short','mohawk','hood'],Engineer:['short','mohawk','bald','long'],Historian:['bald','short','hood','long'],Medic:['hood','short','long','bald'],Scout:['hood','mohawk','short','long'],Archivist:['bald','short','long','hood'],Artist:['long','mohawk','short','long'],Wanderer:['hood','long','bald','short']};
const EXTRAS={Commander:['scar','horns','war','none'],Engineer:['goggles','goggles','scar','none'],Historian:['none','none','scar','mask'],Medic:['mask','none','none','scar'],Scout:['mask','scar','war','none'],Archivist:['none','goggles','none','mask'],Artist:['war','none','none','scar'],Wanderer:['mask','scar','none','none']};
const SK=['#f1c9a5','#e0a87c','#c68a5e','#a56b43','#7d4c2e','#5a3420','#d9d4cf','#9aa39c'],HC=['#16110f','#3a2417','#6b4a2b','#a8a39b','#d9d5cf','#7a1016','#2a2d3a','#b5651d'],
 EC=['#ff5a1f','#ffcc33','#e8e8f0','#7ad7ff','#ff2a3a','#9be15d'],FR=['40% 40% 48% 48%/34% 34% 66% 66%','46% 46% 40% 40%/40% 40% 60% 60%','34% 34% 50% 50%/30% 30% 70% 70%'],
 BG=[['#3a0a10','#0a0508'],['#2b1a10','#0b0806'],['#1c1c24','#08080b'],['#401208','#0c0605'],['#2a0d22','#08050a']];
const INT=['maps','siege craft','bells','poison lore','ash gardening','cipher games','old songs','blackened steel'];
const M=RK.length*3*PLACES.length*AFF.length*INT.length;let MUL2=4999;while(gcd(MUL2,M)!==1)MUL2++;const MINV2=inv(MUL2,M),OFF2=777;
function attrsOfG(g){let x=g;const interest=INT[x%8];x=Math.floor(x/8);let aff=AFF[x%7];x=Math.floor(x/7);const loc=PLACES[x%9];x=Math.floor(x/9);const ri=x%3;x=Math.floor(x/3);const role=RK[x];
 return{role,rank:ROLES[role].ranks[ri],loc,aff:role==='Wanderer'?'Unaffiliated':aff,interest}}
const gOf=id=>isCustom(id)?seed('G'+id)%M:(MUL2*Number((BigInt(id)-1n)%BigInt(M))+OFF2)%M;
const attrHay=g=>{const a=attrsOfG(g);return(a.role+' '+a.rank+' '+a.loc+' '+a.aff+' '+a.interest).toLowerCase()};
const profCache=new Map();
function profile(id){
 if(profCache.has(id))return profCache.get(id);
 const r=rng(seed('H'+id)),at=attrsOfG(gOf(id)),role=at.role,R=ROLES[role],nm=nameOf(id),bg=pick(r,BG);
 const p={id,role,name:nm.name,username:nm.username||nm.first.toLowerCase()+'_'+BigInt(id).toString(36),rank:at.rank,loc:at.loc,aff:at.aff,
  acc:R.c,verified:r()<.07,followers:Math.floor(r()*r()*9000),joined:1200+Math.floor(r()*300),interests:[at.interest],
  look:{sk:pick(r,SK),hc:pick(r,HC),ec:pick(r,EC),b1:bg[0],b2:bg[1],fr:pick(r,FR),br:Math.floor(r()*31)-12,m:Math.floor(r()*3),h:pick(r,HAIRS[role]),x:pick(r,EXTRAS[role])}};
 p.bio=`${p.rank} of ${p.aff}, stationed at ${p.loc}. ${pick(r,R.o).replace('{p}',p.loc)}`;
 let _p;Object.defineProperty(p,'posts',{get(){return _p||(_p=makePosts(p,r,R))}});
 profCache.set(id,p);if(profCache.size>500)profCache.delete(profCache.keys().next().value);return p}
function makePosts(p,r,R){const out=[],used=new Set(),opens=new Set();let a=0;
 while(out.length<5&&a++<40){const o=pick(r,R.o).replace('{p}',p.loc),m=pick(r,R.m).replace('{p}',pick(r,PLACES)),e=pick(r,R.e),t=`${o} ${m} ${e}`;
  if(used.has(t)||opens.has(o))continue;used.add(t);opens.add(o);
  out.push({id:`${p.id}-${out.length+1}`,text:t,day:1480-out.length*(3+Math.floor(r()*20)),reactions:Math.floor(r()*r()*400)})}
 return out}
/* ---------- procedural CSS portrait ---------- */
const portrait=p=>{const l=p.look;return`<div class="pt" role="img" aria-label="Portrait of ${esc(p.name)}" data-h="${l.h}" data-x="${l.x}" data-m="${l.m}" style="--sk:${l.sk};--hc:${l.hc};--ec:${l.ec};--b1:${l.b1};--b2:${l.b2};--cl:${p.acc};--fr:${l.fr};--br:${l.br}deg"><i class="hn"></i><i class="sh"></i><i class="nk"></i><i class="hb"></i><i class="fc"><b class="ey l"></b><b class="ey r"></b><b class="bw l"></b><b class="bw r"></b><b class="ns"></b><b class="mt"></b><b class="ex"></b></i><i class="hf"></i></div>`};
const fmtDay=d=>`Day ${d} of the Cinder Calendar`;
const follows=new Set(store.get('hf_follow',[])),reacted=new Set(store.get('hf_react',[]));
const shortId=id=>id.length>22?id.slice(0,10)+'…'+id.slice(-6):id;
const card=(p,big)=>`<article class="card ${big?'big':''}" style="--acc:${p.acc}"><div class="row">${portrait(p)}<div><${big?'h1':'h2'}><a href="#/p/${p.id}">${esc(p.name)}</a>${p.verified?' <span title="Verified by the Ledger Corps">✔</span>':''}</${big?'h1':'h2'}>
<div class="meta">@${esc(p.username)} · <span title="${p.id}">ID ${shortId(p.id)}</span> · ${esc(p.rank)} · ${esc(p.loc)}</div></div></div><p>${esc(p.bio)}</p><span class="tag">${esc(p.role)}</span><span class="tag">${esc(p.aff)}</span></article>`;
/* ---------- infinite loading helper (re-observes so a still-visible sentinel keeps loading) ---------- */
let io=null,scrollFn=null;
function unwatch(){io&&io.disconnect();io=null;scrollFn&&removeEventListener('scroll',scrollFn);scrollFn=null}
function watch(fn){unwatch();const s=$('#sentinel');if(!s)return;
 if('IntersectionObserver'in window){io=new IntersectionObserver(e=>{if(e[0].isIntersecting){fn();if(io){io.unobserve(s);io.observe(s)}}},{rootMargin:'900px'});io.observe(s)}
 else{scrollFn=()=>{innerHeight+scrollY>document.body.scrollHeight-900&&fn()};addEventListener('scroll',scrollFn,{passive:true});fn()}}
const append=html=>{const t=document.createElement('template');t.innerHTML=html;$('#list').append(t.content)};
/* ---------- discovery feed: cursor = next ID, 10 per batch ---------- */
function feed(){app.innerHTML='<div id="list"></div><div id="sentinel"></div><div class="state" id="st" role="status"></div>';let cur=1n,busy=false;
 watch(()=>{if(busy||!$('#st'))return;busy=true;try{let h='';for(let i=0;i<10;i++)h+=card(profile(String(cur++)));append(h);$('#st').textContent=''}
  catch{$('#st').innerHTML='Failed to load. <button id="rt">Retry</button>';$('#rt').onclick=()=>{busy=false;feed()}}finally{busy=false}})}
/* ---------- profile view ---------- */
function view(id){const p=profile(id);unwatch();
 app.innerHTML=`<p><a href="#/">← Universe</a></p>${card(p,true)}<div class="card" style="--acc:${p.acc}"><div class="row"><button id="fo" aria-pressed="${follows.has(id)}">${follows.has(id)?'Following':'Follow'}</button><button disabled title="Messaging needs a backend that this prototype does not have">Message (needs backend)</button></div>
 <p class="meta">${p.followers+(follows.has(id)?1:0)} followers · joined year ${p.joined} · interests: ${esc(p.interests.join(', '))}</p></div>
 <section aria-label="Posts" class="card" style="--acc:${p.acc}"><h3>Archive</h3>${p.posts.map(x=>`<div class="post"><p>${esc(x.text)}</p><div class="meta">Post ${x.id} · ${fmtDay(x.day)} · <button data-r="${x.id}" aria-pressed="${reacted.has(x.id)}" style="min-height:32px">🔥 ${x.reactions+(reacted.has(x.id)?1:0)}</button></div></div>`).join('')}</section>`;
 $('#fo').onclick=()=>{follows.has(id)?follows.delete(id):follows.add(id);store.set('hf_follow',[...follows]);view(id)};
 app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const k=b.dataset.r;reacted.has(k)?reacted.delete(k):reacted.add(k);store.set('hf_react',[...reacted]);view(id)});app.focus({preventScroll:true})}
/* ---------- search ---------- */
function paged(src,head,msg){unwatch();const arr=Array.isArray(src);app.innerHTML=head+`<div class="state" role="status">${esc(msg||(arr?src.length+' profile(s) found':'Matches (scroll for more)'))}</div><div id="list"></div><div id="sentinel"></div>`;let i=0,done=false;
 watch(()=>{if(done)return;const ids=arr?src.slice(i,i+15):src(15);i+=15;if(!ids.length||(arr&&i>=src.length))done=true;if(ids.length)append(ids.map(x=>card(profile(x))).join(''));if(done)unwatch()})}
function attrSource(tokens,nameIds){ // lazy, infinite, ordered by ID; no scanning
 if(nameIds){let cyc=0;return n=>{const out=[];while(out.length<n&&cyc<400){for(const id of nameIds){const x=(BigInt(id)+BigInt(cyc)*BigInt(N)).toString(),h=attrHay(gOf(x));if(tokens.every(t=>h.includes(t)))out.push(x)}cyc++}return out}}
 const R=[];for(let g=0;g<M;g++){const h=attrHay(g);if(tokens.every(t=>h.includes(t)))R.push((MINV2*((g-OFF2+M)%M))%M)}
 R.sort((x,y)=>x-y);if(!R.length)return null;let c=0,i=0;
 return n=>{const out=[];while(out.length<n){out.push((BigInt(c)*BigInt(M)+BigInt(R[i])+1n).toString());if(++i>=R.length){i=0;c++}}return out}}
let VOCAB=null;const vocab=()=>VOCAB||(VOCAB=new Set([...RK,...Object.values(ROLES).flatMap(r=>r.ranks),...PLACES,...AFF,...INT].flatMap(x=>x.toLowerCase().split(' '))));
/* exact username -> id (or null). Generated: first_base36id. Typed names: name_with_underscores[__twin36] */
function byHandle(h){let m=h.match(/^([a-z]+)_([0-9a-z]+)$/);
 if(m){const id=b36(m[2]);if(id>0n&&!isCustom(id.toString())){const p=profile(id.toString());if(p.username===h)return p.id}}
 m=h.match(/^([^_]+(?:_[^_]+)*)(?:__([0-9a-z]+))?$/);if(!m)return null;
 const name=m[1].replace(/_/g,' '),twin=m[2]===undefined?0n:b36(m[2]);
 if(m[2]!==undefined&&twin===0n)return null;
 return validName(name)&&cleanName(name)===name?customId(name,twin):null}
function search(q){q=q.trim();unwatch();const head='<p><a href="#/">← Universe</a></p>',none=t=>{app.innerHTML=head+'<div class="state">'+esc(t)+'</div>'};
 /* 1. digits only -> that profile ID ("1 1" = 11) */
 if(/^\d+(\s+\d+)*$/.test(q)){const id=BigInt(q.replace(/\s+/g,'')).toString();return id==='0'||!idOk(id)?none('No profile has that ID.'):paged([id],head)}
 /* 2. @handle (or anything with _) -> exactly that username, one profile */
 if(q[0]==='@'||q.includes('_')){const h=q.replace(/^@/,'').trim().replace(/\s+/g,'_').toLowerCase(),id=byHandle(h);
  return id?paged([id],head,'Exact username @'+h):none('No such username. Names use letters, digits, spaces, \u2019 and -, up to 24 characters.')}
 /* 3. plain text -> profiles with that NAME, and the usernames of that name (name, name__1, name__2 ... never ends) */
 const tokens=q.toLowerCase().split(/\s+/).filter(Boolean),all=names(),cn=cleanName(q);
 const ids=nameSearch(tokens);
 if(ids.length&&profile(ids[0]).name.toLowerCase()===cn)return paged(ids,head); /* exact existing name */
 if(validName(cn)&&!tokens.some(t=>vocab().has(t))){
  const lead=[customId(cn,0),...ids.slice(0,30)];let li=0,t=1;
  return paged(n=>{const out=[];while(out.length<n&&li<lead.length)out.push(lead[li++]);while(out.length<n)out.push(customId(cn,t++));return out},head,'Profiles named \u201c'+titleCase(cn)+'\u201d \u2014 usernames @'+cn.replace(/ /g,'_')+', @'+cn.replace(/ /g,'_')+'__1, @'+cn.replace(/ /g,'_')+'__2 \u2026 (scroll, it never ends)')}
 if(ids.length)return paged(ids,head);
 const nt=tokens.filter(t=>all.some(n=>n.includes(t))),at=tokens.filter(t=>!nt.includes(t));
 if(nt.length&&at.length){const base=nameSearch(nt);if(base.length){const src=attrSource(at,base);if(src)return paged(src,head)}}
 else if(!nt.length){const src=attrSource(tokens);if(src)return paged(src,head)}
 none('No profile matches \u201c'+q+'\u201d.')}
function route(){const m=location.hash.match(/^#\/p\/(\d+)$/);m&&m[1]!=='0'&&idOk(m[1])?view(BigInt(m[1]).toString()):feed()}
addEventListener('hashchange',route);let qt;const run=()=>{const v=$('#q').value.trim();if(!v){return location.hash==='#/'||!location.hash?feed():(location.hash='#/')}search(v)};
$('#sf').onsubmit=e=>{e.preventDefault();clearTimeout(qt);run()};$('#q').addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(run,150)});route();
/* ---------- embers ---------- */
(()=>{const c=$('#embers'),x=c.getContext('2d');if(!x||matchMedia('(prefers-reduced-motion:reduce)').matches)return;let w,h,P=[];
 const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);
 for(let i=0;i<30;i++)P.push({x:Math.random()*w,y:Math.random()*h,s:Math.random()*1.6+.4,v:Math.random()*.4+.15});
 (function t(){if(!document.hidden){x.clearRect(0,0,w,h);for(const p of P){p.y-=p.v;p.x+=Math.sin(p.y/40)*.3;if(p.y<0){p.y=h;p.x=Math.random()*w}x.fillStyle='rgba(220,70,30,.55)';x.fillRect(p.x,p.y,p.s,p.s)}}requestAnimationFrame(t)})()})();
