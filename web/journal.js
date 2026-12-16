// Each phrase wraps the same random data key with its own salt and nonce.
// Only authenticated ciphertext for the entire journal is stored on disk.
const enc=new TextEncoder(),dec=new TextDecoder(),subtle=crypto.subtle,random=n=>crypto.getRandomValues(new Uint8Array(n));
function b64(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const keyFor=raw=>subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
async function derive(phrase,salt){
 const p=await subtle.importKey('raw',enc.encode(phrase.normalize('NFC')),'PBKDF2',false,['deriveKey']);
 return subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},p,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function encrypt(key,data,tag){
 const iv=random(12),ab=await subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('SJ1/'+tag)},key,data);
 return {iv:b64(iv),data:b64(new Uint8Array(ab))}
}
async function decrypt(key,obj,tag){
 return new Uint8Array(await subtle.decrypt({name:'AES-GCM',iv:bytes(obj.iv),additionalData:enc.encode('SJ1/'+tag)},key,bytes(obj.data)))
}
async function wrap(raw,pass,type){
 const salt=random(16);return {salt:b64(salt),...await encrypt(await derive(pass,salt),raw,type)}
}
async function unwrap(v,pass,type){return decrypt(await derive(pass,bytes(v[type].salt)),v[type],type)}
async function pack(raw,list){return encrypt(await keyFor(raw),enc.encode(JSON.stringify(list)),'journal')}
async function openData(v,raw){return JSON.parse(dec.decode(await decrypt(await keyFor(raw),v.content,'journal')))}
let draftCounter=0;
let secret=null,entries=null,recoveryKey=null,lockGeneration=0,idle=0,pendingEntry=false;
const unlocked=()=>!!secret;
function seal(){
 lockGeneration++;if(secret)secret.fill(0);if(recoveryKey)recoveryKey.fill(0);
 secret=entries=recoveryKey=null;search='';idle=0;pendingEntry=false;
 if(page==='diary'){closeSheet();$('main').replaceChildren()}
}
function lockNow(){if(page==='diary'){seal();render()}}
function touch(){if(secret||recoveryKey)idle=Date.now()+180000}
for(let e of ['input','pointerdown','keydown','scroll'])document.addEventListener(e,touch,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)lockNow();else tick()});
window.addEventListener('pagehide',lockNow);
window.lockPrivate=lockNow;
const pw=(name,title)=>'<div class="pass">'+field(title,name,'','password','required autocomplete="off" maxlength="180" spellcheck="false" autocapitalize="off" autocorrect="off"')+btn('showPass:'+name,'显示输入','reveal','切换明文输入，便于使用中文键盘')+'</div>';
function newPassword(){
 return pw('pass','日记密码')+pw('again','再次输入日记密码')
}
function phrases(){return pw('rescue','自定义恢复口令（支持中文）')+pw('confirm','再次输入恢复口令')+'<p>恢复口令可单独解密日记，不设提示。支持人名，建议搭配一句长短语。两者都忘记就无法恢复。请单独妥善保管。</p>'}
function diary(){
 if(!unlocked()){
 let existing=state.vault;
 return `<section class="gate"><div class="journalCover"><canvas data-scene="${state.scene}"></canvas><div class="shade"></div><div class="titleBook"><span>PRIVATE JOURNAL</span><strong>岁月手记</strong><p>把今天，写给以后的自己。</p></div></div>
 <div class="unlock"><span class="emblem">${ic('lock',27)}</span><h2>${existing?'日记已上锁':'给日记加一把锁'}</h2>
 <small>仅保存在本机 · AES-256-GCM 加密</small>
 ${!subtle?'<p>当前浏览器不支持安全加密，请使用最新版系统 WebView 或 Edge 打开本地文件。</p>':existing?'<form id="unlock">'+pw('pass','日记密码','current-password')+submit('解锁日记')+'</form>'+btn('recover','忘记密码','link'):'<p>设置密码和独立的中文恢复口令，只有解锁后才能看到日记内容、标题和日期。</p>'+primary('setup','设置密码')}
 </div></section>`
 }
 return head('岁月手记','共 '+entries.length+' 篇 · 离开日记或闲置 3 分钟自动上锁',ico('keys','gear','修改密码与恢复口令')+ico('lock','lock','立即上锁','solid'))+
 `<div class="row filter">${field('','chosen',sel,'date','id="diaryDate" aria-label="日记日期"')}${primary('entry',ic('pen',17)+' 写日记')}${btn('journalTxt',ic('download',16)+'导出 TXT','outline export')}</div>
 ${state.vault.draft?'<div class="row draft">'+btn("resumeDraft",ic("pen",17)+" 继续上次的加密草稿","grow")+ico("discardDraft","trash","丢弃草稿")+"</div>":""}
 <div class="cards">${entries.map(e=>btn('entry:'+e.id,`<div class="row"><small class="grow">${e.date}　${weekday(e.date)}</small>${esc(e.mood)}</div><h2>${esc(e.title||pretty(e.date)+'的日记')}</h2><p>${esc(e.text.slice(0,180))}</p>`,'card journal')).join('')}</div>`+
 (entries.length?'':empty('diary','第一篇，从此刻开始','选一个日期，写下你想记住的细节。'))
}
const moods=['平静','开心','期待','疲倦','难过','生气','感激'];
function editEntry(e){
 if(!secret)return;
 if(state.vault.draft&&!e?.isDraft){tip('请先继续或丢弃上次的草稿');return}
 show(e?.id?'编辑日记':'写日记','<div class="pair">'+field('日期','date',e?.date||sel,'date','required')+select('心情','mood',moods.map(m=>[m,m]),e?.mood)+'</div>'+field('标题','title',e?.title,'text','maxlength="120" placeholder="无题"')+area('正文','text',e?.text,'今天有什么值得记住的小事？','required maxlength="80000" spellcheck="false"')+'<small id="draftState">输入后自动加密存草稿 · 请点保存正式归档</small>'+buttons(e,'entries'),'entries');form.dataset.id=e?.id||''
}
function validatePass(p,c){
 if(!p.trim()||p!==c)throw Error('密码不能为空，两次输入需一致')
}
async function storeEntries(list){
 if(!secret)throw Error('请重新解锁');
 let g=lockGeneration,content=await pack(secret,list);if(g!==lockGeneration)return;
 draftCounter++;state.vault={...state.vault,content};delete state.vault.draft;save();entries=list
}
async function journalAction(t,d){
 let v=state.vault,g=lockGeneration;
 if(t==='unlock'||t==='recover'){
  let raw,list;
  try{raw=await unwrap(v,d.pass,t==='recover'?'recovery':'login');list=await openData(v,raw)}
  catch{throw Error(t==='recover'?'恢复口令不正确或数据已损坏，请重试':'密码不正确或数据已损坏，请重试')}
  if(g!==lockGeneration){raw.fill(0);return}
  if(t==='recover'){recoveryKey=raw;touch();show('设置新密码',newPassword()+submit('重设并解锁'),'reset');return}
  secret=raw;entries=list
 }else if(t==='entries'){
  if(!d.text.trim()||!valid(d.date))throw Error('请填写日期和内容');
  const list=entries.filter(e=>e.id!==form.dataset.id);
  list.unshift({...d,id:form.dataset.id||id()});list.sort((a,b)=>b.date.localeCompare(a.date));await storeEntries(list);
  if(g!==lockGeneration)return;sel=d.date
 }else{
  validatePass(d.pass,d.again);
  if(t==='setup'||t==='keys'){
   if(!d.rescue.trim()||d.rescue!==d.confirm)throw Error('请正确填写两次恢复口令');
   if(d.pass.normalize('NFC')===d.rescue.normalize('NFC'))throw Error('请使用两个不同的口令');
   let raw=t==='setup'?random(32):secret;
   let [login,recovery,content]=await Promise.all([wrap(raw,d.pass,'login'),wrap(raw,d.rescue,'recovery'),pack(raw,entries||[])]);
   if(g!==lockGeneration)return;
   state.vault={...v,login,recovery,content};save();secret=raw;entries=entries||[]
  }else if(t==='reset'){
   let raw=recoveryKey;if(!raw)throw Error('请重新验证');
   let same=false;try{await unwrap(v,d.pass,'recovery');same=true}catch{}
   if(same)throw Error('请使用与恢复口令不同的密码');
   let login=await wrap(raw,d.pass,'login'),list=await openData(v,raw);
   if(g!==lockGeneration)return;
   state.vault={...v,login};save();secret=raw;entries=list;recoveryKey=null
  }
 }
 touch();closeSheet();render();if(pendingEntry){pendingEntry=false;editEntry()}
}

