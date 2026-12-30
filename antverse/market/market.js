const q=s=>document.querySelector(s),grid=q('.grid'),input=q('input'),owner=q('#owner'),level=q('#level'),dialog=q('dialog'),buttons=[...document.querySelectorAll('[data-type]')];
let type=new URLSearchParams(location.search).get('type');
if(!buttons.some(b=>b.dataset.type===type))type='all';
const chars=catalog.filter(x=>!x.level),potions=catalog.filter(x=>x.level).sort((a,b)=>a.owner.localeCompare(b.owner)||a.level-b.level);
const versions=['starter','ascension'];
const versionLabel={starter:'Starter',ascension:'Ascension'};
const fullLabel={starter:'Starter character',ascension:'Colony Ascension'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const imageFor=(x,edition)=>'art/'+(edition==='ascension'&&!x.level?'ascension/':'')+x.art;
function owners(){
 const old=owner.value;owner.length=1;
 for(const c of chars)if(type!=='potions'||potions.some(p=>p.owner===c.name))owner.add(new Option(c.name,c.name));
 owner.value=old;if(owner.selectedIndex<0)owner.value='';
}
function selections(){
 if(type==='potions')return potions.map(x=>({x,edition:''}));
 const chosen=versions.includes(type)?[type]:versions;
 const characterDesigns=chars.flatMap(x=>chosen.map(edition=>({x,edition})));
 return type==='all'?[...characterDesigns,...potions.map(x=>({x,edition:''}))]:characterDesigns;
}
function syncUrl(){history.replaceState(null,'','?type='+encodeURIComponent(type))}
function render(){
 buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.type===type));
 level.hidden=type!=='all'&&type!=='potions';
 grid.dataset.paired=String(type==='characters'||type==='all');
 const term=input.value.trim().toLowerCase().replaceAll('’',"'");
 const items=selections().filter(({x,edition})=>
 (!owner.value||owner.value===x.owner)&&(!level.value||+level.value===x.level)&&
 [x.name,x.owner,x.effect,x.level?'DOT-X Magical Potion Level '+x.level:fullLabel[edition],x.token].join(' ').toLowerCase().replaceAll('’',"'").includes(term));
 const unique=new Set(items.map(({x})=>x.key)).size;
 let count=items.length?items.length+(type==='potions'?' potion'+(items.length===1?'':'s'):' artwork'+(items.length===1?'':'s')):'No matching artworks';
 if(unique!==items.length)count+=' · '+unique+' catalog items';
 q('#count').innerHTML=count+((input.value||owner.value||level.value)?'<button class="clear">Reset filters</button>':'');
 if(q('.clear'))q('.clear').onclick=()=>choose(type);
 grid.innerHTML=items.map(({x,edition},i)=>'<button class="tile" data-key="'+x.key+'" data-edition="'+edition+'"><img loading="'+(i<4?'eager':'lazy')+'" decoding="async" src="'+imageFor(x,edition)+'" alt=""><span class="info"><small class="edition-label '+edition+'">'+(x.level?'Potion · Level '+x.level:fullLabel[edition])+'</small><strong>'+esc(x.name)+'</strong><span class="sub">'+esc(x.level?x.owner:x.effect)+'</span></span></button>').join('');
}
function choose(t){type=t;input.value=owner.value=level.value='';syncUrl();owners();render()}
buttons.forEach(b=>b.onclick=()=>choose(b.dataset.type));
input.oninput=owner.onchange=render;level.onchange=()=>{if(level.value){type='potions';syncUrl();owners()}render()};
function show(x,requestedEdition,fromSwitch=false){
 if(!x)return;
 const edition=x.level?'':requestedEdition==='starter'?'starter':'ascension';
 const related=x.level?chars.filter(c=>c.name===x.owner):potions.filter(p=>p.owner===x.name);
 const switcher=x.level?'':'<div class="edition-switch" role="group" aria-label="Character artwork version">'+versions.map(v=>'<button data-key="'+x.key+'" data-edition="'+v+'" data-switch="true" aria-pressed="'+(v===edition)+'">'+versionLabel[v]+'</button>').join('')+'</div><p class="sub edition-note">Same character and original NFT metadata, two artwork editions.</p>';
 q('section').innerHTML='<div class="sheet"><img src="'+imageFor(x,edition)+'" alt="'+esc(x.name)+(edition?' — '+fullLabel[edition]:'')+'"><div class="details"><small class="edition-label '+edition+'">'+(x.level?'DOT-X · Level '+x.level:fullLabel[edition])+'</small><h2 id="name">'+esc(x.name)+'</h2><p>'+esc(x.level?x.owner+' · '+x.effect:x.effect)+'</p>'+switcher+
 (x.note?'<p>'+esc(x.note)+'</p>':'')+
 (related.length?'<h3>'+(x.level?'Character':'Potion cards')+'</h3>':'')+related.map(y=>'<button class="related" data-key="'+y.key+'">'+(y.level?'Level '+y.level+' · ':'')+esc(y.name)+'</button>').join('')+
 '<details><summary>Original traits and Ethereum token</summary>'+x.traits.map(([k,v])=>'<div>'+esc(k)+' · '+esc(v)+'</div>').join('')+'<div>Contract · '+esc(x.contract)+'</div><div>Token ID · '+esc(x.token)+'</div></details>'+
 '<p class="sub">Contact BMverse to confirm availability and pricing.</p><a class="action" href="mailto:ceo@bmverse.io?subject='+encodeURIComponent('ANTVERSE availability — '+x.name)+'&amp;body='+encodeURIComponent('Please confirm availability and price for '+x.name+' (Ethereum token '+x.token+').')+'">Ask about availability</a><br><a class="related" href="/dex/market/">Open BMverse DEX</a></div></div>';
 if(!dialog.open)dialog.showModal();
 if(fromSwitch){q('.edition-switch [aria-pressed="true"]').focus({preventScroll:true})}else{dialog.scrollTop=0;q('.close').focus({preventScroll:true})}
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-key]');
 if(button)show(catalog.find(x=>x.key===button.dataset.key),button.dataset.edition,button.dataset.switch==='true');
 if(e.target===dialog||e.target===q('.close'))dialog.close()
});
owners();render();
