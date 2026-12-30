const q=s=>document.querySelector(s),grid=q('.grid'),input=q('input'),owner=q('#owner'),level=q('#level'),dialog=q('dialog'),buttons=[...document.querySelectorAll('[data-type]')];
let type=new URLSearchParams(location.search).get('type');
if(!buttons.some(b=>b.dataset.type===type))type='all';
const chars=catalog.filter(x=>!x.level),potions=catalog.filter(x=>x.level).sort((a,b)=>a.owner.localeCompare(b.owner)||a.level-b.level);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function owners(){
 const old=owner.value;owner.length=1;
 for(const c of chars)if(type!=='potions'||potions.some(p=>p.owner===c.name))owner.add(new Option(c.name,c.name));
 owner.value=old;if(owner.selectedIndex<0)owner.value='';
}
function render(){
 buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.type===type));
 level.hidden=type==='characters';
 const term=input.value.trim().toLowerCase().replaceAll('’',"'");
 const items=(type==='characters'?chars:type==='potions'?potions:[...chars,...potions]).filter(x=>
 (!owner.value||owner.value===x.owner)&&(!level.value||+level.value===x.level)&&
 [x.name,x.owner,x.effect,x.level?'DOT-X Magical Potion Level '+x.level:'Cyber City character',x.token].join(' ').toLowerCase().replaceAll('’',"'").includes(term));
 q('#count').innerHTML=(items.length?items.length+(items.length===1?' item':' items'):'No matching items')+((input.value||owner.value||level.value)?'<button class="clear">Reset filters</button>':'');
 if(q('.clear'))q('.clear').onclick=()=>choose('all');
 grid.innerHTML=items.map((x,i)=>'<button class="tile" data-key="'+x.key+'"><img loading="'+(i<4?'eager':'lazy')+'" decoding="async" src="art/'+x.art+'" alt=""><span class="info"><small>'+(x.level?'Potion · Level '+x.level:'Character')+'</small><strong>'+esc(x.name)+'</strong><span class="sub">'+esc(x.level?x.owner:x.effect)+'</span></span></button>').join('');
}
function choose(t){type=t;input.value=owner.value=level.value='';history.replaceState(null,'','?type='+type);owners();render()}
buttons.forEach(b=>b.onclick=()=>choose(b.dataset.type));
input.oninput=owner.onchange=render;level.onchange=()=>{if(level.value){type='potions';owners()}render()};
function show(x){
 const related=x.level?chars.filter(c=>c.name===x.owner):potions.filter(p=>p.owner===x.name);
 q('section').innerHTML='<div class="sheet"><img src="art/'+x.art+'" alt="'+esc(x.name)+'"><div class="details"><small>'+(x.level?'DOT-X · Level '+x.level:'Cyber City · Character')+'</small><h2 id="name">'+esc(x.name)+'</h2><p>'+esc(x.level?x.owner+' · '+x.effect:x.effect)+'</p>'+
 (x.note?'<p>'+esc(x.note)+'</p>':'')+
 (related.length?'<h3>'+(x.level?'Character':'Potion cards')+'</h3>':'')+related.map(y=>'<button class="related" data-key="'+y.key+'">'+(y.level?'Level '+y.level+' · ':'')+esc(y.name)+'</button>').join('')+
 '<details><summary>Original traits and Ethereum token</summary>'+x.traits.map(([k,v])=>'<div>'+esc(k)+' · '+esc(v)+'</div>').join('')+'<div>Contract · '+esc(x.contract)+'</div><div>Token ID · '+esc(x.token)+'</div></details>'+
 '<p class="sub">Contact BMverse to confirm availability and pricing.</p><a class="action" href="mailto:ceo@bmverse.io?subject='+encodeURIComponent('ANTVERSE availability — '+x.name)+'&amp;body='+encodeURIComponent('Please confirm availability and price for '+x.name+' (Ethereum token '+x.token+').')+'">Ask about availability</a><br><a class="related" href="/dex/market/">Open BMverse DEX</a></div></div>';
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;q('.close').focus({preventScroll:true})
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-key]');if(button)show(catalog.find(x=>x.key===button.dataset.key));if(e.target===dialog||e.target===q('.close'))dialog.close()});
owners();render()
