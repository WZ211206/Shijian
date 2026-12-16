let incoming=null;
function readBackup(text){
 try{
 if(text.length>9000000)throw Error();
 let o=JSON.parse(text),s=blank();
 if(o.version!==1||!Array.isArray(o.tasks)||!Array.isArray(o.days)||!Array.isArray(o.notes))throw Error();
 for(let key of ['tasks','days','notes']){
  for(let x of o[key]){
   if(!/^[0-9a-f]{24}$/.test(x.id)||(!valid(x.date)&&!(key==='notes'&&x.date===''))||typeof x.title!=='string'||!Number.isInteger(x.color)||!hues[x.color])throw Error();
   if(key==='tasks'&&(!x.done.every(valid)||!recurring.some(v=>v[0]===x.repeat)||typeof x.time!=='string'||x.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)))throw Error();
   if(key!=='days'&&typeof x.text!=='string')throw Error()
  }s[key]=o[key]
 }
 if(o.vault){
  for(let key of ['login','recovery','content']){
   let x=o.vault[key];if(bytes(x.iv).length!==12||bytes(x.data).length<16||key!=='content'&&bytes(x.salt).length!==16)throw Error()
  }s.vault=o.vault
 }
 if(![0,1,2,3].includes(o.scene)||![0,1].includes(o.week)||!['auto','light','night'].includes(o.theme))throw Error();
 Object.assign(s,{scene:o.scene,week:o.week,hideYear:!!o.hideYear,theme:o.theme,focus:Number(o.focus)||0,focusDate:o.focusDate});
 incoming=s;
 show('恢复备份','<div class="notice">将替换本机全部数据，包括现有日记。请先导出当前备份。</div><p>'+s.tasks.length+' 项日程 · '+s.notes.length+' 条便签 · '+s.days.length+' 个纪念日 · '+(s.vault?'包含加密日记':'没有日记')+'</p>'+(s.vault?pw('pass','验证备份的日记密码或恢复口令'):'')+btn('backup','先备份当前数据','outline')+submit('确认替换本机数据'),'restore')
 }catch{tip('无法读取，请选择时笺的 JSON 备份文件')}
}
window.readBackup=readBackup;
$('#file').onchange=async e=>{let f=e.target.files[0];e.target.value='';if(f)readBackup(await f.text())};
function toggle(key,v){state[key]=v;save();render()}
function dismiss(){
 if(dialogType==='entries'){closeSheet();render();return}
 if(dialogType==='reset'&&recoveryKey){recoveryKey.fill(0);recoveryKey=null}
 if(dialogType==='restore')incoming=null;
 closeSheet()
}
async function act(target){
 const [a,v,w]=target.dataset.a.split(':'),n=+v;
 const task=state.tasks.find(e=>e.id===v),note=state.notes.find(e=>e.id===v);
 if(a==='go')go(v);
 else if(a==='close')dismiss();
 else if(a==='showPass'){
  const input=target.closest('.pass').querySelector('input');
  const reveal=input.type==='password';input.type=reveal?'text':'password';
  target.textContent=reveal?'隐藏输入':'显示输入';input.focus()
 }
 else if(a==='search')findPage();
 else if(a==='settings')settings();
 else if(a==='week'||a==='theme'){
 toggle(a,a==='week'?n:v||(document.documentElement.classList.contains('dark')?'light':'night'));if(sheet.open)settings()
 }
 else if(a==='scene')scenePicker();
 else if(a==='pick'){toggle('scene',n);closeSheet()}
 else if(a==='expand'){
 if(document.querySelector('.immersive')){exitExpand();return}
 let el=target.closest('.hero');el.classList.add('immersive');document.body.classList.add('wide');scenery()
 }
 else if(a==='mode'){mode=v;render()}
 else if(a==='move')move(n);
 else if(a==='date'){if(mode==='year')mode='month';choose(v)}
 else if(a==='jump')show('跳至日期',field('选择日期','date',sel,'date','required')+submit('前往'),'jump');
 else if(a==='today'){mode='month';choose(today())}
 else if(a==='task')editTask(task);
 else if(a==='done'){
 task.done=task.done.includes(sel)?task.done.filter(d=>d!==sel):task.done.concat(sel);save();render()
 }
 else if(a==='write'){go('diary');pendingEntry=true}
 else if(a==='setup'||a==='keys')show(a==='keys'?'修改两种口令':'设置日记密码',newPassword()+phrases()+submit('保存并解锁'),a);
 else if(a==='lock')lockNow();
 else if(a==='resumeDraft'){
  if(!secret||!state.vault.draft)return;
  const draft=JSON.parse(dec.decode(await decrypt(await keyFor(secret),state.vault.draft,'draft')));
  if(secret)editEntry(draft)
 }
 else if(a==='discardDraft'){show('丢弃未保存的草稿？',btn('forgetDraft','丢弃草稿','primary danger')+btn('close','取消','outline'))}
 else if(a==='forgetDraft'){draftCounter++;delete state.vault.draft;save();closeSheet();render()}
 else if(a==='journalTxt')exportPage();
 else if(a==='recover')show('忘记密码',pw('pass','输入自定义恢复口令')+submit('验证'),'recover');
 else if(a==='entry')editEntry(entries?.find(x=>x.id===v));
 else if(a==='editNote')editNote(note);
 else if(a==='pin'){note.pin=!note.pin;save();render()}
 else if(a==='filter'){noteFilter=v==='pin';render()}
 else if(a==='ann')editAnn(annData().find(x=>x.id===v));
 else if(a==='newyear'){toggle('hideYear',!state.hideYear);closeSheet()}
 else if(a==='remove'){
 show('确认删除？','<p>删除后无法撤销。'+(v==='tasks'?'重复日程将一并删除。':'')+'</p>'+btn('delete:'+v+':'+w,'删除','primary danger')+btn('close','取消','outline'))
 }
 else if(a==='delete'){
 if(v==='entries')await storeEntries(entries.filter(x=>x.id!==w));
 else{state[v]=state[v].filter(x=>x.id!==w);save()}
 closeSheet();render()
 }
 else if(a==='backup')download('Shijian-'+today()+'.json',JSON.stringify(state));
 else if(a==='ics')ics();
 else if(a==='import'){if(window.Paper)Paper.open();else $('#file').click()}
 else clockAction(a,v)
}
async function submitted(f){
 let t=f.id==='unlock'?'unlock':dialogType,d=Object.fromEntries(new FormData(f)),uid=f.dataset.id;
 if(t==='unlock'||t==='recover'||t==='reset'||t==='setup'||t==='keys'||t==='entries')return journalAction(t,d);
 if(t==='diaryTxt')return saveJournalTxt(d);
 if(t==='restore'){
 let imported=incoming;
 if(imported.vault){
  try{
   let raw;try{raw=await unwrap(imported.vault,d.pass,'login')}catch{raw=await unwrap(imported.vault,d.pass,'recovery')}
   let list=await openData(imported.vault,raw);raw.fill(0);
   if(!Array.isArray(list)||!list.every(e=>valid(e.date)&&typeof e.text==='string'&&typeof e.title==='string'))throw Error()
  }catch{throw Error('验证失败，备份口令错误或日记已损坏')}
 }
 if(incoming!==imported||!sheet.open)return;draftCounter++;
 seal();state=imported;save();incoming=null;go('calendar');tip('备份已恢复');return
 }
 if(t==='jump'){if(!valid(d.date))throw Error('请选择有效日期');sel=d.date;mode='month'}
 else if(t==='duration'){let ms=(60*Number(d.m)+Number(d.s))*1000;if(!ms)throw Error('请填写时长');setDuration(ms)}
 else if(['tasks','days','notes'].includes(t)){
 if(!(t==='notes'&&!d.date)&&!valid(d.date))throw Error('请选择有效日期');
 let prev=state[t].find(e=>e.id===uid),o={...d,id:uid||id(),color:+d.color,title:d.title.trim()};
 if(t!=='notes'&&!o.title||t==='notes'&&!o.text.trim())throw Error('请填写内容');
 if(t==='tasks'){o.done=prev?.done||[];if(!prev)sel=o.date}
 if(t==='notes'){o.pin=prev?.pin||false;o.time=Date.now()}
 if(t==='days')o.annual=!!Number(d.annual);
 state[t]=[o,...state[t].filter(x=>x.id!==uid)];save()
 }
 closeSheet();render();if(t!=='jump'&&t!=='duration')tip('已保存')
}
async function run(fn){
 if(busy)return;busy=true;
 const indicator=setTimeout(()=>{if(busy){document.body.classList.add('busy');tip('正在安全处理…')}},350);
 try{await fn()}catch(e){tip(e.message||'操作失败，请重试')}
 finally{clearTimeout(indicator);document.body.classList.remove('busy');busy=false}
}
function exitExpand(){document.querySelector('.immersive')?.classList.remove('immersive');document.body.classList.remove('wide');scenery()}
window.back=()=>{if(busy)return true;else if(sheet.open)dismiss();else if($('.immersive'))exitExpand();else if(page!=='calendar')go('calendar');else return false;return true};
sheet.addEventListener('cancel',e=>{e.preventDefault();if(!busy)dismiss()});
document.addEventListener('click',e=>{let b=e.target.closest('[data-a]');if(b)run(()=>act(b))});
document.addEventListener('submit',e=>{e.preventDefault();run(()=>submitted(e.target))});
document.addEventListener('change',e=>{if(e.target.id==='diaryDate'&&valid(e.target.value))sel=e.target.value});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!sheet.open)window.back();
 if(sheet.open||e.target.matches('input,textarea,select'))return;
 if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();findPage()}
 if(page==='calendar'){if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
});
window.addEventListener('storage',e=>{if(e.key===keyName||!e.key)location.reload()});
$('#close').innerHTML=ic('x');$('#close').className='icon';
setInterval(tick,1000);setInterval(()=>{if(watch.start&&$('#sw'))$('#sw').textContent=stopwatch(elapsed())},46);
render();
let swipe;
document.addEventListener('touchstart',e=>{swipe=e.touches.length===1&&e.target.closest('.dates')?e.touches[0]:null},{passive:true});
document.addEventListener('touchend',e=>{
 if(!swipe||!e.changedTouches[0]||sheet.open)return;
 let d=e.changedTouches[0].clientX-swipe.clientX,h=e.changedTouches[0].clientY-swipe.clientY;
 if(Math.abs(d)>55&&Math.abs(d)>Math.abs(h)*1.7)move(d<0?1:-1);
 swipe=null
},{passive:true});
