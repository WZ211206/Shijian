const terms='冬至 小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪'.split(' ');
const memo=new Map();
function lunar(s){
 if(memo.has(s))return memo.get(s);
 let n=delta(s,'1899-11-01'),a=0,b=moons.length-1;
 while(a+1<b){let c=(a+b)>>1;if(moons[c][0]<=n)a=c;else b=c}
 let [start,m,y]=moons[a],d=n-start+1,month=(m<0?'闰':'')+'正二三四五六七八九十冬腊'[Math.abs(m)-1]+'月';
 let day=d===10?'初十':d===20?'二十':d===30?'三十':'初十廿'[Math.floor(d/10)]+'一二三四五六七八九十'[(d-1)%10];
 let fest=({'1-1':'春节','1-15':'元宵','5-5':'端午','7-7':'七夕','8-15':'中秋','9-9':'重阳','12-8':'腊八'})[m+'-'+d]||(moons[b][1]===1&&moons[b][0]===n+1?'除夕':'');
 let holiday=fest||({'01-01':'元旦','02-14':'情人节','03-08':'妇女节','05-01':'劳动节','06-01':'儿童节','10-01':'国庆','12-25':'圣诞'})[s.slice(5)]||terms[solar.get(n)]||'';
 let r={full:'甲乙丙丁戊己庚辛壬癸'[(y-4)%10]+'子丑寅卯辰巳午未申酉戌亥'[(y-4)%12]+'年 · '+month+day,holiday,label:holiday||(d===1?month:day)};memo.set(s,r);return r
}
function move(n){
 if(mode==='week')return choose(shift(sel,n*7));
 let d=date(sel),v=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n*(mode==='year'?12:1));d.setDate(Math.min(v,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));choose(iso(d))
}
function choose(s){if(!valid(s))return tip('请选择 1900–2100 年的日期');sel=s;render()}
function matches(e,s){
 if(e.date>s)return false;
 return e.date===s||e.repeat==='daily'||e.repeat==='weekly'&&date(e.date).getDay()===date(s).getDay()||e.repeat==='monthly'&&e.date.slice(-2)===s.slice(-2)||e.repeat==='yearly'&&e.date.slice(5)===s.slice(5)
}
function tasksAt(s){return state.tasks.filter(e=>matches(e,s)).sort((x,y)=>x.time.localeCompare(y.time))}
function monthGrid(s,mini=false){
 let week=mode==='week'&&!mini,first=week?s:s.slice(0,8)+'01',gap=(date(first).getDay()-state.week+7)%7,start=shift(first,-gap),len=week?7:Math.ceil((gap+new Date(+s.slice(0,4),+s.slice(5,7),0).getDate())/7)*7;
 let body=Array.from({length:7},(_,i)=>'<span class="'+((i+state.week)%7%6===0?'wk':'')+'">'+daynames[(i+state.week)%7]+'</span>').join('');
 for(let i=0;i<len;i++){
 let t=shift(start,i),l=lunar(t),off=!week&&s.slice(5,7)!==t.slice(5,7),dots=mini?[]:tasksAt(t).map(e=>e.color);
 if(!mini&&state.notes.some(e=>e.date===t))dots.push(4);
 if(!mini&&[...annData()].some(e=>e.when===t||e.date===t))dots.push(1);
 body+=btn('date:'+t,'<b>'+ +t.slice(-2)+'</b>'+(mini?'':'<small class="'+(l.holiday?'special':'')+'">'+l.label+'</small><i>'+[...new Set(dots)].slice(0,3).map(h=>'<u style="background:'+hues[h]+'"></u>').join('')+'</i>'),(off?'off ':'')+(t===today()?'now ':'')+(t===sel?'picked ':'')+(date(t).getDay()%6===0?'wk':''),t+' '+l.full+' '+l.holiday)}
 return '<div class="dates '+(mini?'mini':'')+'">'+body+'</div>'
}
function hero(expand=false){
 let s=today(),l=lunar(s);
 return `<div class="hero ${expand?'big':''}"><canvas data-scene="${state.scene}"></canvas><div class="shade"></div>${sparkles()}
 <div class="heroText"><div class="stamp">${pretty(s)}　${weekday(s)}</div><div class="digits"><span data-time></span><i data-sec></i></div><div class="lunar">${l.full}${l.holiday?' · '+l.holiday:''}</div></div>
 <div class="float">${ico('scene','hill','更换风景')+ico('expand','expand','沉浸时钟')}</div></div>`
}
function calendar(){
 let y=sel.slice(0,4),m=+sel.slice(5,7),rows=tasksAt(sel),done=rows.filter(e=>e.done.includes(sel)).length;
 let count=annData().sort((a,b)=>Math.abs(a.dist)-Math.abs(b.dist))[0],notes=state.notes.filter(e=>e.date===sel);
 let right=`<aside><section class="agenda"><div class="row"><div class="grow"><div class="eyebrow">${sel===today()?'TODAY':'AGENDA'}　/　${weekday(sel)}</div><h2>${pretty(sel)} · 日程</h2></div>${ico('task','plus','添加日程','solid')}</div>
 <div class="progress"><i style="width:${done/(rows.length||1)*100}%"></i></div><small>${rows.length?'已完成 '+done+' / '+rows.length:lunar(sel).full}</small>
 <div class="schedule">${rows.map(e=>taskRow(e)).join('')||`<div class="vacant">${ic('sun',25)}<div><b>这一天，留点空白</b><small>${btn('task','＋ 添加第一项日程','link')}</small></div></div>`}</div>
 <div class="actions">${btn('write',ic('pen',17)+'写日记')+btn('editNote',ic('note',17)+'记便签')}</div></section>
 <section class="near"><div class="row"><h3 class="grow">纪念日</h3>${btn('go:days','全部 '+ic('next',15),'link')}</div>${count?annCard(count,true):btn('ann','＋ 添加倒数日','outline')}</section>
 <section><div class="row"><h3 class="grow">当日便签</h3>${ico('editNote','plus','新便签')}</div>${notes.length?notes.map(e=>item('editNote:'+e.id,'note',esc((e.title||e.text).slice(0,35)))).join(''):btn('editNote','随手记下一点灵感…','quick')}</section></aside>`;
 return `<div class="dashboard"><div class="column">${hero()}<section class="planner">
 <div class="row monthbar">${btn('jump',y+'年'+(mode==='year'?'':' '+m+'月')+ic('down',15),'ym')}<div class="toggle">${[['month','月'],['week','周'],['year','年']].map(([a,b])=>chip('mode:'+a,b,mode===a)).join('')}</div><div class="grow"></div>${ico('move:-1','prev','上一个')+btn('today','今天','outline')+ico('move:1','next','下一个')}</div>
 ${mode==='year'?'<div class="year">'+Array.from({length:12},(_,i)=>'<div><h3>'+(i+1)+' 月</h3>'+monthGrid(y+'-'+pad(i+1)+'-01',true)+'</div>').join('')+'</div>':monthGrid(sel)}
 </section></div>${right}</div>`
}
function taskRow(e){
 let done=e.done.includes(sel);
 return `<div class="task ${done?'done':''}" style="--dot:${hues[e.color]}">${btn('done:'+e.id,done?ic('check',15):'','box',done?'取消完成':'标为完成')}${btn('task:'+e.id,'<b>'+esc(e.title)+'</b><small>'+(e.time||'全天')+(e.repeat? '　'+ic('repeat',13):'')+(e.text?'　'+esc(e.text.slice(0,40)):'')+'</small>','grow')}</div>`
}
const recurring=[['','不重复'],['daily','每天'],['weekly','每周'],['monthly','每月同日'],['yearly','每年同日']];
function editTask(e){
 show(e?'编辑日程':'添加日程',field('做点什么','title',e?.title,'text','required maxlength="120" placeholder="例如　去湖边散步"')+
 '<div class="pair">'+field('开始日期','date',e?.date||sel,'date','required')+field('时间 · 可选','time',e?.time,'time')+'</div>'+
 select('重复方式','repeat',recurring,e?.repeat||'')+area('备注','text',e?.text,'可选','maxlength="4000" style="min-height:70px;height:72px"')+colors(e?.color??0)+
 (e?.repeat?'<p>修改或删除会影响整个重复系列。</p>':'')+buttons(e,'tasks'),'tasks');form.dataset.id=e?.id||''
}
function buttons(e,k){return '<div class="row foot">'+(e?ico('remove:'+k+':'+e.id,'trash','删除','danger'):'')+submit('保存')+'</div>'}
function ics(){
 let text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//WZ211206//Shijian//ZH','CALSCALE:GREGORIAN'];
 let escape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,x=>'\\'+x);
 for(let e of state.tasks){
 text.push('BEGIN:VEVENT','UID:'+e.id+'@shijian','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','SUMMARY:'+escape(e.title),'DESCRIPTION:'+escape(e.text),'DTSTART'+(e.time?':':';VALUE=DATE:')+e.date.replace(/-/g,'')+(e.time?'T'+e.time.replace(':','')+'00':''));
 if(e.repeat)text.push('RRULE:FREQ='+e.repeat.toUpperCase());text.push('END:VEVENT')}
 download('Shijian.ics',text.concat('END:VCALENDAR','').join('\r\n'))
}
