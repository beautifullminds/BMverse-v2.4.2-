const q=s=>document.querySelector(s), grid=q('.grid'), input=q('input'), owner=q('#owner'), level=q('#level'), dialog=q('dialog'), buttons=[...document.querySelectorAll('[data-type]')];
const chars=catalog.filter(x=>!x.level),potions=catalog.filter(x=>x.level).sort((a,b)=>a.owner.localeCompare(b.owner)||a.level-b.level);
const versions=['starter','ascension'], versionLabel={starter:'Starter',ascension:'Ascension'};
const legacyFilters={galaxy:'Galaxy',jewels:'BMJewels',music:'Music',other:['Epic','Potion']};
const validTypes=new Set(buttons.map(b=>b.dataset.type));
let type=new URLSearchParams(location.search).get('type');if(!validTypes.has(type))type='all';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const isLegacy=x=>x.kind==='legacy';
const label=(x,e)=>isLegacy(x)?(x.category==='Galaxy'?'BM Galaxy · preview':x.category==='BMJewels'?'BMJewels':x.category==='Music'?'Music identity':x.category==='Epic'?'Epic asset · preview':'Legacy asset'):x.level?'Potion · Level '+x.level:e==='ascension'?'Colony Ascension':x.key==='chinmoy'?'Starter · provisional':'Original Starter';
const imageFor=(x,e)=>isLegacy(x)?x.image:'art/'+(e==='ascension'&&!x.level?'ascension/':'')+x.art+(e==='starter'?'?v=original-20261231':'');
const media=(x,e,i=4,detail=false)=>{
 const src=imageFor(x,e);
 return src?'<img loading="'+(detail||i<4?'eager':'lazy')+'" decoding="async" src="'+esc(src)+'" alt="'+(detail?esc(x.name):'')+'">':'<span class="art-placeholder">Artwork not available</span>';
};
const oldPrice=x=>isLegacy(x)?x.price!=null?x:null:legacyPrices[x.key];
function priceNote(x){const p=oldPrice(x);return p?'<div class="legacy-price"><strong>Previous catalog reference: '+Number(p.price).toLocaleString('en-US')+' '+esc(p.currency)+'</strong><span>Historical catalog amount only; no verified live listing or mint price.</span></div>':''}
function owners(){
 const old=owner.value;owner.length=1;
 for(const c of chars)if(type!=='potions'||potions.some(p=>p.owner===c.name))owner.add(new Option(c.name,c.name));
 owner.value=old;if(owner.selectedIndex<0)owner.value='';
}
function selections(){
 if(type==='potions')return potions.map(x=>({x,edition:''}));
 if(type in legacyFilters){const categories=[legacyFilters[type]].flat();return legacyCatalog.filter(x=>categories.includes(x.category)).map(x=>({x,edition:''}));}
 const chosen=versions.includes(type)?[type]:versions;
 const characterDesigns=chars.flatMap(x=>chosen.map(edition=>({x,edition})));
 return type==='all'?[...characterDesigns,...potions.map(x=>({x,edition:''})),...legacyCatalog.map(x=>({x,edition:''}))]:characterDesigns;
}
function syncUrl(){history.replaceState(null,'',type==='all'?'/antverse/market/':'/antverse/market/?type='+encodeURIComponent(type))}
function render(){
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===type)));
 level.hidden=type!=='all'&&type!=='potions';owner.hidden=type in legacyFilters;
 q('#galaxy-overview').hidden=type!=='galaxy';
 grid.dataset.paired=String(type==='characters'||type==='all');
 const term=input.value.trim().toLowerCase().replaceAll('’',"'");
 const items=selections().filter(({x,edition})=>
 (!owner.value||owner.value===x.owner)&&(!level.value||+level.value===x.level)&&
 [x.name,x.owner,x.effect,label(x,edition),x.category,x.token,x.id].join(' ').toLowerCase().replaceAll('’',"'").includes(term));
 const unique=new Set(items.map(({x})=>x.key)).size;
 const n=items.length;
 let count=n?n+(type==='potions'?' potion'+(n===1?'':'s'):type in legacyFilters?' catalog item'+(n===1?'':'s'):' artwork'+(n===1?'':'s')):'No matching items';
 if(unique!==n)count+=' · '+unique+' catalog items';
 q('#count').innerHTML=count+((input.value||owner.value||level.value)?'<button class="clear">Reset filters</button>':'');
 if(q('.clear'))q('.clear').onclick=()=>choose(type);
 grid.innerHTML=items.map(({x,edition},i)=>'<button class="tile" data-key="'+esc(x.key)+'" data-edition="'+edition+'"><div class="tile-art">'+media(x,edition,i)+'</div><span class="info"><small class="edition-label '+edition+'">'+esc(label(x,edition))+'</small><strong>'+esc(x.name)+'</strong><span class="sub">'+esc(isLegacy(x)?(x.image?'Legacy catalog':'Artwork pending'):x.level?x.owner:x.effect)+'</span></span></button>').join('');
}
function choose(t){type=t;input.value=owner.value=level.value='';syncUrl();owners();render()}
buttons.forEach(b=>b.onclick=()=>choose(b.dataset.type));
input.oninput=owner.onchange=render;level.onchange=()=>{if(level.value){type='potions';syncUrl();owners()}render()};
function show(x,requestedEdition,fromSwitch=false){
 if(!x)return;
 const edition=isLegacy(x)||x.level?'':requestedEdition==='starter'?'starter':'ascension';
 const related=isLegacy(x)?[]:x.level?chars.filter(c=>c.name===x.owner):potions.filter(p=>p.owner===x.name);
 const switcher=isLegacy(x)||x.level?'':'<div class="edition-switch" role="group" aria-label="Character artwork version">'+versions.map(v=>'<button data-key="'+x.key+'" data-edition="'+v+'" data-switch="true" aria-pressed="'+(v===edition)+'">'+versionLabel[v]+'</button>').join('')+'</div><p class="sub edition-note">'+(x.key==='chinmoy'&&edition==='starter'?'Original Starter artwork not yet supplied. Showing the previous Cyber City design temporarily.':'Same character and original NFT metadata, two artwork editions.')+'</p>';
 const info=isLegacy(x)?'<p>'+esc(x.category==='Galaxy'?'Original BM Galaxy project artwork from the previous marketplace catalog. The token identity and availability have not been verified.':x.category==='Music'?'Original music identity catalog record. No audio is provided here.':'Preserved from the previous BMverse marketplace catalog. Availability is not verified.')+'</p>':
 '<p>'+esc(x.level?x.owner+' · '+x.effect:x.effect)+'</p>'+switcher+(x.note?'<p>'+esc(x.note)+'</p>':'')+(related.length?'<h3>'+(x.level?'Character':'Potion cards')+'</h3>':'')+related.map(y=>'<button class="related" data-key="'+y.key+'">'+(y.level?'Level '+y.level+' · ':'')+esc(y.name)+'</button>').join('');
 const metadata=isLegacy(x)?(x.id?'<details><summary>Legacy catalog record</summary><div>Catalog ID · '+esc(x.id)+'</div><div>Collection · '+esc(x.category)+'</div></details>':''):'<details><summary>Original traits and Ethereum token</summary>'+x.traits.map(([k,v])=>'<div>'+esc(k)+' · '+esc(v)+'</div>').join('')+'<div>Contract · '+esc(x.contract)+'</div><div>Token ID · '+esc(x.token)+'</div></details>';
 const external=isLegacy(x)&&x.url?'<a class="related" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Original collection reference ↗</a>':'';
 const tokenNote=x.token?' (Ethereum token '+x.token+')':'';
 q('dialog section').innerHTML='<div class="sheet"><div class="detail-art">'+media(x,edition,0,true)+'</div><div class="details"><small class="edition-label '+edition+'">'+esc(label(x,edition))+'</small><h2 id="name">'+esc(x.name)+'</h2>'+info+metadata+priceNote(x)+'<p class="sub">Contact BMverse to confirm availability and pricing.</p><a class="action" href="mailto:ceo@bmverse.io?subject='+encodeURIComponent('ANTVERSE availability — '+x.name)+'&amp;body='+encodeURIComponent('Please confirm availability and price for '+x.name+tokenNote+'.')+'">Ask about availability</a>'+external+'<br><a class="related" href="/dex/">Open BMverse DEX</a></div></div>';
 if(!dialog.open)dialog.showModal();
 if(fromSwitch)q('.edition-switch [aria-pressed="true"]').focus({preventScroll:true});else{dialog.scrollTop=0;q('.close').focus({preventScroll:true})}
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-key]');if(button)show([...catalog,...legacyCatalog].find(x=>x.key===button.dataset.key),button.dataset.edition,button.dataset.switch==='true');if(e.target===dialog||e.target===q('.close'))dialog.close()});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&e.target.closest('.tile-art,.detail-art')){const fallback=document.createElement('span');fallback.className='art-placeholder';fallback.textContent='Artwork unavailable';e.target.replaceWith(fallback)}},true);
owners();render();