form.addEventListener('input',async()=>{
 if(dialogType!=='entries'||!secret)return;
 let obj={...Object.fromEntries(new FormData(form)),id:form.dataset.id,isDraft:true};
 let index=++draftCounter,stamp=state.vault.login;
 if($('#draftState'))$('#draftState').textContent='正在加密草稿…';
 try{
  const draft=await encrypt(await keyFor(secret),enc.encode(JSON.stringify(obj)),'draft');
  if(index!==draftCounter||state.vault.login!==stamp)return;
  state.vault.draft=draft;save();
  if($('#draftState'))$('#draftState').textContent='草稿已加密 · 点保存正式归档';
  else if(unlocked()&&!sheet.open)render()
 }catch{tip('草稿未能保存，请检查可用存储')}
});
function exportPage(){
 if(!unlocked())return;
 if(!entries.length){tip('请先保存一篇日记');return}
 show('日记导出 TXT','<div class="notice">TXT 是未加密的纯文本，任何拿到文件的人都能阅读。请存到安全的位置。</div>'+
 select('导出范围','scope',[['all','全部已保存的日记'],['date','按日期范围'],['one','单篇日记']],'all')+
 '<div class="pair" id="period" hidden>'+field('开始日期','from',entries[entries.length-1].date,'date')+field('结束日期','until',entries[0].date,'date')+'</div>'+
 '<div id="one" hidden>'+select('选择日记','pick',entries.map(e=>[e.id,e.date+' · '+(e.title||e.text).slice(0,28)]),entries[0].id)+'</div>'+
 '<small id="estimate"></small><label class="accept"><input type="checkbox" name="ok" required>我知道导出的 TXT 不受日记密码保护</label>'+submit('保存 TXT')+'<small>按日期从早到晚排列，仅包含已保存日记。换机恢复请用设置里的完整 JSON 备份。</small>','diaryTxt');
 form.onchange=()=>{if(dialogType!=='diaryTxt')return;
 let d=Object.fromEntries(new FormData(form));$('#period').hidden=d.scope!=='date';$('#one').hidden=d.scope!=='one';
 let arr=exportSelection(d);$('#estimate').textContent='共 '+arr.length+' 篇 · 日期、心情、标题和正文';form.querySelector('[type=submit]').disabled=!arr.length};
 form.onchange()
}
function exportSelection(d){
 return entries.filter(e=>d.scope==='all'||(d.scope==='one'&&e.id===d.pick)||(d.scope==='date'&&valid(d.from)&&valid(d.until)&&e.date>=d.from&&e.date<=d.until)).sort((a,b)=>a.date.localeCompare(b.date))
}
function saveJournalTxt(d){
 if(!unlocked()||!d.ok)return;
 const selected=exportSelection(d);if(!selected.length)throw Error('没有符合条件的日记');
 const lines=['时笺 · 岁月手记','导出于 '+today()+'　共 '+selected.length+' 篇',''];
 for(let e of selected)lines.push('─'.repeat(28),e.date+'　'+weekday(e.date)+'　'+e.mood,e.title||'无题','',e.text,'');
 download('Shijian-Diary-'+today()+'-'+selected.length+'.txt','\uFEFF'+lines.join('\n').replace(/\r?\n/g,'\r\n'));
 closeSheet()
}
