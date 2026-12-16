const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const btn=(a,t,cl='',label='')=>`<button type="button" data-a="${esc(a)}" class="${cl}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''}>${t}</button>`;
const ico=(a,k,l,cl='')=>btn(a,ic(k), 'icon '+cl,l),primary=(a,t)=>btn(a,t,'primary'),chip=(a,t,on)=>btn(a,t,'chip '+(on?'on':''));
const submit=t=>'<button type="submit" class="primary">'+t+'</button>';
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>iso(new Date()),date=s=>new Date(s+'T12:00:00'),shift=(s,n)=>{let d=date(s);d.setDate(d.getDate()+n);return iso(d)},delta=(a,b)=>Math.round((date(a)-date(b))/864e5);
const valid=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&s>='1900-01-01'&&s<='2100-12-31'&&iso(date(s))===s;
const daynames='日一二三四五六',pretty=s=>+s.slice(5,7)+'月'+ +s.slice(-2)+'日',weekday=s=>'星期'+daynames[date(s).getDay()];
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
const tabs=[['calendar','日历'],['diary','日记'],['note','便签'],['days','纪念日'],['clock','时钟']];
const blank=()=>({version:1,tasks:[],notes:[],days:[],vault:null,scene:0,theme:'light',week:1,focus:0,hideYear:false});
let state=blank(),page='calendar',sel=today(),mode='month',clockTab='face',search='',noteFilter='',dialogType='',busy=false,warning='',lastDay=today();
const sheet=$('#sheet'),form=$('#form'),keyName='shijian.v1';
try{let s=localStorage.getItem(keyName);if(s)state=JSON.parse(s);localStorage.setItem('shijian.test','1');localStorage.removeItem('shijian.test')}catch{warning='无法读取本地存储，请勿清除应用数据，请先检查存储权限。'}
function save(){
 if(warning)throw Error(warning);
 try{localStorage.setItem(keyName,JSON.stringify(state))}
 catch{state=JSON.parse(localStorage.getItem(keyName)||'null')||blank();throw Error('保存失败，存储空间不足。请先备份。')}
}
let toastTimer;
function tip(s){const t=$('#toast');(sheet.open?sheet:document.body).append(t);t.textContent=s;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3000)}
function show(title,html,type='panel'){
 if($('#toast'))$('#toast').hidden=true;
 dialogType=type;$('#label').textContent=title;form.innerHTML=html;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
function closeSheet(){sheet.close();form.innerHTML='';dialogType=''}
const field=(label,name,val='',type='text',opt='')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(val)}" ${opt} ${type==='date'?'min="1900-01-01" max="2100-12-31"':''}></label>`;
const area=(label,name,val,placeholder='',extra='')=>`<label>${label}<textarea name="${name}" rows="7" placeholder="${placeholder}" ${extra}>${esc(val)}</textarea></label>`;
const select=(label,name,vals,v)=>`<label>${label}<select name="${name}">${vals.map(([x,y])=>`<option value="${esc(x)}" ${String(x)===String(v)?'selected':''}>${esc(y)}</option>`).join('')}</select></label>`;
const item=(a,k,name,note='')=>btn(a,ic(k)+'<span class="grow">'+name+'<small>'+note+'</small></span>'+ic('next',16),'item');
const hues=['#398573','#df7348','#6d89be','#9775ae','#c99139'];
const colors=v=>'<div class="colors">'+hues.map((h,i)=>`<label style="--dot:${h}"><input type="radio" name="color" value="${i}" ${i===v?'checked':''}><i></i></label>`).join('')+'</div>';
const head=(title,sub='',side='')=>`<div class="row head"><div class="grow"><h1>${title}</h1><small>${sub}</small></div>${side}</div>`;
const empty=(k,t,s,b='')=>`<div class="empty"><span class="emblem">${ic(k,30)}</span><h3>${t}</h3><small>${s}</small>${b}</div>`;
function nav(){return tabs.map(([k,t])=>btn('go:'+k,ic(k,20)+t,page===k?'active':'')).join('')}
function theme(){document.documentElement.classList.toggle('dark',state.theme==='night'||state.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches)}
function render(){
 theme();
 $('header').innerHTML=`<div class="wrap bar"><button class="brand" data-a="go:calendar">${logo}时笺<span>SHIJIAN</span></button><div class="desktop">${nav()}</div><div class="tools">${ico('search','search','全局搜索')+ico('theme',document.documentElement.classList.contains('dark')?'sun':'moon','切换明暗')+ico('settings','gear','设置与备份')}</div></div>`;
 $('nav').innerHTML=nav();
 $('main').innerHTML=(warning?'<div class="notice">'+warning+'</div>':'')+({calendar,diary,notes,days,clock,note:notes}[page])();
 scenery();tick()
}
function go(k){if(k!=='diary'&&unlocked())seal();closeSheet();page=k;search='';noteFilter='';render();scrollTo(0,0)}
function download(name,text){
 if(window.Paper){Paper.save(text,name);return}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:name.endsWith('.txt')?'text/plain;charset=utf-8':'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
function settings(){
 show('设置与备份',`<div class="muted">时笺 Shijian　·　1.0.0</div><h3>日历外观</h3><div class="row">${['浅色','深色','跟随系统'].map((x,i)=>chip('theme:'+['light','night','auto'][i],x,state.theme===['light','night','auto'][i])).join('')}</div>
 <div class="row">${chip('week:1','周一开始',state.week===1)+chip('week:0','周日开始',state.week===0)}</div>
 ${item('scene','hill','日历风景',scenes[state.scene])}
 <h3>本地数据</h3>
 ${item('backup','download','导出完整备份','JSON 文件，可在安卓和电脑之间迁移')+item('import','upload','从备份恢复','会先检查内容并请求确认')+item('ics','calendar','导出日程到日历','ICS 文件，含重复规则，不含日记')}
 <p>日记在本机加密，日程、纪念日、便签及偏好为明文。无云同步。清理存储或卸载前请备份。日期范围为 1900–2100，节气按中国标准时间标示，非调休安排。</p>`)
}
function scenePicker(){
 show('窗外的风景','<div class="landscapes">'+scenes.map((s,i)=>btn('pick:'+i,'<canvas data-scene="'+i+'"></canvas><span>'+s+(state.scene===i?'　✓':'')+'</span>','scene')).join('')+'</div>');scenery()
}
function findPage(){
 show('搜索','<input id="q" type="search" placeholder="日程、便签、纪念日'+(unlocked()?'、日记':'')+'"><div id="found"></div>','find');
 $('#q').oninput=()=>{
 let q=$('#q').value.toLowerCase().trim(),matches=[];
 if(q)for(const [arr,k,act] of [[state.tasks,'calendar','task'],[state.notes,'note','editNote'],[state.days,'days','ann'],[entries||[],'diary','entry']])for(let e of arr){
 if([e.title,e.text,e.date].join(' ').toLowerCase().includes(q))matches.push(item(act+':'+e.id,k,esc((e.title||e.text||'').slice(0,50)),esc(e.date||'')))}
 $('#found').innerHTML=matches.slice(0,100).join('')||'<p>'+(q?'没有找到匹配内容':'输入关键词开始搜索')+'</p>'};
 $('#q').focus();$('#q').oninput()
}
