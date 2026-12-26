// Günlük. Her yazı bu cihazda ayrı bir kayıttır: "afg.gunluk.<id>" = {id,date,lang,mood,title,text,at}
{
const KEY='afg.gunluk.',$=s=>document.querySelector(s);
const moods=['Harika','Mutlu','Sakin','Yorgun','Üzgün','Kızgın'];
const starts={en:['Today I felt…','The best part of my day was…','I am proud of myself because…','Tomorrow I want to…'],tr:['Bugün en çok…','Beni gülümseten şey…','Kendimle gurur duydum çünkü…','Yarın istiyorum ki…']};
const months=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const today=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const okDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(new Date(s+'T12:00'));
const fold=s=>s.toLocaleLowerCase('tr');

const store={
  all(){const r=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(KEY))try{r.push(JSON.parse(localStorage.getItem(k)))}catch{}}}catch{}
    return r.filter(e=>e&&okDate(e.date)).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id))},
  get(id){try{return JSON.parse(localStorage.getItem(KEY+id))}catch{return null}},
  put(e){try{localStorage.setItem(KEY+e.id,JSON.stringify(e));return true}catch{return false}},
  del(id){try{localStorage.removeItem(KEY+id)}catch{}}
};

let cur=null,timer;
const REST=/^afg\.(kitap|kelime|sarki\.s\d+)$/;
const toast=window.toast=(t,act,fn)=>{clearTimeout(timer);$('#toast span').textContent=t;const b=$('#toast button');b.hidden=!fn;b.textContent=act||'';b.onclick=()=>{$('#toast').hidden=true;fn()};$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,fn?10000:4000)};

const list=()=>{
  const all=store.all(),q=fold($('#find').value.trim()),hit=q?all.filter(e=>fold(e.title+' '+e.text).includes(q)):all;
  $('#find').hidden=!all.length;
  let m='',h='';
  for(const e of hit){
    const d=new Date(e.date+'T12:00'),k=months[d.getMonth()]+' '+d.getFullYear();
    if(k!==m)h+=`<h2>${m=k}</h2>`;
    const line=e.text.trim().split('\n')[0];
    h+=`<button class="entry ${e.lang==='en'?'en':''}" data-id="${esc(e.id)}"><span class="day"><b>${d.getDate()}</b>${d.toLocaleDateString('tr',{weekday:'short'})}</span><span><strong>${esc(e.title||line||'Başlıksız')}</strong>${e.title&&line?`<span>${esc(line)}</span>`:''}<small>${[e.lang==='en'?'İngilizce':'Türkçe',e.mood].filter(Boolean).map(esc).join(', ')}</small></span></button>`;
  }
  $('#dlist').innerHTML=h||`<p class="none">${q?'Bu aramaya uyan yazı yok.':'Günlüğün seni bekliyor. İlk yazın burada görünecek.'}</p>`;
};

const paint=()=>{
  document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===cur.lang));
  document.querySelectorAll('#moods button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===cur.mood));
  const en=cur.lang==='en';
  for(const s of['#dtitle','#dtext'])$(s).lang=cur.lang;
  $('#dtitle').placeholder=en?'Title':'Başlık';$('#dtext').placeholder=en?'Dear diary…':'Sevgili günlük…';
  $('.grow').dataset.v=cur.text;
  $('#starts').hidden=!!cur.text.trim();
  $('#starts').innerHTML=starts[cur.lang].map(s=>`<button lang="${cur.lang}">${s}</button>`).join('');
};
const save=()=>{
  if(!cur.title.trim()&&!cur.text.trim()&&!store.get(cur.id))return paint();
  cur.at=Date.now();
  $('#saved').textContent=store.put(cur)?'Kaydedildi':'Kaydedilemedi! Bu tarayıcı kayda izin vermiyor.';
  $('#ddel').hidden=false;
  paint();
};
const open=id=>{
  const old=store.get(id);
  cur=old||{id,date:today(),lang:'tr',mood:'',title:'',text:''};
  try{if(!old)cur.lang=localStorage.getItem('afg.dil')==='en'?'en':'tr'}catch{}
  $('#dtitle').value=cur.title;$('#dtext').value=cur.text;$('#ddate').value=cur.date;$('#saved').textContent='';$('#ddel').hidden=!old;
  paint();
};

// Ana sayfa yönlendiricisi çağırır
window.showDiary=k=>{
  const id=k.startsWith('gunluk-')?k.slice(7):'';
  $('#dhome').hidden=!!id;$('#dedit').hidden=!id;
  document.querySelector('nav').hidden=!!id;
  if(id)open(id);else{cur=null;list()}
};

