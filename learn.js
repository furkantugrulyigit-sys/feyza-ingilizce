// Kitaplar, şarkılar ve kelime oyunu. Kayıtlar: afg.kitap, afg.kelime, afg.sarki.<id> (hepsi bu cihazda)
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const load=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem('afg.'+k)||'{}')}}catch{return d}};
const keep=(k,v)=>{v.at=Date.now();try{localStorage.setItem('afg.'+k,JSON.stringify(v));return true}catch{toast('Kaydedilemedi. Bu tarayıcı kayda izin vermiyor.');return false}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const go=h=>location.hash=h;
const back=h=>`<a class="back" href="#${h}" aria-label="Geri"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>`;

/* ---------- ses ---------- */
const canSpeak='speechSynthesis'in window;
const say=(list,done)=>{
  if(!canSpeak)return;speechSynthesis.cancel();
  const v=speechSynthesis.getVoices().find(v=>/^en[-_](US|GB)/.test(v.lang));
  list.forEach((t,i)=>{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';if(v)u.voice=v;u.rate=.88;if(i===list.length-1)u.onend=()=>done?.();speechSynthesis.speak(u)});
};
const ear=canSpeak?w=>`<button class="ear" data-say="${esc(w)}" aria-label="${esc(w)} kelimesini dinle"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg></button>`:()=>'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)say([b.dataset.say])});

/* ---------- kelime kayıtları ---------- */
// w[en]={s:doğru yazma sayısı,h:1 zorlandı}; my[en]=türkçe (kitaptan ve şarkıdan seçilenler)
const K=()=>load('kelime',{w:{},my:{}});
const total=Object.keys(WORDS).length,GOAL=2;
const mark=(en,ok,typed)=>{const k=K(),r=k.w[en]||{s:0,h:0};if(ok){if(typed)r.s++;r.h=0}else{r.s=Math.max(0,r.s-1);r.h=1}k.w[en]=r;keep('kelime',k)};
const learned=(k,en)=>(k.w[en]?.s||0)>=GOAL;
const parts=t=>t.replace(/\([^)]*\)/g,'').split(/[,;]/).map(x=>x.trim()).filter(Boolean);
const word=(en,k)=>Object.hasOwn(k.my,en)&&k.my[en]?{en,tr:[...new Set([...parts(k.my[en]),...(Object.hasOwn(WORDS,en)?WORDS[en].tr:[])])]}:WORDS[en];
const sets=k=>[
  {id:'kitap',name:'Seçtiğim kelimeler',words:Object.keys(k.my)},
  {id:'zor',name:'Zorlandıklarım',words:Object.keys(k.w).filter(e=>k.w[e].h&&word(e,k))},
  {id:'karisik',name:'Karışık bin kelime',words:Object.keys(WORDS)},
  ...WORD_SETS.map(([name,w],i)=>({id:'k'+i,name,words:w.split(', ').map(x=>x.split('=')[0])}))];
const moon=p=>{const r=20,q=Math.min(1,Math.max(0,p)),x=Math.abs(1-2*q)*r;return `<svg class="mn" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="var(--soft)"/>${q>0?`<path d="M24 4A20 20 0 0 1 24 44A${x} 20 0 0 ${q<.5?0:1} 24 4z" fill="var(--moon)"/>`:''}</svg>`};

/* ---------- dokunulan kelime ---------- */
let tapped=null;
const wrapWords=t=>esc(t).replace(/&#39;/g,"'").replace(/&#\d+;|[A-Za-z]+(?:['’][A-Za-z]+)*/g,m=>m[0]==='&'?m:`<span class="w">${m}</span>`);
const paintPicked=root=>{const my=K().my;root.querySelectorAll('.w').forEach(s=>{const g=lookup(s.textContent);s.classList.toggle('on',Object.hasOwn(my,g?g.base:s.textContent.toLowerCase()))})};
const pick=span=>{
  const raw=span.textContent,g=lookup(raw),en=g?g.base:raw.toLowerCase(),k=K();
  const had=Object.hasOwn(k.my,en);
  tapped={en,tr:g?.tr,root:span.closest('main')};
  const sheet=$('#sheet');
  sheet.innerHTML=`<div><h2 lang="en">${esc(en)}</h2>${ear(en)}<button id="shx" class="btn">Kapat</button></div>`+
   (g?`<p class="tr">${esc(g.tr)}</p>${g.name?'':`${had?'<p class="row"><span>Bu kelime oyun kartlarında</span><button id="shrm" class="btn">Kartlardan çıkar</button></p>':'<p><button id="shyes" class="btn main">Bilmiyorum, oyun kartına ekle</button></p>'}`}`
   :`<p>Bu kelime sözlükte yok. Anlamını yazarsan kartlarına eklenir.</p><p class="row"><input id="shin" aria-label="Türkçe anlamı" placeholder="Türkçesi" value="${esc(k.my[en]||'')}"><button id="shadd" class="btn main">Ekle</button></p>`);
  sheet.hidden=false;paintPicked(tapped.root);
};
const closeSheet=()=>{$('#sheet').hidden=true};
$('#sheet').onclick=e=>{
  const id=e.target.id;if(id==='shx')return closeSheet();
  const k=K();
  if(id==='shrm'){delete k.my[tapped.en];keep('kelime',k)}
  else if(id==='shyes'){k.my[tapped.en]=tapped.tr;if(keep('kelime',k))toast('Oyun kartlarına eklendi')}
  else if(id==='shadd'){const v=$('#shin').value.trim();if(!v)return $('#shin').focus();k.my[tapped.en]=v;keep('kelime',k);toast('Kartlarına eklendi')}
  else return;
  closeSheet();paintPicked(tapped.root);
};
document.addEventListener('click',e=>{const s=e.target.closest('.w');if(s)pick(s)});

/* ---------- kitaplar ---------- */
const art={
duckling:'<path d="M20 74q8 18 40 18t42-26q-14 4-24-2-6-16 6-26 10-8 6-18-6-12-20-8-14 6-10 22 2 14-6 24-20 0-34 16z" fill="#fff6ec"/><path d="M70 18l-16 6 14 6z" fill="#ff7a2f"/><circle cx="76" cy="20" r="2.500" fill="#4a0d2b"/><path d="M6 94h108" stroke="#ff4f8f" stroke-width="6" stroke-linecap="round"/>',
mice:'<circle cx="38" cy="42" r="15" fill="#d6668f"/><circle cx="82" cy="42" r="15" fill="#d6668f"/><path d="M26 66q4-28 34-28t34 28q-12 24-34 24T26 66z" fill="#fff6ec"/><circle cx="48" cy="62" r="3.500" fill="#4a0d2b"/><circle cx="72" cy="62" r="3.500" fill="#4a0d2b"/><circle cx="60" cy="76" r="5" fill="#ff4f8f"/><path d="M20 72h18M20 82l18-4M100 72H82M100 82l-18-4" stroke="#4a0d2b" stroke-width="2"/>',
beanstalk:'<path d="M60 102Q38 82 60 62T60 8" fill="none" stroke="#2f8a4c" stroke-width="8" stroke-linecap="round"/><path d="M54 84q-26 0-28-20 24-2 28 20zM64 56q26 2 30-18-26-4-30 18zM56 38Q32 40 28 20q26-2 28 18z" fill="#49b267"/><path d="M58 22q4-16 20-14 14-8 24 6 12 0 10 10H62z" fill="#fff6ec"/>',
pinocchio:'<circle cx="50" cy="60" r="30" fill="#ffe0c0"/><path d="M22 44Q50 34 78 44L58 8z" fill="#ff4f8f"/><path d="M58 8l14-4-6 12z" fill="#ffc861"/><rect x="66" y="58" width="50" height="8" rx="4" fill="#e58a4a"/><circle cx="60" cy="52" r="4" fill="#4a0d2b"/><path d="M50 76q8 6 16 0" stroke="#4a0d2b" stroke-width="3" fill="none" stroke-linecap="round"/>',
oz:'<path d="M4 102V66q56-18 112 0v36z" fill="#49b267"/><path d="M40 102Q50 70 56 58h8q6 12 16 44z" fill="#ffd34d"/><path d="M34 58V34l8-10 8 10v24zM52 58V22l8-14 8 14v36zM70 58V34l8-10 8 10v24z" fill="#2fa36b"/><path d="M52 22l8-14 8 14zM34 34l8-10 8 10zM70 34l8-10 8 10z" fill="#1d7a4e"/>',
aladdin:'<path d="M18 62q34-12 54 0 16 0 34-18-4 40-40 40H46Q24 84 18 62z" fill="#ffc861"/><path d="M36 96q22-10 46 0z" fill="#d98a1e"/><path d="M22 64Q4 60 8 74t22 6" fill="none" stroke="#d98a1e" stroke-width="5"/><path d="M106 42q-14-12 0-20T94 4" fill="none" stroke="#fff6ec" stroke-width="6" stroke-linecap="round"/>',
alice:'<path d="M42 40Q30 4 42 4t14 34zM64 38Q66 4 78 4t0 36z" fill="#fff6ec"/><path d="M45 34q-6-20-2-24t6 24zM70 34q2-22 6-24t-1 24z" fill="#ff94b8"/><circle cx="60" cy="58" r="26" fill="#fff6ec"/><circle cx="51" cy="54" r="3.500" fill="#4a0d2b"/><circle cx="69" cy="54" r="3.500" fill="#4a0d2b"/><path d="M56 64h8l-4 5z" fill="#ff4f8f"/><circle cx="92" cy="86" r="15" fill="#ffc861"/><path d="M92 77v9l6 4" stroke="#4a0d2b" stroke-width="3" fill="none"/>',
garden:'<path d="M26 102V46a34 34 0 0 1 68 0v56z" fill="#a4433c"/><path d="M36 102V48a24 24 0 0 1 48 0v54z" fill="#6b2430"/><circle cx="75" cy="72" r="4" fill="#ffc861"/><path d="M14 102V58q0-40 36-50" fill="none" stroke="#3f9a57" stroke-width="7" stroke-linecap="round"/><g fill="#ff4f8f"><circle cx="16" cy="60" r="9"/><circle cx="24" cy="32" r="9"/><circle cx="48" cy="10" r="9"/></g><g fill="#ffd0dd"><circle cx="16" cy="60" r="3"/><circle cx="24" cy="32" r="3"/><circle cx="48" cy="10" r="3"/></g>',
prince:'<rect x="38" y="84" width="44" height="18" fill="#7d1240"/><path d="M42 84q0-40 18-40t18 40z" fill="#ffc861"/><circle cx="60" cy="34" r="12" fill="#ffd98a"/><path d="M48 26l2-14 6 8 4-10 4 10 6-8 2 14z" fill="#d98a1e"/><path d="M78 46q10-14 24-12-6 2-6 8 8 0 12 6-16 6-30-2z" fill="#4a0d2b"/>',
magi:'<circle cx="44" cy="58" r="30" fill="#ffc861"/><circle cx="44" cy="58" r="23" fill="#fff6ec"/><path d="M44 42v16l10 8" stroke="#4a0d2b" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="39" y="18" width="10" height="12" rx="3" fill="#d98a1e"/><path d="M78 40h34v12H78z" fill="#7d1240"/><path d="M80 52v30M87 52v34M95 52v36M103 52v34M110 52v30" stroke="#7d1240" stroke-width="4" stroke-linecap="round"/>',
carol:'<rect x="48" y="44" width="24" height="46" rx="3" fill="#fff6ec"/><path d="M60 8q16 18 0 32-16-14 0-32z" fill="#ff7a2f"/><path d="M60 22q7 9 0 16-7-7 0-16z" fill="#ffd34d"/><ellipse cx="60" cy="92" rx="36" ry="9" fill="#d98a1e"/><path d="M94 90q16 0 14-14" stroke="#d98a1e" stroke-width="6" fill="none"/>',
sherlock:'<path d="M22 58q4-38 36-38t36 38z" fill="#a8552c"/><path d="M8 62q12-10 50-10t50 10q-14 8-50 8T8 62z" fill="#7a3518"/><path d="M58 20v36M40 26q-6 14-6 28M76 26q6 14 6 28" stroke="#7a3518" stroke-width="3" fill="none"/><path d="M46 92l8-12h16l8 12-16 14z" fill="#3aa0e8"/><path d="M46 92h32M54 80l8 26 8-26" stroke="#d6efff" stroke-width="2" fill="none"/>'};
const B=()=>load('kitap',{b:{},size:19});
const books=()=>{
  const st=B(),card=b=>{const s=st.b[b.id]||{},n=s.read?.length||0;return `<a class="book" href="#kitaplar-${b.id}-${s.quiz!=null?1:Math.min(s.last||1,b.chapters.length)}"><span class="cover" style="background:${b.color}"><svg viewBox="0 0 120 110" aria-hidden="true">${art[b.id]}</svg><b lang="en">${esc(b.title)}</b></span><small>${esc(b.author)}</small><span class="prog"><i style="width:${n/b.chapters.length*100}%"></i></span><small>${s.quiz!=null?`Bitti, test ${s.quiz}/${b.quiz.length}`:n?`${n}/${b.chapters.length} bölüm okundu`:`${b.chapters.length} bölüm`}</small></a>`};
  $('#books').innerHTML=`<div class="sky dhead"><div class="wrap"><div>${back('ana-sayfa')}<h1>Kitaplar</h1><p>Bilmediğin kelimeye dokun: Türkçesi çıkar. İstersen oyun kartlarına ekle.</p></div></div></div><div class="wrap">${['Basit','Orta'].map(l=>`<h2 class="sec">${l==='Basit'?'Basit düzey':'Orta düzey'}</h2><div class="shelf">${BOOKS.filter(b=>b.level===l).map(card).join('')}</div>`).join('')}<p class="fine">Klasik eserlerin bu uygulama için kısaltılmış, kolay İngilizceyle yeniden yazılmış anlatımlarıdır.</p></div>`;
};
let reading=false;
const readPage=(b,n)=>{
  const st=B(),s=st.b[b.id]||={read:[]};s.last=n;keep('kitap',st);
  const[t,x]=b.chapters[n-1],last=n===b.chapters.length;
  $('#books').innerHTML=`<div class="wrap read"><div class="bar">${back('kitaplar')}<span class="grow1"></span>${canSpeak?'<button class="btn" id="rsay">Dinle</button>':''}<button class="btn" id="rsm" aria-label="Yazıyı küçült">A−</button><button class="btn" id="rbg" aria-label="Yazıyı büyült">A+</button></div>
  <p class="fine" lang="en">${esc(b.title)}</p><h1 lang="en">${wrapWords(t)}</h1><article lang="en" style="font-size:${st.size}px">${x.split('\n').map(p=>`<p>${wrapWords(p)}</p>`).join('')}</article>
  <div class="row two">${n>1?`<a class="btn" href="#kitaplar-${b.id}-${n-1}">Önceki bölüm</a>`:''}<button class="btn main" id="rnext">${last?'Bitirdim, teste geç':'Sonraki bölüm'}</button></div><div class="dots">${b.chapters.map((_,i)=>`<a href="#kitaplar-${b.id}-${i+1}" aria-label="${i+1}. bölüm" ${i+1===n?'aria-current="step"':''} class="${s.read.includes(i+1)?'ok':''}">${i+1}</a>`).join('')}</div></div>`;
  paintPicked($('#books'));
  $('#rnext').onclick=()=>{const st=B(),s=st.b[b.id];if(!s.read.includes(n))s.read.push(n);keep('kitap',st);go(`kitaplar-${b.id}-${last?'test':n+1}`)};
  const size=d=>{const st=B();st.size=Math.min(28,Math.max(16,st.size+d));keep('kitap',st);$('#books article').style.fontSize=st.size+'px'};
  $('#rsm').onclick=()=>size(-2);$('#rbg').onclick=()=>size(2);
  reading=false;
  if(canSpeak)$('#rsay').onclick=e=>{const b=e.target,end=()=>{reading=false;b.textContent='Dinle'};if(reading){speechSynthesis.cancel();return end()}reading=true;b.textContent='Durdur';say((t+'. '+x).match(/[^.!?\n]+[.!?]*["”]?/g),end)};
};
const quiz=b=>{
  $('#books').innerHTML=`<div class="wrap read"><div class="bar">${back('kitaplar')}</div><h1>Ne kadar anladın?</h1><p class="fine" lang="en">${esc(b.title)}</p>${b.quiz.map(([q,...a],i)=>`<fieldset data-i="${i}"><legend lang="en">${wrapWords(q)}</legend>${shuffle(a).map(o=>`<button class="opt" lang="en">${esc(o)}</button>`).join('')}</fieldset>`).join('')}<div id="qres" role="status"></div></div>`;
  let right=0,done=0;
  $$('#books fieldset').forEach(f=>f.onclick=e=>{const o=e.target.closest('.opt');if(!o||f.dataset.done)return;f.dataset.done=1;const ans=b.quiz[f.dataset.i][1],ok=o.textContent===ans;done++;if(ok)right++;
    f.querySelectorAll('.opt').forEach(x=>{if(x.textContent===ans){x.classList.add('good');x.append(' ✓')}else if(x===o){x.classList.add('bad');x.append(' ✗')}});
    if(done===b.quiz.length){const st=B(),s=st.b[b.id]||={read:[]};s.quiz=Math.max(s.quiz??0,right);keep('kitap',st);$('#qres').innerHTML=`<h2>${right} / ${b.quiz.length} doğru</h2><p>${right===b.quiz.length?'Kitabı çok iyi anlamışsın.':'Yanlış yaptığın yere dönüp bir daha bakabilirsin.'}</p><p class="row"><a class="btn" href="#kitaplar-${b.id}-1">Baştan oku</a><a class="btn main" href="#kitaplar">Başka kitap seç</a></p>`;$('#qres').scrollIntoView({block:'center'})}});
};
const showBooks=a=>{const b=BOOKS.find(b=>b.id===a[0]);if(!b)return books();if(a[1]==='test')return quiz(b);readPage(b,Math.min(b.chapters.length,Math.max(1,+a[1]||1)))};

/* ---------- şarkılar ---------- */
const S=id=>load('sarki.'+id,{lines:[]});
const isTag=l=>/^[\[(].*[\])]$/.test(l)&&/^[\[(]\s*(verse|chorus|bridge|intro|outro|pre|post|hook|refrain|instrumental|nakarat)/i.test(l)||/^\[.*\]$/.test(l);
const songs=()=>{
  $('#songs').innerHTML=`<div class="sky dhead"><div class="wrap"><div>${back('ana-sayfa')}<h1>Şarkılar</h1><p>Dinle, sözleri yapıştır, her satırın altına çevirini yaz.</p></div></div></div><div class="wrap">${['Kolay','Orta'].map(l=>`<h2 class="sec">${l==='Kolay'?'Kolay anlaşılanlar':'Bir tık zor olanlar'}</h2><div class="songs">${SONGS.filter(s=>s.level===l).map(s=>{const d=S(s.id).lines.filter(x=>!isTag(x.en)),n=d.filter(x=>x.tr.trim()).length;return `<a href="#sarkilar-${s.id}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#4a0d2b"/><circle cx="24" cy="24" r="16" fill="none" stroke="#8d2b58" stroke-width="2"/><circle cx="24" cy="24" r="9" fill="${l==='Kolay'?'#ff9a56':'#ff72a3'}"/><circle cx="24" cy="24" r="2.500" fill="#fff6ec"/></svg><span><strong lang="en">${esc(s.title)}</strong><small>${esc(s.artist)}</small></span>${d.length?`<em>${n}/${d.length} satır</em>`:''}</a>`}).join('')}</div>`).join('')}</div>`;
};
const songPage=(s,edit)=>{
  const st=S(s.id),q=encodeURIComponent(s.title+' '+s.artist),has=st.lines.length&&!edit;
  $('#songs').innerHTML=`<div class="wrap read"><div class="bar">${back('sarkilar')}<span class="grow1"></span><span id="ssaved" role="status"></span></div><h1 lang="en">${esc(s.title)}</h1><p class="fine">${esc(s.artist)}</p><p>${esc(s.about)}</p>
  <p class="row"><a class="btn main" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${q}">YouTube'da dinle</a><a class="btn" target="_blank" rel="noopener" href="https://open.spotify.com/search/${q}">Spotify'da dinle</a>${has?'<button class="btn" id="sedit">Sözleri değiştir</button>':`<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?q=${q}%20lyrics">Sözleri bul</a>`}</p>
  ${has?`<p class="fine" id="scount"></p><div id="lines">${st.lines.map((l,i)=>isTag(l.en)?`<h2 class="sec" lang="en">${esc(l.en.slice(1,-1))}</h2>`:`<div class="line"><p lang="en">${wrapWords(l.en)}</p><input id="l${i}" data-i="${i}" lang="tr" autocomplete="off" aria-label="${i+1}. satırın çevirisi" placeholder="Çevirini yaz" value="${esc(l.tr)}"></div>`).join('')}</div>`
  :`<label for="lyr"><b>Sözleri yapıştır</b></label><p class="fine">"Sözleri bul"a dokun, sözleri kopyala ve buraya yapıştır. Bir kez yapman yeterli, sözler yalnızca bu cihazda kalır.</p><textarea id="lyr" lang="en" spellcheck="false">${esc(st.lines.map(l=>l.en).join('\n'))}</textarea><p class="row"><button class="btn main" id="ssave">Satırlara böl</button>${st.lines.length?'<button class="btn" id="scancel">Vazgeç</button>':''}</p>`}</div>`;
  if(has){
    paintPicked($('#songs'));
    const count=()=>{const d=st.lines.filter(x=>!isTag(x.en)),n=d.filter(x=>x.tr.trim()).length;$('#scount').textContent=n===d.length?'Bütün şarkıyı çevirdin!':`${n} / ${d.length} satır çevrildi. Kelimeye dokunursan Türkçesi çıkar.`};count();
    $('#sedit').onclick=()=>songPage(s,true);
    $('#lines').oninput=e=>{st.lines[e.target.dataset.i].tr=e.target.value;$('#ssaved').textContent=keep('sarki.'+s.id,st)?'Kaydedildi':'Kaydedilemedi';count()};
    // Nakarat gibi aynen tekrarlanan boş satırları da doldur
    $('#lines').onchange=e=>{const l=st.lines[e.target.dataset.i],v=l.tr.trim();if(!v)return;let n=0;st.lines.forEach((x,i)=>{if(!x.tr.trim()&&x.en.toLowerCase()===l.en.toLowerCase()){x.tr=v;$('#l'+i).value=v;n++}});if(n){keep('sarki.'+s.id,st);count();toast(`Aynı olan ${n} satır da dolduruldu`)}};
    $('#lines').onkeydown=e=>{if(e.key==='Enter'){const a=$$('#lines input');a[a.indexOf(e.target)+1]?.focus()}};
  }else{
    $('#ssave').onclick=()=>{const old=[...st.lines],ls=$('#lyr').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!ls.length)return $('#lyr').focus();
      const lines=ls.slice(0,300).map(en=>{let i=old.findIndex(o=>o.en===en);return{en,tr:i<0?'':old.splice(i,1)[0].tr}});
      if(keep('sarki.'+s.id,{lines})){songPage(s);scrollTo(0,0)}};
    if($('#scancel'))$('#scancel').onclick=()=>songPage(s);
  }
};
const showSongs=a=>{const s=SONGS.find(s=>s.id===a[0]);s?songPage(s):songs()};

/* ---------- kelime oyunu ---------- */
const modes={kart:'Kartlar',entr:'İngilizcesi gelsin, Türkçesini yaz',tren:'Türkçesi gelsin, İngilizcesini yaz',bulmaca:'Bulmaca'};
const words=()=>{
  const k=K(),all=sets(k),n=Object.keys(WORDS).filter(e=>learned(k,e)).length;
  const row=s=>{const c=s.words.filter(e=>learned(k,e)).length;return `<a href="#kelimeler-${s.id}">${moon(s.words.length?c/s.words.length:0)}<span><strong>${s.name}</strong><small>${s.words.length?`${c} / ${s.words.length} öğrenildi`:s.id==='zor'?'Yanlış yazdıkların burada toplanır':'Kitapta ya da şarkıda kartlarına eklediklerin'}</small></span></a>`};
  $('#words').innerHTML=`<div class="sky dhead"><div class="wrap"><div>${back('ana-sayfa')}<h1>Kelime oyunu</h1><p>Bir kelimeyi ${GOAL} kez doğru yazınca öğrenmiş sayılırsın ve ayın biraz daha dolar.</p></div><div class="big">${moon(n/total)}<b>${n} / ${total}</b></div></div></div><div class="wrap"><div class="sets first">${all.slice(0,3).map(row).join('')}</div><h2 class="sec">Konular</h2><div class="sets">${all.slice(3).map(row).join('')}</div></div>`;
};
const setPage=s=>{
  const k=K();
  $('#words').innerHTML=`<div class="wrap read"><div class="bar">${back('kelimeler')}</div><h1>${s.name}</h1>${s.words.length?`<div class="modes">${Object.entries(modes).map(([m,t])=>`<a href="#kelimeler-${s.id}-${m}">${t}</a>`).join('')}</div>${s.id==='karisik'?'':`<h2 class="sec">${s.words.length} kelime</h2><ul class="wl">${s.words.map(e=>word(e,k)).map(w=>`<li>${ear(w.en)}<span><b lang="en">${esc(w.en)}</b> ${esc(w.tr.join(', '))}</span>${s.id==='kitap'?`<button class="btn" data-rm="${esc(w.en)}" aria-label="${esc(w.en)} kelimesini çıkar">Çıkar</button>`:learned(k,w.en)?'<em>Öğrenildi</em>':''}</li>`).join('')}</ul>`}`:`<p>${s.id==='zor'?'Burası şimdilik boş. Oyunda yanlış yazdığın kelimeler burada toplanır.':'Burası şimdilik boş. Kitap okurken bilmediğin bir kelimeye dokun ve oyun kartına ekle.'}</p><p><a class="btn main" href="#${s.id==='zor'?'kelimeler-karisik':'kitaplar'}">${s.id==='zor'?'Oyuna başla':'Kitaplara git'}</a></p>`}</div>`;
  $$('[data-rm]').forEach(b=>b.onclick=()=>{const k=K();delete k.my[b.dataset.rm];keep('kelime',k);setPage(sets(k)[0])});
};
const pickWords=(s,n,ok=()=>true)=>{const k=K(),r=e=>learned(k,e)?2:k.w[e]?.h?0:1;return shuffle(s.words.filter(ok)).sort((a,b)=>r(a)-r(b)).slice(0,n).map(e=>word(e,k))};
const fold=t=>t.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/^ *to /,'').replace(/ +/g,' ').trim();
const near=(a,b)=>{if(Math.abs(a.length-b.length)>1||b.length<5)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x===y.slice(1)||x.slice(1)===y||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2))};
const top=(s,i,n)=>`<div class="bar">${back('kelimeler-'+s.id)}<span class="prog wide"><i style="width:${i/n*100}%"></i></span><span>${Math.min(i+1,n)} / ${n}</span></div>`;
const result=(s,m,good,n,bad)=>{
  $('#words').innerHTML=`<div class="wrap play">${moon(good/n).replace('mn','mn xl')}<h1>${good} / ${n}</h1><p>${good===n?'Hepsini bildin!':good>=n*.6?'Gayet iyi gidiyorsun.':'Zor bir turdu. Bir tur daha yapınca akılda kalır.'}</p>${bad.length?`<h2 class="sec">Tekrar edilecekler</h2><ul class="wl">${bad.map(w=>`<li>${ear(w.en)}<span><b lang="en">${esc(w.en)}</b> ${esc(w.tr.join(', '))}</span></li>`).join('')}</ul>`:''}<p class="row"><button class="btn main" id="again">Yeni tur</button><a class="btn" href="#kelimeler-${s.id}">Oyun seç</a></p></div>`;
  $('#again').onclick=()=>play(s,m);scrollTo(0,0);
};
const cards=s=>{
  const q=pickWords(s,12),bad=[];let i=0;
  const draw=()=>{if(i>=q.length)return result(s,'kart',q.length-bad.length,q.length,bad);const w=q[i];
    $('#words').innerHTML=`<div class="wrap play">${top(s,i,q.length)}<button class="flip" id="flip"><b lang="en">${esc(w.en)}</b><span>Türkçesini görmek için dokun</span></button><p class="row">${ear(w.en)}</p><div class="row two" id="kn" hidden><button class="btn" id="kno">Bilmiyordum</button><button class="btn main" id="kyes">Biliyordum</button></div></div>`;
    $('#flip').onclick=e=>{const f=e.currentTarget,on=f.classList.toggle('back');f.innerHTML=on?`<b>${esc(w.tr.join(', '))}</b><span lang="en">${esc(w.en)}</span>`:`<b lang="en">${esc(w.en)}</b><span>Türkçesini görmek için dokun</span>`;$('#kn').hidden=false};
    $('#kyes').onclick=()=>{mark(w.en,true,false);i++;draw()};$('#kno').onclick=()=>{mark(w.en,false);bad.push(w);i++;draw()}};
  draw();
};
const typing=(s,m)=>{
  const q=pickWords(s,10),bad=[],toTr=m==='entr';let i=0,good=0;
  const draw=()=>{if(i>=q.length)return result(s,m,good,q.length,bad);
    const w=q[i],key=toTr?w.tr[0].replace(/^-/,''):w.en;let hints=0,warned=false,over=false;
    $('#words').innerHTML=`<div class="wrap play">${top(s,i,q.length)}<div class="ask"><b lang="${toTr?'en':'tr'}">${esc(toTr?w.en:w.tr.join(', '))}</b>${toTr?ear(w.en):''}</div><form id="f"><input id="ans" lang="${toTr?'tr':'en'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${toTr?'Türkçesi':'İngilizcesi'}" placeholder="${toTr?'Türkçesini yaz':'İngilizcesini yaz'}"><p id="fb" role="status"></p><div class="row two"><button type="button" class="btn" id="hint">Harf ver</button><button class="btn main" id="ok">Kontrol et</button></div><p><button type="button" class="link" id="skip">Bilmiyorum, cevabı göster</button></p></form></div>`;
    const a=$('#ans'),fb=$('#fb');a.focus({preventScroll:true});
    const end=(ok,msg)=>{over=true;a.readOnly=true;mark(w.en,ok&&hints<3,true);if(ok&&hints<3)good++;else bad.push(w);$('.ask').classList.add(ok?'good':'bad');fb.innerHTML=msg;$('#ok').textContent='Sıradaki';$('#hint').hidden=true;$('#skip').hidden=true;if(!toTr)fb.insertAdjacentHTML('beforeend',ear(w.en))};
    const full=`<b>${esc(toTr?w.tr.join(', '):w.en)}</b>`;
    $('#hint').onclick=()=>{hints=Math.min(hints+1,key.length);fb.textContent='İpucu: '+key.slice(0,hints)+(hints<key.length?'…':'');a.focus()};
    $('#skip').onclick=()=>end(false,'Cevap: '+full);
    $('#f').onsubmit=e=>{e.preventDefault();if(over){i++;return draw()}
      const v=fold(a.value);if(!v)return a.focus();
      const want=toTr?w.tr.map(fold):[fold(w.en)];
      if(want.includes(v))return end(true,'Doğru! '+(toTr&&w.tr.length>1?'Anlamları: '+full:''));
      if(!toTr){const o=Object.keys(WORDS).find(x=>fold(x)===v);if(o&&WORDS[o].tr.some(t=>w.tr.includes(t)))return end(true,`Bu da doğru! Aradığım kelime: ${full}`)}
      if(!warned&&want.some(x=>near(v,x))){warned=true;fb.textContent='Çok yakın! Bir harfe daha bak.';return a.focus()}
      end(false,'Cevap: '+full)};
  };draw();
};
// Bulmaca: kelimeleri ortak harflerinden kesiştirerek yerleştirir
const buildGrid=ws=>{
  const N=10;let best=[];
  for(let t=0;t<60&&best.length<7;t++){
    const g={},put=[];const at=(x,y)=>g[x+','+y];
    const fits=(w,x,y,d)=>{const L=w.length;if(x<0||y<0||(d?y+L:x+L)>N||(d?x:y)>=N)return -1;let c=0;
      if(d?at(x,y-1)||at(x,y+L):at(x-1,y)||at(x+L,y))return -1;
      for(let i=0;i<L;i++){const X=d?x:x+i,Y=d?y+i:y,o=at(X,Y);if(o){if(o!==w[i])return -1;c++}else if(d?at(X-1,Y)||at(X+1,Y):at(X,Y-1)||at(X,Y+1))return -1}
      return c===L?-1:c};
    const place=(w,x,y,d)=>{[...w.en].forEach((ch,i)=>g[(d?x:x+i)+','+(d?y+i:y)]=ch);put.push({w,x,y,d})};
    const o=shuffle(ws);const f=o.findIndex(w=>w.en.length>4);const first=o.splice(Math.max(0,f),1)[0];place(first,Math.floor((N-first.en.length)/2),4,0);
    for(const w of [...o,...o]){if(put.length>=8||put.some(p=>p.w===w))continue;let b=null;for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const d of[0,1]){const c=fits(w.en,x,y,d);if(c>0&&(!b||c>b.c||c===b.c&&Math.random()<.3))b={c,x,y,d}}if(b)place(w,b.x,b.y,b.d)}
    if(put.length>best.length)best=put;
  }
  const mx=Math.min(...best.map(p=>p.x)),my=Math.min(...best.map(p=>p.y));best.forEach(p=>{p.x-=mx;p.y-=my});
  best.sort((a,b)=>a.y-b.y||a.x-b.x);let n=0;const at={};best.forEach(p=>{const c=p.x+','+p.y;p.n=at[c]||=++n});
  return best;
};
const cross=s=>{
  const ok=e=>/^[a-z]{3,9}$/.test(e);let pool=pickWords(s,16,ok);
  if(pool.length<6){const extra=shuffle(Object.keys(WORDS).filter(e=>ok(e)&&!pool.some(p=>p.en===e))).slice(0,16-pool.length);pool=[...pool,...extra.map(e=>WORDS[e])]}
  const ps=buildGrid(pool),W=Math.max(...ps.map(p=>p.d?p.x+1:p.x+p.w.en.length)),H=Math.max(...ps.map(p=>p.d?p.y+p.w.en.length:p.y+1));
  const cell={};ps.forEach((p,i)=>[...p.w.en].forEach((ch,j)=>{const c=(p.d?p.x:p.x+j)+','+(p.d?p.y+j:p.y);(cell[c]||={ch,ps:[]}).ps.push(i);if(!j)cell[c].n=p.n}));
  let cur=0;const bad=new Set();
  $('#words').innerHTML=`<div class="wrap play"><div class="bar">${back('kelimeler-'+s.id)}<span class="grow1"></span><span id="cc"></span></div><div class="cw" style="--w:${W}">${Array.from({length:W*H},(_,i)=>{const c=(i%W)+','+(i/W|0),o=cell[c];return o?`<button data-c="${c}" aria-label="Kare">${o.n?`<i>${o.n}</i>`:''}<b></b></button>`:'<span></span>'}).join('')}</div><form id="f"><p id="clue"></p><input id="ans" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="İngilizcesi" placeholder="İngilizcesini yaz"><p id="fb" role="status"></p><div class="row two"><button type="button" class="btn" id="hint">Harf ver</button><button class="btn main">Yerleştir</button></div></form><div class="clues">${[0,1].map(d=>`<div><h2 class="sec">${d?'Yukarıdan aşağı':'Soldan sağa'}</h2>${ps.map((p,i)=>p.d===d?`<button data-p="${i}">${p.n}. ${esc(p.w.tr.join(', '))} (${p.w.en.length} harf)</button>`:'').join('')}</div>`).join('')}</div></div>`;
  const box=c=>$(`.cw [data-c="${c}"]`),cs=p=>[...p.w.en].map((_,j)=>(p.d?p.x:p.x+j)+','+(p.d?p.y+j:p.y));
  const sel=(i,focus)=>{cur=i;const p=ps[i];$$('.cw .sel').forEach(b=>b.classList.remove('sel'));cs(p).forEach(c=>box(c).classList.add('sel'));$$('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p==i));$('#clue').innerHTML=`<b>${p.n}. ${esc(p.w.tr.join(', '))}</b> ${p.w.en.length} harf`;$('#ans').value='';$('#ans').maxLength=p.w.en.length+2;$('#fb').textContent='';if(focus)$('#ans').focus({preventScroll:true})};
  const check=()=>{ps.forEach((p,i)=>{if(!p.done&&cs(p).every(c=>box(c).querySelector('b').textContent)){p.done=true;mark(p.w.en,!bad.has(i),true);cs(p).forEach(c=>box(c).classList.add('ok'));$(`[data-p="${i}"]`).classList.add('done')}});
    const n=ps.filter(p=>p.done).length;$('#cc').textContent=`${n} / ${ps.length}`;
    if(n===ps.length)return setTimeout(()=>{if($('.cw'))result(s,'bulmaca',ps.length-bad.size,ps.length,[...bad].map(i=>ps[i].w))},900);
    if(ps[cur].done)sel(ps.findIndex(p=>!p.done),true)};
  const fill=c=>{box(c).querySelector('b').textContent=cell[c].ch};
  $('.cw').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const o=cell[b.dataset.c].ps.filter(i=>!ps[i].done);if(o.length)sel(o.includes(cur)&&o.length>1?o.find(i=>i!==cur):o[0],true)};
  $('.clues').onclick=e=>{const b=e.target.closest('[data-p]');if(b&&!ps[b.dataset.p].done){sel(+b.dataset.p,true);$('.cw').scrollIntoView({block:'start'})}};
  $('#hint').onclick=()=>{const c=cs(ps[cur]).find(c=>!box(c).querySelector('b').textContent);if(!c)return;fill(c);bad.add(cur);const i=cur;check();if(i===cur)$('#ans').focus({preventScroll:true})};
  $('#f').onsubmit=e=>{e.preventDefault();const p=ps[cur],v=fold($('#ans').value).replace(/ /g,'');if(!v)return;if(v===p.w.en){cs(p).forEach(fill);check()}else{bad.add(cur);$('#fb').textContent=v.length===p.w.en.length?'Bu değil, bir daha dene.':`Bu kelime ${p.w.en.length} harfli.`;$('#ans').select()}};
  sel(0);check();
};
const play=(s,m)=>{scrollTo(0,0);m==='kart'?cards(s):m==='bulmaca'?cross(s):typing(s,m)};
const showWords=a=>{const s=sets(K()).find(s=>s.id===a[0]);if(!s)return words();s.words.length&&Object.hasOwn(modes,a[1])?play(s,a[1]):setPage(s)};

/* ---------- ana sayfa özeti ve yönlendirme ---------- */
const homeInfo=()=>{
  const st=B(),k=K(),n=BOOKS.filter(b=>st.b[b.id]?.quiz!=null).length,l=Object.keys(WORDS).filter(e=>learned(k,e)).length,t=SONGS.reduce((c,s)=>c+S(s.id).lines.filter(x=>x.tr.trim()).length,0);
  const set=(h,x)=>$(`.cards a[href="#${h}"] p`).textContent=x;
  set('kitaplar',n?`${n} / ${BOOKS.length} kitap bitti`:'Dokun, Türkçesini gör');set('sarkilar',t?`${t} satır çevirdin`:'Dinle, satır satır çevir');set('kelimeler',l?`${l} / ${total} kelime öğrendin`:'Bin kelimeyi oynayarak öğren');
};
window.leavePage=()=>{closeSheet();if(canSpeak)speechSynthesis.cancel()};
window.pages={
  home:homeInfo,
  kitaplar:a=>{showBooks(a);return false},
  sarkilar:a=>{showSongs(a);return !!a[0]},
  kelimeler:a=>{showWords(a);return !!a[1]}
};
}
