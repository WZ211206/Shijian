const timer={end:0,ms:1500000,total:1500000},watch={start:0,ms:0,laps:[]};
let sound,expanded=false;
function seconds(ms){let n=Math.max(0,Math.ceil(ms/1000));return (n>=3600?pad(Math.floor(n/3600))+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60)}
function elapsed(){return watch.ms+(watch.start?Date.now()-watch.start:0)}
function stopwatch(ms){return seconds(Math.floor(ms/1000)*1000)+'.'+pad(Math.floor(ms/10)%100)}
function chime(){
 try{
 for(let [i,v] of [523.25,659.25,783.99,1046.5].entries()){
 let o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+i*.18;
 o.frequency.value=v;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+1);o.connect(g);g.connect(sound.destination);o.start(t);o.stop(t+1.1)
 }
 }catch{}
}
function tick(){
 const n=new Date(),now=n.getTime();
 if(idle&&now>=idle){lockNow();return}
 if(lastDay!==today()){let auto=sel===lastDay;lastDay=today();if(auto)sel=lastDay;state.focus=0;if(!sheet.open)render()}
 all('[data-time]').forEach(e=>e.textContent=pad(n.getHours())+':'+pad(n.getMinutes()));
 all('[data-sec]').forEach(e=>e.textContent=pad(n.getSeconds()));
 if(timer.end){
 timer.ms=Math.max(0,timer.end-now);
 if(!timer.ms){timer.end=0;chime();state.focus=state.focusDate===today()?state.focus+1:1;state.focusDate=today();try{save()}catch{}if(page==='clock')render();tip('倒计时结束，休息一下吧')}
 }
 if($('#remain')){$('#remain').textContent=seconds(timer.ms);$('#arc').style.setProperty('--arc',360*timer.ms/timer.total+'deg')}
 if($('#sw'))$('#sw').textContent=stopwatch(elapsed());
 all('[data-zone]').forEach(e=>e.textContent=n.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:e.dataset.zone}))
}
function clock(){
 let body='';
 if(clockTab==='face'){
 body=hero(true)+'<div class="world">'+[['北京','Asia/Shanghai'],['东京','Asia/Tokyo'],['伦敦','Europe/London'],['纽约','America/New_York']].map(([x,z])=>'<section><small>'+x+'</small><b data-zone="'+z+'"></b></section>').join('')+'</div>'
 }else if(clockTab==='timer'){
 body=`<section class="timer"><div id="arc"><div><small>${timer.end?'专注中':'倒计时'}</small><strong id="remain"></strong><small>今日完成 ${state.focusDate===today()?state.focus:0} 次</small></div></div>
 <div class="center">${[5,15,25,45].map(m=>chip('dur:'+m,m+' 分',m*60000===timer.total)).join('')+chip('custom','自定',false)}</div><div class="center">${ico('timerReset','undo','重置')+primary('timerStart',ic(timer.end?'pause':'play')+(timer.end?'暂停':timer.ms&&timer.ms<timer.total?'继续':'开始'))}</div><small>应用内计时，后台或关屏时提示音可能延迟。关闭应用会停止计时。</small></section>`
 }else{
 body=`<section class="timer"><div id="sw"></div><div class="center">${btn('swReset','重置','outline')+primary('swStart',watch.start?'暂停':'开始')+btn('lap','计次','outline')}</div>${watch.laps.map((x,i)=>'<div class="lap">第 '+(i+1)+' 圈　'+stopwatch(x)+'　＋'+stopwatch(x-(watch.laps[i-1]||0))+'</div>').reverse().join('')}</section>`
 }
 return head('时钟','此刻，当地时间')+'<div class="row filter">'+[['face','世界时钟'],['timer','倒计时'],['watch','秒表']].map(([k,v])=>chip('clock:'+k,v,clockTab===k)).join('')+'</div>'+body
}
function setDuration(ms){timer.end=0;timer.total=timer.ms=ms;render()}
function clockAction(a,v){
 if(a==='clock')clockTab=v;
 if(a==='custom')return show('自定倒计时','<div class="pair">'+field('分','m',0,'number','required min="0" max="720"')+field('秒','s',30,'number','required min="0" max="59"')+'</div>'+submit('确定'),'duration');
 if(a==='dur')setDuration(+v*60000);
 if(a==='timerReset')setDuration(timer.total);
 if(a==='timerStart'){
 if(timer.end){timer.ms=Math.max(0,timer.end-Date.now());timer.end=0}
 else{try{sound=sound||new AudioContext();sound.resume()}catch{}timer.end=Date.now()+(timer.ms||timer.total)}
 }
 if(a==='swStart'){if(watch.start){watch.ms=elapsed();watch.start=0}else watch.start=Date.now()}
 if(a==='swReset'){watch.start=watch.ms=0;watch.laps=[]}
 if(a==='lap'&&watch.start)watch.laps.push(elapsed());render()
}
