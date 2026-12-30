const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const menu=q('#menu'),nav=q('#nav');
function toggle(open){nav.classList.toggle('visible',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'Close':'Menu'}
menu.onclick=()=>toggle(!nav.classList.contains('visible'));
document.addEventListener('click',e=>{if(e.target!==menu)toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('visible')){toggle(false);menu.focus()}});
const tabs=all('.switch button'),panels=all('.scene');
tabs.forEach((tab,i)=>tab.onclick=()=>panels.forEach((el,j)=>{
 el.inert=i!==j;el.classList.toggle('on',i===j);tabs[j].setAttribute('aria-pressed',i===j)
}));
const networks=[['BNB Chain · BEP20','BNB','binancecoin','bnb'],['Solana','SOL','solana','solana'],['TON','TON','the-open-network','toncoin']];
for(const [network,symbol,id,slug] of networks){
 q('.quotes').insertAdjacentHTML('beforeend','<div class="quote"><h3>'+network+'</h3>'+symbol+' / USD benchmark<b data-coin="'+id+'">See chart</b><div id="chart-'+id+'"></div><p>ANTv · Awaiting a verified pair</p><a href="https://www.coingecko.com/en/coins/'+slug+'">View '+symbol+' chart</a></div>')
}
const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:4});
async function refresh(){
 const ids=all('[data-coin]').map(x=>x.dataset.coin);
 try{
 const response=await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&sparkline=true&ids='+ids.join(','),{signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw Error();
 let times=[];
 for(const item of await response.json()){
 if(!ids.includes(item.id)||!Number.isFinite(item.current_price)||!Number.isFinite(Date.parse(item.last_updated)))continue;
 times.push(Date.parse(item.last_updated));
 const el=q('[data-coin="'+item.id+'"]');el.textContent=currency.format(item.current_price);el.title=item.last_updated;
 const chart=q('#chart-'+item.id),p=item.sparkline_in_7d?.price;
 if(!chart||!Array.isArray(p)||p.length<2||!p.every(Number.isFinite))continue;
 const min=Math.min(...p),range=Math.max(...p)-min||1;
 chart.innerHTML='<svg viewBox="0 0 300 80" role="img" aria-label="Seven-day price trend"><polyline fill="none" stroke="currentColor" stroke-width="2" points="'+p.map((y,i)=>[i*300/(p.length-1),77-74*(y-min)/range].join(',')).join(' ')+'"/></svg>';
 }
 if(!times.length)throw Error();
 q('#stamp').textContent='CoinGecko · Seven-day trends · Oldest quote '+new Date(Math.min(...times)).toLocaleString();
 }catch{q('#stamp').textContent='Live quotes unavailable. Open the benchmark links to check prices on CoinGecko.';all('[data-coin]').forEach(el=>{el.textContent='View chart';el.removeAttribute('title')});all('.quote [id]').forEach(el=>el.replaceChildren())}
}
refresh();setInterval(()=>{if(!document.hidden)refresh()},120000);
