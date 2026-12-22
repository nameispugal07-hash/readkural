'use strict';
const $=id=>document.getElementById(id),modal=$('modal'),content=$('content'),lang=$('lang');
const icons={
book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
save:'M6 3H18V21L12 17L6 21Z',chart:'M4 20V13M11 20V4M18 20V9',
world:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2',
moon:'M21 14A9.5 9.5 0 0 1 10 3A9.6 9.6 0 1 0 21 14Z',
sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V3M12 21V23M1 12H3M21 12H23M4 4L5.5 5.5M18.5 18.5L20 20M4 20L5.5 18.5M18.5 5.5L20 4',
search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',close:'M6 6L18 18M6 18L18 6',
copy:'M9 9H21V21H9ZM15 5V3H3V15H5',share:'M12 15V2M7 7L12 2L17 7M4 12V21H20V12',
play:'M6 4L20 12L6 20Z',stop:'M5 5H19V19H5Z',check:'M4 12L10 18L20 6',diamond:'M12 4L18 12L12 20L6 12Z',
fire:'M12 2Q13 7 7 11L6 7C-1 23 20 27 20 14Q20 8 12 2Z',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18'};
function ic(k,size=19,fill=false){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="${fill?'currentColor':'none'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`}
document.querySelectorAll('[data-i]').forEach(x=>x.insertAdjacentHTML('afterbegin',ic(x.dataset.i)));
const langs={en:'English',ta:'தமிழ்',hi:'हिन्दी',te:'తెలుగు',kn:'ಕನ್ನಡ',ml:'മലയാളം',fr:'Français',de:'Deutsch',ko:'한국어',ms:'Melayu',pl:'Polski',ru:'Русский',sv:'Svenska'};
for(let l in langs)lang.add(new Option(langs[l],l))
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const key='kural-v1',valid=n=>Number.isInteger(n)&&n>=1&&n<=1330;
function date(off=0){let d=new Date();d.setDate(d.getDate()+off);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function check(s){return s?.version===1&&valid(s.last)&&typeof s.l==='string'&&Object.hasOwn(langs,s.l)&&[1,3,5,10,20].includes(s.goal)&&Array.isArray(s.saved)&&s.saved.every(valid)&&s.saved.length<=1330&&new Set(s.saved).size===s.saved.length&&s.days&&typeof s.days==='object'&&!Array.isArray(s.days)&&Object.entries(s.days).every(([d,a])=>/^\d{4}-\d\d-\d\d$/.test(d)&&Array.isArray(a)&&a.length<=1330&&new Set(a).size===a.length&&a.every(valid))}
let s={version:1,days:{},last:1,saved:[],l:'en',goal:5,dark:false},timer;
function note(msg){let t=$('toast');(modal.open?modal:document.body).append(t);t.hidden=false;t.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,4200)}
try{let x=JSON.parse(localStorage.getItem(key));if(check(x))s=x}catch{note('Storage unavailable. Export your progress before leaving.')}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{note('Saving failed. Export a backup from My journey.')}}
let n=Number(location.hash.slice(1))||s.last;if(!valid(n))n=1;
let l=s.l,reading,token=0,current='',cache={},today=date(),spoken={};
function complete(){return new Set(Object.values(s.days).flat())}
function activity(){return [...new Set(Object.keys(s.days).sort().reverse().flatMap(d=>[...s.days[d]].reverse()))]}
function streak(){let i=s.days[date()]?.length?0:1,a=0;while(s.days[date(-i++)]?.length)a++;return a}
function daily(){return Math.floor(Date.parse(date())/86400000)%1330+1}
function focusRead(){$('read').scrollIntoView({block:'start'})}
function go(id){if(!valid(id))return;modal.close();const returning=section!==0;switchSection(0);n=s.last=id;history.replaceState(null,'','#'+n);save();paint();if(!returning||$('read').getBoundingClientRect().top<0)focusRead()}
function bookmark(){let b=s.saved.includes(n);s.saved=b?s.saved.filter(x=>x!==n):[n,...s.saved];save();paint();note(b?'Bookmark removed':'Kural saved')}
function mark(){let a=s.days[date()]??=[];if(!a.includes(n))a.push(n);else a.splice(a.indexOf(n),1);save();paint()}
function stats(){
let count=complete().size,p=(count/13.3).toFixed(1),read=s.days[date()]?.length||0,d=daily();
$('stats').innerHTML=`<div class="row"><h2>My journey</h2><span class="pill">${ic('fire',16)} ${streak()} days</span></div>
<div class="row"><div class="count">${count} <small>/ 1,330 read</small></div><small>${+p}%</small></div><div class="track"><div style="width:${p}%"></div></div>
<div class="row"><strong>Daily goal</strong><small>${read} / ${s.goal} Kurals</small></div>
<div class="week">${Array.from({length:7},(_,i)=>{let off=i-(new Date().getDay()+6)%7,day=date(off),done=s.days[day]?.length;return `<span title="${day} · ${done||0} read">${'MTWTFSS'[i]}<b class="${off===0?'today ':''}${done?'done':''}">${done?ic('check',15):Number(day.slice(-2))}</b></span>`}).join('')}</div>
<button class="line full" onclick="journey()">View progress</button>`;
$('daily').innerHTML=`<div class="row"><span class="tag">${ic('sun')} Kural of the day</span><small>#${d}</small></div><p class="mini" lang="ta">${esc(verses[d-1].ta)}</p><button class="play" onclick="go(${d})">${ic('book')} Read today’s Kural</button>`
}
function audio(k){return `<button disabled class="play voice" id="a${k}" onclick="speak('${k}')">Listen</button>`}
function paint(){
stop();let v=verses[n-1],c=Math.floor((n-1)/10),done=s.days[date()]?.includes(n),saved=s.saved.includes(n);token++;lang.value=l;document.body.classList.toggle('dark',!!s.dark);$('theme').innerHTML=ic(s.dark?'sun':'moon',22);spoken={ta:['ta',v.ta],text:[l,v[l]]};
$('read').innerHTML=`<div class="row"><div class="tools"><button class="pill" onclick="findVerse()">Kural ${n}</button><button class="chapter" onclick="list('Chapter ${c+1}',chapterIds(${c}))">${esc(chapters[c][l==='ta'?0:1])}</button></div>
<div class="tools"><button title="Copy" aria-label="Copy" onclick="shareText(false)">${ic('copy')}</button><button title="Share" aria-label="Share" onclick="shareText(true)">${ic('share')}</button><button aria-label="Bookmark" aria-pressed="${saved}" onclick="bookmark()">${ic('save',20,saved)}</button></div></div>
<div class="verse" lang="ta">${esc(v.ta)}</div><div class="center">${audio('ta')}<button class="muted" onclick="$('roman').hidden=!$('roman').hidden">Aa · Pronunciation</button></div>
<p id="voiceInfo" role="status" hidden></p><p id="roman" class="mini" hidden>${esc(v.roman)}</p><div class="divider">${ic('diamond',16,true)}</div>
${l==='ta'?'':`<div class="row"><span class="tag">${langs[l]} translation</span>${audio('text')}</div><p class="translation" lang="${l}">${esc(v[l])}</p>`}
<div id="explain"></div><div class="row bottom"><button class="line" onclick="go(n-1)" ${n===1?'disabled':''}>Previous</button><button class="${done?'line':'primary'}" onclick="mark()">${ic('check',16)}${done?'Read today · Undo':'Mark as read'}</button><button class="line" onclick="go(n+1)" ${n===1330?'disabled':''}>Next</button></div>`;
stats();meaning();if(section===2)bookmarks()
}
lang.addEventListener('pointerdown',()=>{lang.style.outline='none'});
lang.addEventListener('keydown',()=>{lang.style.removeProperty('outline')});
lang.addEventListener('blur',()=>{lang.style.removeProperty('outline')});
lang.onchange=()=>{s.l=l=lang.value;save();paint()};
// Only voices advertised by this device and browser are eligible.
const speech=window.speechSynthesis;
const voiceNames={ta:'Tamil',fr:'French',hi:'Hindi',te:'Telugu',kn:'Kannada',ml:'Malayalam',de:'German',ko:'Korean',ms:'Malay',pl:'Polish',ru:'Russian',sv:'Swedish'};
function voiceFor(code){
 if(!speech||typeof window.SpeechSynthesisUtterance!=='function')return null;
 try{
  const matches=speech.getVoices().filter(v=>v.lang?.toLowerCase().split(/[-_]/)[0]===code);
  return matches.find(v=>v.localService&&v.default)||matches.find(v=>v.localService)||matches.find(v=>v.default)||matches[0]||null
 }catch{return null}
}
function updateAudio(){
 const missing=new Set();
 for(const k of ['ta','text','mean']){
  const btn=$('a'+k);if(!btn||!spoken[k])continue;
  const code=spoken[k][0],voice=voiceFor(code),active=reading?.k===k;
  const name=voiceNames[code]||langs[code];
  const target=k==='ta'?'Tamil original':k==='mean'?name+' meaning':name+' translation';
  btn.disabled=!active&&!voice;
  if(btn.disabled)missing.add(name);
  const label=active?'Stop':btn.disabled?'No voice':k==='ta'?'Listen in Tamil':'Listen';
  const title=active?'Stop '+target:voice?'Listen to '+target+' using '+voice.name:'No '+name+' voice available';
  btn.title=title;btn.setAttribute('aria-label',title);
  btn.innerHTML=ic(active?'stop':k==='ta'?'play':'sound',17,active||k==='ta')+' '+label
 }
 const info=$('voiceInfo');
 if(info){
  info.hidden=!missing.size;
  info.textContent=!speech||!window.SpeechSynthesisUtterance?'This browser does not support speech playback.':"Voice unavailable for "+[...missing].join(', ')+". Enable a matching voice in your device’s speech settings to listen."
 }
}
function stop(){
 if(!reading)return;
 const old=reading;reading=null;
 clearTimeout(old.timer);old.u.onend=old.u.onerror=null;
 try{speech.cancel()}catch{}
 updateAudio()
}
function speak(k){
 const same=reading?.k===k;stop();if(same||!spoken[k])return;
 const [code,text]=spoken[k],voice=voiceFor(code);
 if(!voice){updateAudio();return}
 const u=new SpeechSynthesisUtterance(text),x=reading={k,u};
 u.voice=voice;u.lang=voice.lang;u.rate=.95;
 function failed(){
  if(reading!==x)return;
  stop();note('This voice could not play. Check your device’s speech settings.')
 }
 u.onend=()=>{if(reading===x){clearTimeout(x.timer);reading=null;updateAudio()}};
 u.onerror=failed;
 x.timer=setTimeout(failed,Math.max(30000,text.length*180));
 updateAudio();
 try{if(speech.paused)speech.resume();speech.speak(u)}catch{failed()}
}
speech?.addEventListener?.('voiceschanged',updateAudio);
window.addEventListener('pageshow',updateAudio);
window.addEventListener('focus',updateAudio);
window.addEventListener('pagehide',stop);
if(speech){setTimeout(updateAudio,500);setTimeout(updateAudio,2500)}
const first={hi:'जैसे वर्णमाला अ से शुरू होती है, वैसे ही वल्लुवर ईश्वर को संसार का मूल मानते हैं।',fr:'Valluvar compare la première lettre de l’alphabet à Dieu, qu’il présente comme l’origine du monde.',de:'So wie das Alphabet mit A beginnt, sieht Valluvar in Gott den Ursprung der Welt.',te:'అక్షరాలు అకారంతో మొదలైనట్లు, ప్రపంచానికి మూలం దేవుడని వల్లువర్ చెబుతున్నారు.',kn:'ಅಕ್ಷರಗಳು ಅಕಾರದಿಂದ ಆರಂಭವಾಗುವಂತೆ, ಜಗತ್ತಿಗೆ ದೇವರೇ ಮೂಲ ಎಂದು ಕವಿ ಹೇಳುತ್ತಾರೆ.',ml:'അക്ഷരമാല അയിൽ തുടങ്ങുന്നതുപോലെ ലോകത്തിന്റെ ഉറവിടം ദൈവമാണെന്ന് കവി പറയുന്നു.',ko:'시인은 알파벳의 첫 글자에 빗대어 신이 세상의 근원이라고 말합니다.',ms:'Seperti abjad bermula dengan A, penyair melihat Tuhan sebagai asal segala yang wujud.',pl:'Tak jak alfabet zaczyna się od A, tak według poety Bóg jest początkiem świata.',ru:'Как алфавит начинается с буквы А, так и Бог, по мысли поэта, даёт начало миру.',sv:'Precis som alfabetet börjar med A beskriver poeten Gud som världens ursprung.'};
function meaning(){
let v=verses[n-1],x=l==='en'?v.meaning:l==='ta'?v.urai:n===1?first[l]:cache[l+n];
current=x||v.meaning;spoken.mean=[x?l:'en',current];
$('explain').innerHTML=`<div class="row"><span class="tag">${l==='ta'?'பொருள்':x?'Meaning':'English meaning'}</span>${audio('mean')}</div><p class="meaning" lang="${x?l:'en'}">${esc(current)}</p>`+(!x?`<button class="line" id="translate" onclick="translateMeaning()">Translate meaning · ${langs[l]}</button><small id="help"> Uses your browser or sends the English explanation to MyMemory.</small>`:!['en','ta'].includes(l)?'<small>Machine-assisted explanation · Check against the original.</small>':'')
updateAudio()
}
async function translateMeaning(){
stop();let id=token,code=l,num=n,v=verses[n-1].meaning,btn=$('translate');btn.disabled=true;btn.textContent='Translating…';let out;
try{if(window.Translator){let opts={sourceLanguage:'en',targetLanguage:code};out=await Promise.race([(async()=>{if(await Translator.availability(opts)!=='available')return;let tr=await Translator.create(opts);try{return await tr.translate(v)}finally{tr.destroy()}})(),new Promise(resolve=>setTimeout(resolve,2500))])}}catch{}
try{if(!out){let r=await fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:v,langpair:'en|'+code}),{signal:AbortSignal.timeout(12000)});let j=await r.json();if(!r.ok||+j.responseStatus!==200)throw Error();out=j.responseData.translatedText}
if(!out||out===v||/MYMEMORY WARNING/i.test(out))throw Error();cache[code+num]=out;if(id===token){if(reading?.k==="mean")stop();meaning()}
}catch{if(id===token){btn.disabled=false;btn.textContent='Retry translation';$('help').textContent=' Translation unavailable or daily limit reached. English shown.'}}
}
function show(title,html){$('heading').textContent=title;content.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function chapterIds(c){return Array.from({length:10},(_,i)=>10*c+i+1)}
function rows(ids){let set=complete();return ids.map(i=>`<button class="item" onclick="go(${i})"><b>${i}</b><span>${esc(verses[i-1].ta.split('\n')[0])}<small>${esc(verses[i-1][l].slice(0,115))}</small></span>${set.has(i)?ic('check'):''}</button>`).join('')||'<p>No Kurals here yet.</p>'}
function list(title,ids=s.saved){show(title,'<div class="results">'+rows(ids)+'</div>')}
let section=0;
const tabs=[...document.querySelectorAll('nav button')].slice(0,3);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function placeMarker(){
 const tab=tabs[section],marker=$('navMarker');
 marker.style.width=tab.offsetWidth+'px';
 marker.style.transform='translateX('+tab.offsetLeft+'px)'
}
function switchSection(next){
 const previous=section;
 if(previous===next)return;
 stop();
 section=next;
 tabs.forEach((tab,i)=>{
  tab.classList.toggle('active',i===next);
  if(i===next)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current')
 });
 placeMarker();
 const shelf=$('shelf'),panel=next?shelf:$('read');
 $('read').hidden=next!==0;shelf.hidden=!next;
 if(next===1)browse();
 if(next===2)bookmarks();
 if(!next)shelf.replaceChildren();
 if(!motion.matches&&panel.animate){
  panel.getAnimations().forEach(a=>a.cancel());
  panel.animate([{opacity:.28,transform:'translateX('+(next>previous?18:-18)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:245,easing:'cubic-bezier(.2,.72,.24,1)'})
 }
}
function bookmarks(){
 $('shelf').innerHTML='<div class="row"><h2>Bookmarks</h2><small>'+s.saved.length+' saved</small></div>'+
 (s.saved.length?'<div class="results">'+rows(s.saved)+'</div>':'<p class="mini">Tap the bookmark icon on a Kural to save it here.</p><button class="line" onclick="switchSection(0)">Return to reading</button>')
}
function browse(){
 $('shelf').innerHTML='<h2>Chapters</h2><input id="chapterQuery" type="search" placeholder="Search 133 chapters" aria-label="Search chapters"><div class="results" id="chapterResults"></div>';
 const q=$('chapterQuery');
 q.oninput=()=>{
  const query=q.value.trim().normalize().toLowerCase();
  $('chapterResults').innerHTML=chapters.map(([ta,en],i)=>[ta,en,i+1].join(' ').toLowerCase().includes(query)?`<button class="item" onclick="list('Chapter ${i+1}',chapterIds(${i}))"><b>${i+1}</b><span>${esc(en)} · ${esc(ta)}<small>${i<38?'Virtue':i<108?'Wealth':'Love'} · Kurals ${10*i+1}–${10*i+10}</small></span></button>`:'').join('')||'No chapters found.'
 };
 q.oninput()
}
placeMarker();
window.addEventListener('resize',placeMarker);
if(window.ResizeObserver){const observer=new ResizeObserver(placeMarker);tabs.forEach(tab=>observer.observe(tab))}
function findVerse(){
show('Search Thirukkural','<input id="query" type="search" placeholder="Try 391, friendship or அன்பு" aria-label="Search Kurals"><div class="results" id="results"></div>');
let q=$('query'),ids=[];q.oninput=()=>{let str=q.value.trim().normalize().toLowerCase();ids=/^\d+$/.test(str)?(valid(+str)?[+str]:[]):verses.flatMap((v,i)=>[...chapters[Math.floor(i/10)],v.ta,v.roman,v[l],v.en,v.meaning,v.urai].join(' ').toLowerCase().includes(str)?[i+1]:[]);$('results').innerHTML=ids.length?rows(ids.slice(0,40))+(ids.length>40?'<small>First 40 matches. Type more to narrow your search.</small>':''):'No matches. Try a number from 1 to 1,330.'};q.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&ids.length){e.preventDefault();go(ids[0])}};q.oninput();q.focus()}
function journey(){
let all=complete(),chap=chapters.filter((_,i)=>chapterIds(i).every(j=>all.has(j))).length;
show('My journey',`<p>${all.size} of 1,330 Kurals read · ${chap} of 133 chapters complete</p><p>${streak()} consecutive days · ${Object.values(s.days).filter(a=>a.length).length} active days</p>
<div class="row"><strong>Daily goal</strong><label class="select"><select aria-label="Daily goal" onchange="s.goal=+this.value;save();stats();journey()">${[1,3,5,10,20].map(x=>`<option value="${x}" ${s.goal===x?'selected':''}>${x} Kurals</option>`).join('')}</select></label></div>
<p class="muted">${Math.ceil((1330-all.size)/s.goal)} days remaining at this pace. Rereading counts once per day toward your goal.</p><button class="primary full" onclick="go(s.last)">Resume Kural ${s.last}</button>
<button class="line full" onclick="list('Reading history',activity())">Reading history</button><p>Saved in this browser only. Clearing site data erases progress. Export a backup to move between devices.</p>
<div class="row"><button class="line" onclick="backup()">Export backup</button><button class="line" onclick="$('file').click()">Import backup</button></div><input hidden id="file" type="file" accept=".json" onchange="restore(this.files[0])">`)
}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download='kural-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function restore(f){if(!f)return;try{if(f.size>5000000)throw Error();let x=JSON.parse(await f.text());if(!check(x))throw Error();if(confirm('Replace your progress, bookmarks and preferences with this backup?')){s=x;l=s.l;go(s.last);note('Progress restored')}}catch{note('Invalid Kural backup. No changes made.')}}
async function shareText(link){let v=verses[n-1],text=['Thirukkural '+n,v.ta,l==='ta'?'':v[l],current].filter(Boolean).join('\n\n'),url=location.href.split('#')[0]+'#'+n;try{if(link&&navigator.share)return await navigator.share({text,url});await navigator.clipboard.writeText(text+(link?'\n'+url:''));note('Copied to clipboard')}catch(e){if(e.name!=='AbortError')show('Copy text','<p style="white-space:pre-line">'+esc(text+'\n'+url)+'</p>')}}
function about(){show('About Kural',`<p>Thiruvalluvar’s 1,330 Tamil couplets are arranged into three books on virtue, wealth and love. Choose a language in the header to read a translation alongside the original.</p><p>Tamil text, M. Varadarajan’s commentary, English verse and prose, and chapter data come from <a href="https://github.com/tk120404/thirukkural">tk120404</a>. Additional translations come from <a href="https://huggingface.co/datasets/devarajns/valluvan">Valluvan</a>. Transcriptions and machine translations may contain errors.</p><p>Listen uses a matching voice provided by your browser or device. Some system voices require internet access. Reading is available in all 13 languages. For additional explanations, Translate tries the browser first, then sends the English explanation to MyMemory. Limits may apply.</p><a href="credits.txt">Credits</a> · <a href="LICENSE.txt">Apache license</a>`)}
document.addEventListener('keydown',e=>{if(modal.open||e.ctrlKey||e.metaKey||e.altKey||e.target===lang||e.target.tagName==="INPUT")return;if(e.key==='/'){e.preventDefault();findVerse()}if(section)return;if(e.key==='ArrowRight')go(n+1);if(e.key==='ArrowLeft')go(n-1)});
window.onhashchange=()=>go(+location.hash.slice(1));
setInterval(()=>{if(today!==date()){today=date();paint()}},30000);
s.last=n;save();paint();
