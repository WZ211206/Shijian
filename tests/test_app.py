"""Browser regressions and optional captures. Test phrases are fictional."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import json,os,shutil
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_bytes()
if (root/'dist/Shijian.apk').exists():
 assert ZipFile(root/'dist/Shijian.apk').read('assets/index.html')==html
out=os.getenv('CAPTURES')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2 if out else 1,locale='zh-CN',reduced_motion='reduce')
 p.set_default_timeout(7000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://shijian.invalid/',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
 p.goto('https://shijian.invalid/')
 ev=p.evaluate
 def shot(name):
  if out and not (Path(out)/(name+'.png')).exists():
   p.wait_for_timeout(170)
   p.screenshot(path=str(Path(out)/(name+'.png')))
 def click(a):p.locator('[data-a="'+a+'"]:visible').first.click()
 def fill(**d):
  for k,v in d.items():p.locator(('#form ' if ev('sheet.open') else '')+'[name="'+k+'"]:visible').first.fill(v)
 def idle():
  for j in range(200):
   if ev('!busy'):return
   p.wait_for_timeout(50)
  raise RuntimeError('busy')
 def save():
  p.click(('#form ' if ev('sheet.open') else '')+'button[type=submit]:visible');idle()
 def go(a):click('go:'+a)
 def clean():ev("document.querySelector('#toast').hidden=true")
 def msg(t):
  assert t in p.inner_text('#toast'),p.inner_text('#toast')
 assert ev('lunar("2024-02-10").holiday')=='春节'
 assert ev('lunar("2025-10-06").holiday')=='中秋'
 assert ev('lunar("2026-12-22").holiday')=='冬至'
 shot('home')
 click('mode:week');assert p.locator('.dates button').count()==7
 click('mode:year');assert p.locator('.mini').count()==12
 click('today');click('move:1');click('move:-1');click('today')
 click('task');fill(title='去湖边收集一场日落',time='17:40')
 p.select_option('[name=repeat]','weekly');shot('add');save()
 assert ev('tasksAt(shift(today(),7)).length')==1
 click('task');fill(title='给春天的自己写封信',time='21:00');save()
 p.click('[data-a^="done:"]:visible');assert ev('state.tasks[1].done.length')==1
 clean();shot('plan')
 print('calendar passed')
 click('scene');shot('themes');click('pick:1');shot('snow')
 click('scene');click('pick:0')
 p.set_viewport_size({'width':1380,'height':955});shot('desktop')
 p.set_viewport_size({'width':390,'height':844})
 go('diary');shot('gate');click('setup')
 password='测试•海风归来';rescue='记忆里小白和那年冬天'
 click('showPass:rescue');assert p.get_attribute('[name=rescue]','type')=='text'
 click('showPass:rescue');assert p.get_attribute('[name=rescue]','type')=='password'
 fill(**{'pass':password,'again':password,'rescue':rescue,'confirm':rescue});shot('password');save()
 assert ev('unlocked()'),(p.inner_text('#toast'),errors)
 click('entry');fill(title='把黄昏夹进书里',text='湖边的风很轻。今天没赶上最后一班船，却等到了整座山慢慢变成橘色。\n\n有些错过，原来也是礼物。')
 p.select_option('[name=mood]','开心')
 clean();shot('write2');save();assert ev('entries.length')==1;clean();shot('recorded')
 click('entry');fill(title='窗台上的薄荷',text='新长出了两片叶子。',date=ev('shift(today(),-3)'));save()
 clean();shot('entries')
 for scope in ('all','date','one'):
  click('journalTxt')
  p.select_option('[name=scope]',scope)
  if scope=='date':fill(**{'from':ev('today()')})
  p.check('[name=ok]')
  if scope=='all':shot('txt')
  with p.expect_download() as fd:save()
  raw=fd.value.path().read_bytes()
  text=raw.decode('utf-8-sig')
  assert raw.startswith(b'\xef\xbb\xbf') and b'\r\n' in raw and '开心' in text and '整座山慢慢' in text
  assert ('两片叶子' in text)==(scope=='all')
  assert password not in text and rescue not in text
  if scope=='all':
   assert text.index('两片叶子')<text.index('整座山慢慢')
   if out:(Path(out)/'diary.txt').write_bytes(raw)
 print('TXT export passed all three scopes')
 click('lock');shot('locked');assert not p.locator('[data-a=journalTxt]').count()
 blob=ev('localStorage.getItem(keyName)')
 for t in ('把黄昏夹进书里','整座山慢慢',password,rescue,'开心'):assert t not in blob
 assert '整座山慢慢' not in p.content()
 for i in range(3):
  fill(**{'pass':'wrong'});save();assert not ev('unlocked()')
 click('recover');clean();shot('recover')
 fill(**{'pass':'wrong'});save();assert ev('dialogType')=='recover'
 fill(**{'pass':rescue});save();assert ev('dialogType')=='reset'
 new='另一片大海123';fill(**{'pass':new,'again':new});save()
 assert ev('entries.length')==2
 go('note');assert not ev('unlocked()')
 for name,body,c in [('下一次出发','带一台胶片相机，去看冬天的海。',2),('周末的书单','《山茶文具店》\n《海边的卡夫卡》',4),('清晨的小计划','把手机放下，留十分钟给窗外。',0)]:
  click('editNote');fill(title=name,text=body);p.click('.colors label:nth-child(%d)'%(c+1));save()
 p.click('[data-a^="pin:"]');clean();shot('notes')
 go('days')
 for name,offset,c in [('第一次远行',-136,2),('出发去看海',27,0)]:
  click('ann');fill(title=name,date=ev('shift(today(),'+str(offset)+')'));p.click('.colors label:nth-child(%d)'%(c+1));save()
 clean();shot('days')
 go('clock');shot('clock');click('clock:timer');click('timerStart');p.wait_for_timeout(1100);shot('timer');click('timerStart');assert ev('timer.ms<1500000')
 click('custom');fill(m='0',s='1');save();click('timerStart');p.wait_for_timeout(2250)
 assert ev('state.focus===1');click('clock:watch');click('swStart');p.wait_for_timeout(250);click('lap');click('swStart');assert ev('watch.laps[0]>0')
 print('encryption, notes, anniversaries and timers passed')
 go('calendar');click('scene');click('pick:3');click('theme');clean();shot('night')
 click('settings')
 with p.expect_download() as f:click('backup')
 data=f.value.path().read_text()
 with p.expect_download() as f:click('ics')
 assert 'RRULE:FREQ=WEEKLY' in f.value.path().read_text()
 assert '整座山慢慢' not in data and json.loads(data)['vault']
 ev('localStorage.clear()');p.reload();ev('s=>readBackup(s)',data)
 fill(**{'pass':new});save();assert ev('state.tasks.length===2')
 go('diary');fill(**{'pass':password});save();assert not ev('unlocked()')
 fill(**{'pass':new});save();assert ev('entries[0].title')=='把黄昏夹进书里'
 click('entry');fill(text='只存一半的加密草稿');p.wait_for_timeout(250)
 assert ev('!!state.vault.draft') and '只存一半的加密草稿' not in ev('localStorage.getItem(keyName)')
 ev('window.lockPrivate()');assert not ev('unlocked()')
 fill(**{'pass':new});save();click('resumeDraft');idle()
 assert p.input_value('[name=text]')=='只存一半的加密草稿'
 click('close');click('discardDraft');click('forgetDraft');click('lock')
 click('search');p.fill('#q','整座山慢慢');assert '没有找到' in p.inner_text('#found');click('close')
 for width in [320,360,390,768,820,1024,1500]:
  p.set_viewport_size({'width':width,'height':820})
  for tab in ['calendar','diary','note','days','clock']:
   go(tab);assert ev('document.documentElement.scrollWidth<=innerWidth'),(width,tab)
 assert not errors,errors
 print('backup/restore, password rotation, locking, search, responsive layout passed')
 b.close()
