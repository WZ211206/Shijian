function notes(){
 let arr=state.notes.filter(e=>!noteFilter||e.pin).sort((a,b)=>Number(b.pin)-Number(a.pin)||b.time-a.time);
 return head('随手便签','共 '+state.notes.length+' 条 · 便签不加密，私密文字请写进日记',ico('editNote','plus','新建便签','solid'))+
 '<div class="row filter">'+chip('filter:all','全部',!noteFilter)+chip('filter:pin',ic('pin',15)+' 已置顶',!!noteFilter)+'</div>'+
 (arr.length?'<div class="cards">'+arr.map(e=>`<article class="card sticky" style="--dot:${hues[e.color]}"><div class="row"><small class="grow">${e.date||'自由便签'}</small>${ico('pin:'+e.id,'pin',e.pin?'取消置顶':'置顶',e.pin?'pinned':'')}</div>${btn('editNote:'+e.id,'<h2>'+esc(e.title||'随手记')+'</h2><p>'+esc(e.text.slice(0,350))+'</p>','fill')}</article>`).join('')+'</div>':empty('note','把灵感留在这里','记下购物清单、想看的书或一个突然冒出的点子。',primary('editNote','新建便签')))
}
function editNote(e){
 show(e?'编辑便签':'新建便签',field('标题','title',e?.title,'text','maxlength="100" placeholder="可不填"')+area('便签内容 · 非加密','text',e?.text,'想到什么就写下来…','required maxlength="20000"')+field('关联日历 · 可清空','date',e?e.date:sel,'date')+colors(e?.color??4)+buttons(e,'notes'),'notes');form.dataset.id=e?.id||''
}
function annData(){
 let now=today(),list=state.days.slice();
 if(!state.hideYear)list.push({date:(+now.slice(0,4)+1)+'-01-01',title:'新年第一天',id:'year',color:1});
 return list.map(e=>{
 let when=e.date;if(e.annual&&when<now){
 let y=+now.slice(0,4);
 do{when=y++ +e.date.slice(4)}while(when<now||iso(date(when))!==when)
 }
 return {...e,when,dist:delta(when,now)}
 })
}
function annCard(e,compact=false){
 let text=e.dist===0?'就在今天':e.dist>0?'还有':'已经';
 return btn('ann:'+e.id,`<div class="grow"><small>${text}</small><b>${esc(e.title)}</b><small>${e.when}${e.annual?' · 每年':''}</small></div><div class="number">${Math.abs(e.dist)}<small>天</small></div>`,'ann c'+e.color+(compact?' compact':''))
}
function days(){
 let list=annData().sort((a,b)=>(a.dist<0)-(b.dist<0)||Math.abs(a.dist)-Math.abs(b.dist));
 return head('纪念日','倒数即将到来的日子，也记住已经走过的天数。',ico('ann','plus','添加纪念日','solid'))+
 '<div class="cards">'+list.map(e=>annCard(e)).join('')+'</div>'+(state.hideYear?btn('newyear','显示新年倒计时','link'):'')+(list.length?'':empty('days','选择一个重要的日子','生日、纪念日，或下次出发的日子。',primary('ann','添加纪念日')))
}
function editAnn(e){
 if(e?.id==='year'){show('新年第一天','<p>新年倒数会自动更新至下一年。</p>'+primary('newyear','隐藏这个倒计时'));return}
 show(e?'编辑纪念日':'添加纪念日',field('名称','title',e?.title,'text','maxlength="60" required placeholder="例如　出发去看海"')+field('日期','date',e?.date||sel,'date','required')+select('计数方式','annual',[[0,'固定日期 · 过后开始正数'],[1,'每年纪念 · 计算下次到来']],Number(e?.annual||0))+colors(e?.color??1)+buttons(e,'days'),'days');form.dataset.id=e?.id||''
}
