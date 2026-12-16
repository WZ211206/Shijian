"""Rebuild the compact table of lunations & solar term dates with sxtwl 2.0.7."""
import datetime,json,sxtwl
from pathlib import Path
new_moons=[]
terms=[]
a=datetime.date(1899,11,1)
for i in range((datetime.date(2102,2,1)-a).days):
 d=a+datetime.timedelta(days=i)
 x=sxtwl.fromSolar(d.year,d.month,d.day)
 if x.getLunarDay()==1:new_moons.append([i,x.getLunarMonth()*(-1 if x.isLunarLeap() else 1),x.getLunarYear()])
 if x.hasJieQi():terms.append([i,x.getJieQi()])
def encode(a):return json.dumps(a,separators=(',',':'))
Path(__file__).with_name('web').joinpath('almanac.js').write_text('const moons='+encode(new_moons)+',solar=new Map('+encode(terms)+');\n',encoding="utf-8")
