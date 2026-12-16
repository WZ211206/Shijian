const logo=`<svg viewBox="0 0 100 100" class="logo" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" rx="27" fill="#153f39"/><circle cx="63" cy="31" r="13" fill="#ffb76d"/><path d="M19 33Q38 34 48 46L48 79Q35 68 19 68ZM54 48Q71 39 82 39V69Q66 70 54 79Z" fill="#fcf3dd"/><path d="M19 50Q31 49 48 62M54 65Q64 54 82 53" fill="none" stroke="#153f39" stroke-width="4"/></svg>`;
const paths={
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h.3M8 17h1m3 0h1',
 diary:'M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4Q17 3 12 6v15',
 note:'M5 3h14q2 0 2 2v10l-6 6H5q-2 0-2-2V5q0-2 2-2M15 21v-4q0-2 2-2h4M7 8h10M7 12h6',
 days:'M12 21C8 18 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-6 10-10 13Z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 plus:'M12 5v14M5 12h14',x:'M6 6l12 12M18 6 6 18',next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',down:'M5 9l7 7 7-7',
 gear:'M10 2h4l.7 2.7 2 .9 2.5-1.2 2.2 3.7-2 2v3.8l2 2-2.2 3.7-2.5-1.2-2 .9L14 22h-4l-.7-2.7-2-.9-2.5 1.2-2.2-3.7 2-2v-3.8l-2-2 2.2-3.7 2.5 1.2 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M7 10V7a5 5 0 1 1 10 0v3M12 14v3',
 check:'M4 12l5 5L20 6',pen:'M4 20l4-1L21 6l-3-3L5 16ZM14 7l3 3',
 pin:'M9 3h6l-1 7 4 4H6l4-4ZM12 14v8',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20 15A9 9 0 0 1 9 3a9.6 9.6 0 1 0 11 12Z',hill:'M3 4h18v16H3ZM3 17l6-7 5 5 3-3 4 4M17 8h.1',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',upload:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
 expand:'M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6',star:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',
 repeat:'M3 11V9a3 3 0 0 1 3-3h14l-3-3m3 3-3 3m4 4v2a3 3 0 0 1-3 3H4l3-3m-3 3 3 3',
 play:'M6 4l14 8-14 8Z',pause:'M8 5v14M16 5v14',undo:'M4 5v6h6M4 11a8 8 0 1 1 1.5 6',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'};
const ic=(k,n=20)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const scenes=['落日湖畔','云杉雪境','薄荷山谷','星野长夜'];
const palettes=[
['#90b1b9','#ffca9b','#ffddae','#fff3cb','#c5917e','#887981','#516572','#2b5055','#153d42','#092c33','#6e9296','#315f68','#dda06b'],
['#879fbe','#f3c2be','#ffe9ce','#fff5d8','#a3aac0','#7d8fa8','#52728a','#335577','#1a3b59','#11283c','#8faec1','#537590','#f4f4fe'],
['#73b6c2','#b9ded3','#ffe7ae','#fff7ce','#96bdb4','#78a5a2','#487f82','#256666','#13484a','#0d3337','#65aca9','#337b82','#b7d278'],
['#14284a','#51518a','#cd8296','#fff2ca','#8d6993','#57558b','#42456d','#263a61','#182e4e','#0b1d33','#605a89','#252f56','#ffac81']];
function paint(el,k){
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
 const d=Math.min(2,devicePixelRatio||1),W=300*w/h,scale=h*d/300;
 if(el.dataset.hash===[k,w,h,d].join())return;
 el.dataset.hash=[k,w,h,d].join();el.width=w*d;el.height=h*d;
 const c=el.getContext('2d');c.scale(scale,scale);
 let seed=746+k*20;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const C=palettes[k],sun=W*.673;
 const rect=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)};
 const circle=(x,y,r,a)=>{c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 const poly=(p,a)=>{c.fillStyle=a;c.beginPath();for(let [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()};
 const grad=(a,b,colors)=>{let g=c.createLinearGradient(...a,...b);colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g};
 rect(0,0,W,300,grad([0,0],[0,170],C.slice(0,3)));
 let glow=c.createRadialGradient(sun,93,0,sun,93,160);glow.addColorStop(0,C[3]+'aa');glow.addColorStop(1,C[2]+'00');rect(0,0,W,203,glow);
 if(k===3){for(let j=0;j<170;j++)circle(rand()*W,rand()*145,rand()*1.15,'#fff8deaa')}
 circle(sun,94,31,C[3]);if(k===3)circle(sun+11,84,26,'#726089');
 for(let j=0;j<24;j++){
  let x=W*rand(),y=18+rand()*104,L=28+rand()*120;
  poly([[x-L,y],[x-20,y-2],[x+7,y-4],[x+L,y-1],[x+16,y+1]],k===3?'#ffcfce16':'#fff3cb48')
 }
 function ridge(a,col,z){
  const pts=[[0,205]];let m=0;
  for(let i=0;i<=W+2;i+=1.6){
   let u=Math.min(a.length-1.001,i/W*(a.length-1)),j=Math.floor(u),v=u-j;
   m=m*.82+(rand()-.5)*z;
   pts.push([i,a[j]*(1-v)+a[j+1]*v+m+Math.sin(i*.08)*2])
  }pts.push([W+2,205]);poly(pts,col)
 }
 ridge([105,72,96,81,107,66,105,131,122,151,123,85,109,80],C[4],2.8);
 ridge([128,96,123,119,148,98,130,148,164,141,122,73],C[5],3.1);
 ridge([135,129,84,111,149,164,172,159,143,149,101],C[6],2.5);
 ridge([92,119,138,136,158,167,188,203,187,166,142],C[7],2);
 for(let i=0;i<6;i++){
  let x=sun-72-rand()*W*.17,y=41+rand()*43,t=(i===0?11:4+rand()*5);
  c.strokeStyle=C[8];c.lineWidth=t/5;c.beginPath();c.moveTo(x-t,y-t*.4);c.quadraticCurveTo(x-t*.23,y-t*.44,x,y+t*.24);c.quadraticCurveTo(x+t*.3,y-t*.55,x+t,y-t*.69);c.stroke()
 }
 rect(0,202,W,98,grad([0,202],[0,300],[C[10],C[11]]));
 rect(sun-W*.33,202,W*.66,98,grad([sun-W*.33,202],[sun+W*.33,202],[C[2]+'00',C[2]+'8c',C[2]+'00']));
 for(let i=0;i<510;i++){
  let X=rand()*W,y=202+rand()*97;
  rect(X,y,rand()*45,.4+rand()*.8,rand()>.4?C[3]+'44':C[8]+'32');
  if(i%4===0)rect(sun+(rand()-.5)*(y-146)-10,y,rand()*34,rand()*1.8,C[3]+'ab')
 }
 function pine(x,y,a,col){
  rect(x-a*.012,y-a,a*.024,a,col);
  for(let i=0;i<10;i++){
   let v=.18+i*.076,r=a*(v*.18+.017),b=y-a+v*a;
   poly([[x,b-a*.23],[x-r,b+rand()*a*.043],[x-r*.58,b-a*.016],[x-r*.4,b+a*.03],[x+r*.6,b],[x+r,b+a*.02]],col)
  }
 }
 poly([[W*.685,211],[W*.76,184],[W*.89,177],[W,136],[W,218]],C[8]);
 for(let i=0;i<70;i++){let f=rand();pine(W*(.71+.3*f),204-34*f,10+f*rand()*92,C[8])}
 let x=W*.814,y=197;c.save();c.translate(x,y);let size=Math.min(1,W/640);c.scale(size,size);
 poly([[-53,0],[-53,-34],[4,-34],[30,-62],[61,-34],[61,0]],'#713f32');
 rect(-50,-32,57,32,'#a85c38');for(let j=0;j<6;j++)rect(-50,-31+j*5,57,1,'#62392e');
 rect(-33,-77,9,28,C[9]);poly([[-65,-31],[-37,-64],[31,-64],[5,-31]],C[9]);
 poly([[-65,-31],[-37,-64],[31,-64],[9,-36]],k===1?'#fcf6ec':C[12]);
 poly([[-2,-29],[29,-67],[68,-30],[60,-30],[30,-58],[6,-29]],C[9]);
 for(let i of [-38,-13,31]){rect(i,-25,14,18,'#ffd37a');rect(i+6,-25,2,18,'#844734');rect(i,-18,14,1.7,'#844734')}
 circle(31,-39,5,'#ffce7a');
 for(let i=0;i<7;i++)circle(-30+Math.sin(i)*6-i*2,-83-i*5,3+i,C[3]+'45');
 c.restore();
 poly([[W*.65,224],[W*.79,194],[W*.9,192],[W,164],[W,232]],C[9]);
 for(let i=0;i<20;i++){let f=rand();pine(W*(.899+f*.12),205,40+rand()*112,C[9])}
 pine(W*.92,201,128,C[9]);pine(W*.947,198,159,C[9]);pine(W*.747,208,65,C[8]);
 for(let i=0;i<32;i++)rect(x+(rand()-.5)*53,225+56*rand(),3+rand()*9,rand()*2,'#ffd68399');
 for(let i=0;i<53;i++){let x=W*rand()*.43;pine(x,204,13+rand()*84*(1-x/(W*.43)),C[8])}
 poly([[0,166],[W*.25,192],[W*.48,227],[0,279]],C[8]);
 poly([[0,199],[W*.23,233],[W*.44,299],[0,305]],C[9]);
 poly([[W*.72,300],[W*.9,271],[W,240],[W,300]],C[9]);
 for(let i=0;i<40;i++){let x=rand()**2;pine(x*W*.34,301,50+rand()*153*(1-x),C[9]);pine(W-x*W*.161,310,26+rand()*65*(1-x),C[9])}
 if(k===1)for(let i=0;i<200;i++)circle(rand()*W,rand()*300,rand()*1.75,'#ffffffe0');
 const noise=c.getImageData(0,0,el.width,el.height),pix=noise.data;
 for(let i=0;i<pix.length;i+=4){let v=rand()*13-6;pix[i]+=v;pix[i+1]+=v;pix[i+2]+=v}c.putImageData(noise,0,0)
}
function scenery(){document.querySelectorAll('canvas[data-scene]').forEach(e=>paint(e,+e.dataset.scene))}
let resizeWait;window.addEventListener('resize',()=>{clearTimeout(resizeWait);resizeWait=setTimeout(scenery,100)})
function sparkles(){
 const snow=state.scene===1,night=state.scene===3;
 return '<div class="sky '+(snow?'snow':'')+'">'+Array.from({length:snow?40:20},(_,i)=>{
 let x=2+(i*43%97),y=snow?0:night?(i*37%42):71+(i*11%24);
 return '<i style="left:'+x+'%;top:'+y+'%;animation-delay:-'+((i*37)%14)+'s;animation-duration:'+(snow?6+i%6:2.4+(i%5)*.58)+'s"></i>'
 }).join('')+'</div>'
}
