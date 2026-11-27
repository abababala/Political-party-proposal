(async()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const para=s=>String(s??'').split(/\n+/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('');
const url=u=>/^\s*javascript:/i.test(u||'')?'#':esc(u||'#');
const load=async f=>{try{return await(await fetch(f+'.json',{cache:'no-store'})).json()}catch(e){return null}};
const [S,P,O,N,E,D]=await Promise.all(['settings','people','offices','news','events','documents'].map(load));
const app=$('#app');
if(!S){app.innerHTML='<p class="maint">Could not load settings.json. Check that the file exists in the repo.</p>';return}
const T=S.theme||{},site=S.site||{},root=document.documentElement.style,CV=S.coverage||{};
Object.entries({ink:'--ink',paper:'--paper',alt:'--alt',primary:'--primary',accent:'--accent',rule:'--rule'}).forEach(([k,v])=>T[k]&&root.setProperty(v,T[k]));
if(T.base_size)root.setProperty('--fs',T.base_size+'px');if(T.content_width)root.setProperty('--cw',T.content_width+'px');
if(T.radius!==undefined)root.setProperty('--radius',T.radius+'px');if(T.display_weight)root.setProperty('--dw',T.display_weight);
if(T.display_font)root.setProperty('--df',`'${T.display_font}',sans-serif`);if(T.body_font)root.setProperty('--bf',`'${T.body_font}',serif`);
const W={'Big Shoulders Display':'400;700;900','Oswald':'400;700','Playfair Display':'400;700;900','Fraunces':'400;700;900','Newsreader':'400;700','Source Serif 4':'400;700','Work Sans':'400;700','Inter':'400;700','Lora':'400;700','Libre Franklin':'400;700;900'};
const fam=[T.display_font,T.body_font].filter(Boolean).map(f=>'family='+f.replace(/ /g,'+')+(W[f]?':wght@'+W[f]:''));
if(fam.length)document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fam.join('&')}&display=swap">`);
document.title=site.title||'Party office';
if(site.favicon)document.head.insertAdjacentHTML('beforeend',`<link rel="icon" href="${url(site.favicon)}">`);
document.body.dataset.btn=T.button_style||'solid';if(T.motion===false)document.body.classList.add('nomotion');
if(S.maintenance?.enabled&&!/preview/.test(location.search)){app.innerHTML=`<div class="maint"><div><h1>${esc(site.party)}</h1><p>${esc(S.maintenance.message)}</p></div></div>`;return}

const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean),LG=lines(CV.lgas),LV=lines(CV.levels),LL=CV.lga_label||'LGA';
const opts=(a,ph)=>`<option value="">${esc(ph)}</option>`+a.map(o=>`<option>${esc(o)}</option>`).join('');
const cc=String(site.country_code||'234').replace(/\D/g,'');
const wa=n=>{let d=String(n||'').replace(/\D/g,'');if(!d)return'';if(d[0]==='0')d=cc+d.slice(1);return 'https://wa.me/'+d};
const tel=n=>'tel:'+String(n||'').replace(/[^\d+]/g,'');
const img=(s,a='')=>s?`<img src="${url(s)}" alt="${esc(a)}" loading="lazy">`:`<div class="ph">${esc(a||'Photo')}</div>`;
const btn=b=>`<a class="btn ${b.style==='accent'?'acc':b.style==='outline'?'out':''}" href="${url(b.link)}">${esc(b.label)}</a>`;
const fmt=d=>{const x=new Date(d);return isNaN(x)?esc(d||''):x.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})};
const ics=e=>{const d=new Date(e.date),z=x=>x.toISOString().replace(/[-:]|\.\d{3}/g,'');return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:${z(d)}\nDTEND:${z(new Date(+d+36e5))}\nSUMMARY:${e.title}\nLOCATION:${e.location||''}\nEND:VEVENT\nEND:VCALENDAR`)};
const secs=(S.sections||[]).filter(s=>s.enabled),now=Date.now();

const field=f=>{const n=esc(f.name),l=esc(f.label),r=f.required?' required':'';
 if(f.type==='textarea')return `<label>${l}<textarea name="${n}"${r}></textarea></label>`;
 if(f.type==='lga')return `<label>${l}<select name="${n}"${r}>${opts(LG,'Choose')}</select></label>`;
 if(f.type==='select')return `<label>${l}<select name="${n}"${r}>${opts((f.options||'').split(','),'Choose').replace(/<option>\s*<\/option>/g,'')}</select></label>`;
 if(f.type==='checkbox')return `<label class="chk"><input type="checkbox" name="${n}"${r}> ${l}</label>`;
 return `<label>${l}<input type="${esc(f.type||'text')}" name="${n}"${r}></label>`};
const form=id=>{const F=(S.forms||{})[id]||{};return `<p>${esc(F.intro)}</p><form class="form" data-f="${id}">${(F.fields||[]).map(field).join('')}<button class="btn">${esc(F.button||'Send')}</button><p class="msg" role="status"></p></form>`};
const personCard=p=>`<article class="person"><div class="pic">${img(p.photo,p.name)}</div><div><h3>${esc(p.name)}</h3><p class="role">${esc(p.role)}</p><p class="where">${[p.level,p.lga,p.ward].filter(Boolean).map(esc).join(', ')}</p>${p.bio?`<p>${esc(p.bio)}</p>`:''}<div class="links">${p.phone?`<a href="${tel(p.phone)}">Call</a>`:''}${p.whatsapp?`<a href="${wa(p.whatsapp)}">WhatsApp</a>`:''}${p.email?`<a href="mailto:${esc(p.email)}">Email</a>`:''}</div></div></article>`;

const DR=S.directory||{};
const R={
about(){const A=S.about||{};return `<div class="body">${para(A.body)}${A.quote?`<div class="quote">${esc(A.quote)}</div>`:''}</div>${A.image?img(A.image,site.office):''}`},
structure(){return `<ul class="ladder">${(S.structure||[]).map(s=>`<li><b>${esc(s.name)}</b><p>${esc(s.desc)}</p></li>`).join('')}</ul>`},
directory(){return `<div class="filters">${DR.show_search!==false?'<input id="f-q" type="search" placeholder="Search by name, role or ward" aria-label="Search">':''}${DR.show_lga!==false&&LG.length?`<select id="f-lga" aria-label="${esc(LL)}">${opts(LG,'All '+LL+'s')}</select>`:''}${DR.show_level!==false&&LV.length?`<select id="f-lv" aria-label="Level">${opts(LV,'All levels')}</select>`:''}</div><p class="count" id="pcount"></p><div id="plist" class="grid ${DR.layout==='rows'?'rows':''}"></div>`},
offices(){return `<div class="offices"><div>${LG.length?`<select id="o-lga" style="width:100%;margin-bottom:.8rem" aria-label="${esc(LL)}">${opts(LG,'All '+LL+'s')}</select>`:''}<div id="olist"></div></div><div><div id="omap"></div><div class="odet" id="odet"></div></div></div>`},
news(){const L=[...(N?.items||[])].sort((a,b)=>(b.featured?1:0)-(a.featured?1:0)||new Date(b.date)-new Date(a.date));if(!L.length)return '<p class="empty">No stories yet.</p>';const [f,...r]=L;
 const m=n=>`<span class="meta">${fmt(n.date)}${n.category?', '+esc(n.category):''}</span>`;
 return `<article class="feat"><div>${m(f)}<h3>${esc(f.title)}</h3><p>${esc(f.summary)}</p>${f.body?`<details><summary>Read the full statement</summary>${para(f.body)}</details>`:''}${f.link?`<a href="${url(f.link)}">Source</a>`:''}</div>${f.image?img(f.image,f.title):''}</article>`+r.map(n=>`<article class="item">${m(n)}<h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>${n.body?`<details><summary>Read more</summary>${para(n.body)}</details>`:''}${n.link?`<a href="${url(n.link)}">Source</a>`:''}</article>`).join('')},
events(){const L=(E?.items||[]).filter(e=>!(new Date(e.date)<now)||e.keep_past).sort((a,b)=>new Date(a.date)-new Date(b.date));if(!L.length)return '<p class="empty">No upcoming meetings. Check back soon.</p>';let last='';
 return L.map(e=>{const d=new Date(e.date),ok=!isNaN(d),mo=ok?d.toLocaleDateString('en-GB',{month:'long',year:'numeric'}):'',h=mo&&mo!==last?`<h3 class="month">${mo}</h3>`:'';last=mo||last;
  return h+`<article class="ev"><div class="d">${ok?d.getDate():''}<small>${ok?d.toLocaleDateString('en-GB',{weekday:'short'}):''}</small></div><div><h3>${esc(e.title)}</h3><p class="meta">${ok?d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''} ${esc(e.location)}</p><p>${esc(e.text)}</p><div class="btns">${e.rsvp?`<a class="btn" href="${url(e.rsvp)}">RSVP</a>`:''}${e.map?`<a class="btn out" href="${url(e.map)}">Map</a>`:''}${ok?`<a class="btn out" download="meeting.ics" href="${ics(e)}">Add to calendar</a>`:''}</div></div></article>`}).join('')},
documents(){const cats=[...new Set((D?.items||[]).map(d=>d.category).filter(Boolean))];return `<div class="filters"><input id="d-q" type="search" placeholder="Search documents" aria-label="Search documents"><select id="d-c" aria-label="Type">${opts(cats,'All types')}</select></div><div id="dlist"></div>`},
join(){return form('join')},
faq(){return (S.faq||[]).map(f=>`<details><summary>${esc(f.q)}</summary>${para(f.a)}</details>`).join('')}
};
const wrap=s=>`<section id="${esc(s.id)}" class="sec sp-${s.space||'normal'} w-${s.width||'normal'} ${s.tint?'alt':''}" style="${s.bg?`--sbg:${esc(s.bg)};`:''}${s.color?`--stxt:${esc(s.color)};`:''}${s.image?`background-image:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)),url('${url(s.image)}');--stxt:#fff;`:''}"><div class="wrap"><div class="side"><h2>${esc(s.title)}</h2>${s.intro?`<p class="intro">${esc(s.intro)}</p>`:''}</div><div class="main" ${s.columns?`style="--cols:${+s.columns}"`:''}>${(R[s.id]||(()=>''))()}</div></div></section>`;

const NT=(S.notices||[]).filter(n=>n.text&&!(n.start&&new Date(n.start)>now)&&!(n.end&&new Date(n.end)<now));
const H=S.hero||{},U=S.utility||{},F=S.finder||{},ft=S.footer||{},sh=S.share||{},CT=S.cta||{};
const finder=F.enabled&&LG.length?`<div class="find"><h3>${esc(F.title)}</h3><p>${esc(F.helper)}</p><select id="fnd" aria-label="${esc(LL)}">${opts(LG,'Choose your '+LL)}</select><button class="btn" id="fgo">${esc(F.button||'Show my office and leaders')}</button></div>`:'';
const hero=`<header class="hero ${H.style||'split'}" style="${H.bg&&H.style!=='photo'?`background:${esc(H.bg)};`:''}${H.style==='photo'&&H.photo?`background-image:url('${url(H.photo)}');--ov:${H.overlay??.5}`:''}"><div class="wrap"><div><p class="kick">${esc(H.kicker)}</p><h1>${esc(H.headline)}</h1><p class="sub">${esc(H.subhead)}</p><div class="btns">${(H.buttons||[]).map(btn).join('')}</div></div>${H.style==='split'?finder:''}</div></header>`;
const hasJoin=secs.some(s=>s.id==='join');
app.innerHTML=`${NT.length?`<div class="notices"><div class="wrap">${NT.map(n=>`<p class="${n.level==='urgent'?'urgent':''}">${esc(n.text)} ${n.link?`<a href="${url(n.link)}">Details</a>`:''}</p>`).join('')}</div></div>`:''}
<div class="date"><div class="wrap"><span>${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span><span>${U.phone?`<a href="${tel(U.phone)}">${esc(U.phone)}</a>`:''}${U.email?`<a href="mailto:${esc(U.email)}">${esc(U.email)}</a>`:''}${(U.social||[]).map(x=>`<a href="${url(x.url)}">${esc(x.label)}</a>`).join('')}</span></div></div>
<div class="head ${T.header_sticky!==false?'stick':''}"><div class="wrap"><a class="brand" href="#">${site.logo?img(site.logo,site.party):''}<span><b>${esc(site.party)}</b><small>${esc(site.office)}</small></span></a><nav>${secs.map(s=>`<a href="#${esc(s.id)}">${esc(s.nav||s.title)}</a>`).join('')}</nav>${CT.enabled?btn({label:CT.label,link:CT.link,style:'accent'}):''}</div></div>
${hero}
${(S.numbers||[]).length?`<div class="nums">${S.numbers.map(n=>`<div><b>${esc(n.number)}</b>${esc(n.label)}</div>`).join('')}</div>`:''}
${secs.map(wrap).join('')}
<footer><div class="wrap"><div><h3>${esc(site.party)}</h3><p>${esc(ft.about)}</p><p>${esc(ft.contact)}</p></div><div>${(ft.links||[]).map(l=>`<a href="${url(l.url)}">${esc(l.label)}</a>`).join('')}</div><div>${sh.enabled?`<a href="https://wa.me/?text=${encodeURIComponent((sh.text||'')+' '+location.href.split('?')[0])}">Share on WhatsApp</a>`:''}</div><small>${esc(ft.legal)}</small></div></footer>
${S.sticky?.enabled&&hasJoin?`<div class="sticky"><a class="btn acc" href="#join">${esc(S.sticky.label||'Become a member')}</a></div>`:''}`;

function drawPeople(){const el=$('#plist');if(!el)return;const q=($('#f-q')?.value||'').toLowerCase(),lv=$('#f-lv')?.value||'',lg=$('#f-lga')?.value||'',A=P?.items||[];
 const L=A.filter(p=>(!lg||p.lga===lg||!p.lga)&&(!lv||p.level===lv)&&(!q||[p.name,p.role,p.lga,p.ward,p.bio].join(' ').toLowerCase().includes(q))).sort((a,b)=>(+a.order||999)-(+b.order||999));
 el.innerHTML=L.map(personCard).join('')||'<p class="empty">No one matches. Clear a filter or try a different name.</p>';$('#pcount').textContent=`Showing ${L.length} of ${A.length}`}
let OL=[];
function showOffice(i){const o=OL[i],m=$('#omap'),d=$('#odet');if(!o){m.innerHTML='';d.innerHTML='<p class="empty">No office listed for this area yet.</p>';return}
 $$('.off').forEach((b,k)=>b.classList.toggle('on',k===i));const la=parseFloat(o.lat),ln=parseFloat(o.lng),ok=!isNaN(la)&&!isNaN(ln);
 m.innerHTML=ok?`<iframe class="map" title="Map of ${esc(o.name)}" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${ln-.01}%2C${la-.006}%2C${ln+.01}%2C${la+.006}&layer=mapnik&marker=${la}%2C${ln}"></iframe>`:`<div class="map empty">Add latitude and longitude in the admin to show the map.</div>`;
 const dir=ok?`https://www.google.com/maps/dir/?api=1&destination=${la},${ln}`:o.address?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address)}`:'';
 d.innerHTML=`<h3>${esc(o.name)}</h3><dl>${o.address?`<dt>Address</dt><dd>${esc(o.address)}</dd>`:''}${o.hours?`<dt>Hours</dt><dd>${esc(o.hours)}</dd>`:''}${o.phone?`<dt>Phone</dt><dd><a href="${tel(o.phone)}">${esc(o.phone)}</a></dd>`:''}${o.email?`<dt>Email</dt><dd><a href="mailto:${esc(o.email)}">${esc(o.email)}</a></dd>`:''}${o.note?`<dt>Note</dt><dd>${esc(o.note)}</dd>`:''}</dl>${dir?`<a class="btn" href="${url(o.map_link||dir)}">Get directions</a>`:''}`}
function drawOffices(){const el=$('#olist');if(!el)return;const lg=$('#o-lga')?.value||'';OL=(O?.items||[]).filter(o=>!lg||o.lga===lg||!o.lga);
 el.innerHTML=OL.map((o,i)=>`<button class="off" data-i="${i}">${esc(o.name)}<small>${esc([o.level,o.lga].filter(Boolean).join(', '))}</small></button>`).join('');showOffice(0)}
function drawDocs(){const el=$('#dlist');if(!el)return;const q=($('#d-q')?.value||'').toLowerCase(),c=$('#d-c')?.value||'';
 const L=(D?.items||[]).filter(d=>(!c||d.category===c)&&(!q||[d.title,d.description,d.category].join(' ').toLowerCase().includes(q))).sort((a,b)=>new Date(b.date)-new Date(a.date));
 el.innerHTML=L.map(d=>{const h=d.file||d.link;return `<a class="doc" ${h?`href="${url(h)}" ${d.file?'download':''}`:''}><span><b>${esc(d.title)}</b><br><span class="tag">${esc(d.category)}</span>${esc(d.description)} ${d.date?`<small>${fmt(d.date)}</small>`:''}</span><span class="btn out">${h?'Download':'Coming soon'}</span></a>`}).join('')||'<p class="empty">No documents match. Clear the search or choose another type.</p>'}
drawPeople();drawOffices();drawDocs();
const setLga=v=>{['#f-lga','#o-lga'].forEach(s=>{const e=$(s);if(e)e.value=v});drawPeople();drawOffices()};
document.addEventListener('input',e=>{if(e.target.matches('#f-q,#f-lv,#f-lga'))drawPeople();if(e.target.matches('#d-q,#d-c'))drawDocs();if(e.target.matches('#o-lga'))setLga(e.target.value)});
document.addEventListener('click',e=>{const b=e.target.closest('.off');if(b)showOffice(+b.dataset.i);if(e.target.id==='fgo'){setLga($('#fnd').value);$('#directory')?.scrollIntoView()}});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-f]');if(!f)return;e.preventDefault();
 const F=S.forms[f.dataset.f],msg=$('.msg',f),data={};new FormData(f).forEach((v,k)=>data[k]=v);$$('input[type=checkbox]',f).forEach(c=>data[c.name]=c.checked?'Yes':'No');
 if(!F.endpoint){msg.textContent='This form is not connected yet. Add an endpoint in the admin.';return}
 try{const j=F.format!=='form';await fetch(F.endpoint,{method:'POST',mode:j?'cors':'no-cors',headers:j?{'Content-Type':'application/json',Accept:'application/json'}:{'Content-Type':'application/x-www-form-urlencoded'},body:j?JSON.stringify(data):new URLSearchParams(data)});msg.textContent=F.success||'Thank you.';f.reset()}catch(x){msg.textContent='Something went wrong. Please try again.'}});
})();