$('#moods').innerHTML=moods.map(m=>`<button>${m}</button>`).join('');
$('#dnew').onclick=()=>{$('#find').value='';location.hash='gunluk-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)};
$('#dlist').onclick=e=>{const b=e.target.closest('.entry');if(b)location.hash='gunluk-'+b.dataset.id};
$('#find').oninput=list;
$('#dback').onclick=()=>location.hash='gunluk';
$('#dtitle').oninput=e=>{cur.title=e.target.value;save()};
$('#dtext').oninput=e=>{cur.text=e.target.value;save()};
$('#ddate').onchange=e=>{if(okDate(e.target.value)){cur.date=e.target.value;save()}else e.target.value=cur.date};
$('.seg').onclick=e=>{const l=e.target.dataset.l;if(!l)return;cur.lang=l;try{localStorage.setItem('afg.dil',l)}catch{}save()};
$('#moods').onclick=e=>{if(e.target.tagName!=='BUTTON')return;const m=e.target.textContent;cur.mood=cur.mood===m?'':m;save()};
$('#starts').onclick=e=>{if(e.target.tagName!=='BUTTON')return;const t=$('#dtext');cur.text=t.value=e.target.textContent.replace('…',' ');save();t.focus();t.setSelectionRange(t.value.length,t.value.length)};
$('#ddel').onclick=()=>{const e=cur;store.del(e.id);location.hash='gunluk';toast('Yazı silindi','Geri al',()=>{store.put(e);if(!$('#dhome').hidden)list()})};

// Başka cihaza taşıma: yazılar metin olarak kopyalanır, diğer cihazda yapıştırılır
$('#mcopy').onclick=async()=>{
  const all=store.all(),box=$('#mbox');rest={};
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(REST.test(k))rest[k]=JSON.parse(localStorage.getItem(k))}}catch{}
  if(!all.length&&!Object.keys(rest).length)return toast('Henüz taşınacak bir şey yok');
  box.value=JSON.stringify({gunluk:all,diger:rest});
  try{await navigator.clipboard.writeText(box.value);toast('Hepsi kopyalandı')}catch{box.focus();box.select();toast('Metni seçtim, şimdi kopyala')}
};
$('#mpaste').onclick=()=>{
  let a,rest;try{({gunluk:a,diger:rest}=JSON.parse($('#mbox').value))}catch{}
  if(!Array.isArray(a))return toast('Bu metin uygulamanın kayıtlarına benzemiyor');
  let n=0,bad=0;
  for(const e of a){
    if(!e||!/^[a-z0-9]{1,24}$/.test(e.id)||!okDate(e.date))continue;
    const old=store.get(e.id),at=Number(e.at)||0;if(old&&old.at>=at)continue;
    store.put({id:e.id,date:e.date,lang:e.lang==='en'?'en':'tr',mood:moods.includes(e.mood)?e.mood:'',title:String(e.title??''),text:String(e.text??''),at})?n++:bad++;
  }
  // Kitap, kelime ve şarkı kayıtlarında iki cihazdaki ilerleme birleştirilir
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  for(const[k,v]of Object.entries(obj(rest))){
    if(!REST.test(k)||!v||typeof v!=='object')continue;
    let o={};try{o=JSON.parse(localStorage.getItem(k))||{}}catch{}
    const newer=(Number(v.at)||0)>=(Number(o.at)||0);let m;
    if(k==='afg.kelime'){const w={};for(const[e,r]of[...Object.entries(obj(o.w)),...Object.entries(obj(v.w))])if(r&&typeof r==='object'){const s=Number(r.s)||0;if(!w[e]||s>w[e].s)w[e]={s,h:r.h?1:0}}
      const my={};for(const[e,t]of[...Object.entries(obj(o.my)),...Object.entries(obj(v.my))])my[e]=String(t);m={w,my}}
    else if(k==='afg.kitap'){const b={};for(const x of[obj(o.b),obj(v.b)])for(const[id,r]of Object.entries(x)){const y=b[id]||{read:[]},q=[y.quiz,r?.quiz].filter(Number.isFinite);b[id]={read:[...new Set([...y.read,...(Array.isArray(r?.read)?r.read:[])])].filter(Number.isInteger),last:Math.max(y.last||1,Number(r?.last)||1)};if(q.length)b[id].quiz=Math.max(...q)}m={b,size:Number(o.size||v.size)||19}}
    else{const L=x=>Array.isArray(x.lines)?x.lines.filter(l=>l&&typeof l==='object').map(l=>({en:String(l.en??''),tr:String(l.tr??'')})):[],[x,y]=newer?[L(v),L(o)]:[L(o),L(v)];m={lines:x.length?x.map((l,i)=>l.tr||y[i]?.en!==l.en?l:y[i]):y}}
    m.at=Date.now();try{localStorage.setItem(k,JSON.stringify(m));n++}catch{bad++}
  }
  if(!bad)$('#mbox').value='';
  window.pages?.home();toast(bad?'Bazı kayıtlar eklenemedi':n?'Kayıtlar eklendi':'Hepsi zaten burada');
};
}
