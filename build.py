from pathlib import Path
root=Path(__file__).resolve().parent
def read(n):
 return (root/'web'/n).read_text('utf-8')
html=read('base.html').replace('/*STYLE*/',read('style.css')).replace('/*BUNDLE*/','\n'.join(read(n+'.js') for n in ['art','almanac','core','calendar','journal','notes','clock','events']))
(root/'index.html').write_text(html,'utf-8')
