const $=s=>document.querySelector(s),canvas=$('#model'),ctx=canvas.getContext('2d'),sheet=new Image(),motion=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:760px)'),stops=[...document.querySelectorAll('.stop')],dialog=$('dialog');
const scenes=[
['Home','A world by BMverse','Follow Anton Einstein through a universe of characters, worlds and collectibles.',-35,400,1,'Your guide',0],
['Characters','The goggles','Meet Anton Einstein, the scientist behind the emerald lenses.',0,202,1.33,'Emerald lenses',-29,'anton','A scientist with a taste for the impossible, Anton studies the energy that lights the city. His twin lenses reveal the fine structure of a jewel and the luminous trails left by an open portal.','Meet Anton'],
['Potions','The vial belt','At Anton’s hip, two glass cylinders carry the glow of his laboratory.',90,429,1.55,'Vial holster',31,'portal','The brass housing protects two fragile vials as Anton crosses the city. Their turquoise light is a visual signature of the potion collection. Look for it again in the trim of his coat.','Inspect the vials'],
['Galaxies','The compass','The gold crest on Anton’s back points beyond the neon skyline.',180,318,1.42,'Compass crest',0,'city','Start above the rooftops of Anton’s home city. Beyond its bridges, the Galaxy collection opens a wider view of the worlds that make up ANTVERSE.','Discover the city'],
['Jewels','The heartstone','A single teal jewel sits at the center of Anton’s coat.',360,293,1.7,'Heartstone',0,'gem','The heartstone brings together two recurring materials in Anton’s design, luminous crystal and polished gold. Explore the BMJewels collection in the ANTVERSE marketplace.','View BMJewels']
];
let active=-1,rows,frame=0,last=-1,px=0,py=0,sheetRequested=false;
const dots=scenes.map((s,i)=>{let b=document.createElement('button');b.innerHTML='<i></i>';b.ariaLabel=s[0];b.onclick=()=>go(i);$('.rail').append(b);return b});
for(let i=0;i<62;i++){let star=document.createElement('i');star.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;opacity:'+Math.random()*.8+';animation-delay:-'+Math.random()*6+'s';$('#stars').append(star)}
function go(i){dialog.close();scrollTo({top:stops[i].offsetTop,behavior:motion.matches?'instant':'smooth'})}
$('#next').onclick=()=>go((active+1)%5);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#menu').onclick=()=>{$('section').innerHTML='<div id="content"><nav>'+scenes.map((s,i)=>'<button onclick="go('+i+')">'+s[0]+'</button>').join('')+'</nav><a href="/antverse/market/">Marketplace</a><a href="https://t.me/antverse_bot">Telegram game</a></div>';dialog.showModal()};
$('#pin').onclick=$('#more').onclick=()=>{let s=scenes[active];if(!active)return;$('section').innerHTML=(active===2?'<img alt="" src="market/art/candle-of-magic-speech.webp">':'<picture><source srcset="'+s[8]+'.webp" type="image/webp"><img alt="" src="'+s[8]+'.png"></picture>')+'<div id="content"><h2>'+s[0]+'</h2><p>'+s[9]+'</p><a href="'+['/antverse/market/','/antverse/market/?type=characters','/antverse/market/?type=potions','https://bmverse.io/antverse/market/','https://bmverse.io/antverse/market/?type=jewels'][active]+'">Open marketplace</a><button onclick="go('+(active+1)%5+')">'+(scenes[active+1]?.[0]||'Back to start')+'</button></div>';dialog.showModal()};
addEventListener('keydown',e=>{if(dialog.open)return;let d=['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(e.key)?-1:0;if(d){e.preventDefault();go(Math.max(0,Math.min(4,active+d)))}});
// Sample the three orthographic silhouettes into a colored surface, one horizontal slice at a time.
const buffer=document.createElement('canvas'),bc=buffer.getContext('2d');buffer.width=680;buffer.height=941;
sheet.onload=()=>{
 let c=document.createElement('canvas');c.width=1672;c.height=941;let g=c.getContext('2d');g.drawImage(sheet,0,0);let data=g.getImageData(0,0,1672,941).data,pixels=new Uint32Array(data.buffer);
 function span(y,l,r){let a=[];for(let i=l;i<r;i++){let k=(y*1672+i)*4;if(Math.min(data[k],data[k+1],data[k+2])<220)a.push(i)}return a}
 rows=[];
 for(let y=15;y<922;y++){
 let views=[span(y,90,600),span(y,678,990),span(y,1060,1580)],row=[];
 for(let v=0;v<4;v++){
 let a=views[v===3?1:v],b=views[v%2?0:1];if(!a.length||!b.length)continue;
 let center=[346,827,1323,827][v],middle=(a[0]+a.at(-1))/2,radius=(a.at(-1)-a[0]+1)/2,depth=(b.at(-1)-b[0]+1)/2,shift=(b[0]+b.at(-1))/2-(v%2?346:827);
 let l=0;while(l<a.length){let r=l;while(r+1<a.length&&a[r+1]-a[r]<5)r++;
 for(let j=l;j<=r;j++){
 let x=a[j]-center,u=(a[j]-middle)/radius,h=Math.sqrt(Math.max(0,1-u*u)),z=depth*h;
 if(!(v%2)&&y>290&&y<585&&Math.abs(x)>90&&r-l<91)z=32*Math.sqrt(1-Math.pow((2*j-l-r)/(1+r-l),2));
 let X=v%2?shift+(v===1?-z:z):v===0?x:-x,Z=v%2?x:shift+(v===0?z:-z);
 row.push(X,Z,pixels[y*1672+a[j]],v)
 }l=r+1}
 }rows[y]=new Float64Array(row)
 }
 last=-1;update()
};
// Fetch the pixel-identical lossless WebP after the hero, or immediately when the tour starts.
sheet.decoding='async';
sheet.onerror=()=>{if(sheet.src.endsWith('/sheet.webp'))sheet.src='sheet.png'};
function requestModel(){if(!sheetRequested){sheetRequested=true;sheet.src='sheet.webp'}}
function warmModel(){if('requestIdleCallback'in window)requestIdleCallback(requestModel,{timeout:1200});else setTimeout(requestModel,100)}
if(document.readyState==='complete')warmModel();else addEventListener('load',warmModel,{once:true});
let bitmap=bc.createImageData(680,941),out=new Uint32Array(bitmap.data.buffer),depths=new Float32Array(680);
function turn(deg){
 let rad=deg*Math.PI/180,s=Math.sin(rad),c=Math.cos(rad),weights=[c,s,-c,-s];out.fill(0);
 for(let y=15;y<922;y++){
 let a=rows[y];depths.fill(-999);
 for(let j=0;j<a.length;j+=4){
 let w=weights[a[j+3]];if(w<.01)continue;
 let x=a[j],z=a[j+1],u=Math.round(340+x*c+z*s),d=z*c-x*s+190*w;
 if(d>depths[u]){out[y*680+u]=a[j+2];depths[u]=d}
 }
 let prev=-1;for(let x=20;x<660;x++){if(depths[x]>-990){if(prev>0&&x-prev<12)for(let k=prev+1;k<x;k++)out[y*680+k]=out[y*680+(k-prev<x-k?prev:x)];prev=x}}
 }
 bc.putImageData(bitmap,0,0)
}
function update(){
 frame=0;let t=Math.max(0,Math.min(4,scrollY/stops[1].offsetTop)),i=Math.min(3,Math.floor(t)),u=t-i;u=Math.min(1,Math.max(0,(u-.16)/.68));u=u*u*(3-2*u);if(motion.matches)u=Math.round(u);
 let n=i+Math.round(u),a=scenes[i],b=scenes[i+1],mix=k=>a[k]+(b[k]-a[k])*u,s=scenes[n],alpha=rows?(i?1:u):0;
 if(active!==n){active=n;dots.forEach((d,j)=>d.setAttribute('aria-current',j===n));$('#label').textContent=s[1];$('#title').innerHTML=(n?s[0]:'Enter the<br>Antverse')+'<em>.</em>';$('#copy').textContent=s[2];$('#part').textContent=s[6];$('main').classList.toggle('detail',!!n);$('#more').hidden=!n;$('#more').textContent=s[10]||'';$('#hint').textContent=n===4?'Back to start':n?'Scroll to orbit':'Scroll to explore'}
 $('main').style.opacity=.25+.75*Math.abs(2*u-1);$('#art').style.opacity=1-alpha;canvas.style.opacity=alpha;$('#pin').hidden=!n||u>0&&u<1||!rows;
 if(!alpha||!rows)return;
 let w=innerWidth,h=innerHeight,m=mobile.matches,ratio=Math.min(devicePixelRatio,1.75),angle=Math.round(mix(3)),scale=m?Math.min(w/460,h/850)*mix(5):Math.min(w/1230,h/880)*mix(5),cx=w*(m?.5:.72),cy=h*(m?.316:.48),fy=mix(4);
 if(angle!==last){turn(angle);last=angle}
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 ctx.drawImage(buffer,cx-340*scale,cy-fy*scale,680*scale,941*scale);
 if(m){ctx.globalCompositeOperation='destination-out';let grad=ctx.createLinearGradient(0,h*.405,0,h*.58);grad.addColorStop(0,'transparent');grad.addColorStop(1,'black');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'}
 $('#pin').style.left=cx+s[7]*scale+'px';$('#pin').style.top=cy+([0,154,454,274,285][n]-fy)*scale+'px'
}
function schedule(){if(scrollY>0)requestModel();if(!frame)frame=requestAnimationFrame(update)}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
addEventListener('pointermove',e=>{if(motion.matches||mobile.matches)return;px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;$('#stars').style.transform='translate('+px*48+'px,'+py*40+'px)';$('#art').style.transform='scale(1.025) translate('+px*1.8+'%,'+py*1.8+'%)'});
if(scrollY>0)requestModel();
update();
