import{load,analyse,choose,template,validAI}from'./core.js';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col={High:'#c62828',Medium:'#e8930c',Low:'#2e7d32'};
const map=L.map('map').setView([19.99,73.79],12);
const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);
const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{attribution:'Imagery © Esri'});
L.control.layers({Map:osm,Satellite:sat}).addTo(map);
let spots=[],raw=[],routes=[],mode='balanced',sel,layer=L.layerGroup().addTo(map);
const popup=s=>`<b>${esc(s['Road Name'])}</b><br>${esc(s['Risk Level'])} risk<br>Crashes ${s.crashes??'n/a'}, fatal ${s.fatal??'n/a'}, injuries ${s.injuries??'n/a'}<br>${esc(s['Crash Cause'])}`;
const dots=L.layerGroup().addTo(map);
function list(){const q=$('q').value.toLowerCase(),f=$('level').value;const S=spots.filter(s=>s['Road Name'].toLowerCase().includes(q)&&(!f||s['Risk Level']===f));
dots.clearLayers();S.forEach(s=>L.circleMarker([s.lat,s.lon],{radius:6,color:'#fff',weight:1,fillOpacity:.9,fillColor:col[s['Risk Level']]||'#666'}).bindPopup(popup(s)).addTo(dots));
const sum=k=>S.reduce((a,s)=>a+(s[k]??0),0),n=v=>S.filter(s=>s['Risk Level']===v).length;
$('stats').innerHTML=[['Blackspots',S.length],['High',n('High')],['Medium',n('Medium')],['Low',n('Low')],['Crashes',sum('crashes')],['Fatal',sum('fatal')],['Injuries',sum('injuries')]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('');
$('charts').innerHTML=['Road Class','Peak Time','Peak Day','Season'].map(k=>{const c={};S.forEach(s=>c[s[k]||'Missing']=(c[s[k]||'Missing']||0)+1);return`<div><h3>${k}</h3>${Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([a,b])=>`<p>${esc(a)}: ${b}<i style="width:${b/S.length*100}%"></i></p>`).join('')}</div>`}).join('');
$('rows').innerHTML=S.map(s=>`<tr><td>${esc(s['Road Name'])}</td><td>${esc(s['Risk Level'])}</td><td>${s.crashes??''}</td><td>${s.fatal??''}</td><td>${s.injuries??''}</td></tr>`).join('')}
function show(){if(!raw.length)return;routes=raw.map((r,i)=>({...r,n:i+1,...analyse(r.line,spots,+$('buffer').value)}));const c=choose(routes);sel=c[mode];draw(c)}
function draw(c){layer.clearLayers();routes.filter(r=>r!==sel).concat(sel).forEach(r=>L.polyline(r.line,r===sel?{color:'#1457d9',weight:7}:{color:'#17803d',weight:4,dashArray:'8 8'}).on('click',()=>{sel=r;draw(c)}).addTo(layer));
$('cards').innerHTML=(routes.length<2?'<p>The routing service returned only one route, so all three priorities are the same.</p>':'')+routes.map(r=>`<button class="card ${r===sel?'on':''}" data-n="${r.n}"><strong>Route ${r.n}</strong> ${Object.keys(c).filter(k=>c[k]===r).join(', ')}<span>${(r.distance/1000).toFixed(1)} km, ${Math.round(r.duration/60)} min</span><span>Historical exposure ${r.exposure.toFixed(2)} (${r.category})</span><span>${r.near.length} blackspots, ${r.critical} high risk; ${r.crashes} crashes, ${r.fatal} fatal</span></button>`).join('');
$('cards').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=routes[b.dataset.n-1];draw(c)});
$('why').innerHTML=sel.near.slice(0,5).map(s=>`<li>${esc(s['Road Name'])}: severity ${s.severity.toFixed(2)}, ${esc(s['Risk Level'])}</li>`).join('')||'<li>No recorded blackspots in this buffer. This does not mean the road is safe.</li>';
$('explain').textContent=template(sel,$('lang').value==='hi');$('source').textContent='Template text';$('ask').disabled=false}
const cache=new Map(),ends={},marks={},searched={};let last=0,picking;
async function nominatim(q,extra){await new Promise(r=>setTimeout(r,Math.max(0,last+1100-Date.now())));last=Date.now();
const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&viewbox=73.6,20.15,74.0,19.8'+extra+'&q='+encodeURIComponent(q));if(!r.ok)throw Error('Place search failed ('+r.status+')');return r.json()}
async function search(q){const m=q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);if(m)return[{lat:+m[1],lon:+m[2],name:q}];
if(!cache.has(q)){let j=await nominatim(q,'&bounded=1');if(!j.length)j=await nominatim(q,'');if(!j.length)throw Error(`Place not found: ${q}. Use "Choose on map" instead.`);cache.set(q,j.map(x=>({lat:+x.lat,lon:+x.lon,name:x.display_name})))}return cache.get(q)}
function setEnd(k,p){ends[k]=p;marks[k]?.remove();marks[k]=L.marker([p.lat,p.lon],{draggable:true}).bindTooltip(k==='from'?'Start':'Destination',{permanent:true}).addTo(map).on('dragend',e=>{const x=e.target.getLatLng();place(k,x.lat,x.lng)})}
function clear(msg){raw=[];layer.clearLayers();$('cards').innerHTML=$('why').innerHTML=$('explain').textContent=$('source').textContent='';$('ask').disabled=true;$('msg').textContent=msg}
function place(k,lat,lon){const v=lat.toFixed(5)+', '+lon.toFixed(5);$(k).value=searched[k]=v;$(k+'Pick').hidden=true;setEnd(k,{lat,lon,name:v});if(ends.from&&ends.to)route()}
let req=0;
async function route(){const mine=++req,{from:a,to:z}=ends;clear('Finding routes…');try{
const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${z.lon},${z.lat}?alternatives=3&overview=full&geometries=geojson`);const j=await r.json();if(mine!==req)return;if(j.code!=='Ok')throw Error('Routing failed: '+j.code);
raw=j.routes.map(x=>({distance:x.distance,duration:x.duration,line:x.geometry.coordinates.map(([o,l])=>[l,o])}));show();map.fitBounds(raw.flatMap(x=>x.line).concat([[a.lat,a.lon],[z.lat,z.lon]]));$('msg').textContent=`From ${a.name} to ${z.name}`}catch(e){if(mine===req)clear(e.message)}}
$('form').onsubmit=async e=>{e.preventDefault();const b=$('go');b.disabled=true;$('msg').textContent='Searching…';try{
for(const k of['from','to']){const q=$(k).value.trim();if(searched[k]===q&&ends[k])continue;delete ends[k];marks[k]?.remove();const found=await search(q),sel=$(k+'Pick');
sel.replaceChildren(...found.map((p,i)=>new Option(p.name,i)));sel.hidden=found.length<2;sel.onchange=()=>{setEnd(k,found[sel.value]);if(ends.from&&ends.to)route()};setEnd(k,found[0]);searched[k]=q}
await route()}catch(err){clear(err.message)}b.disabled=false};
document.querySelectorAll('[data-pick]').forEach(x=>x.onclick=()=>{picking=x.dataset.pick;$('msg').textContent='Tap the exact spot on the map.';$('map').scrollIntoView({behavior:'smooth'})});
map.on('click',e=>{if(!picking)return;const k=picking;picking=null;$('msg').textContent='';place(k,e.latlng.lat,e.latlng.lng)});
document.querySelectorAll('[name=mode]').forEach(x=>x.onchange=()=>{mode=x.value;show()});$('buffer').onchange=$('lang').onchange=show;$('q').oninput=$('level').onchange=list;
let worker,id=0;
$('ask').onclick=()=>{const r=sel,hi=$('lang').value==='hi',facts=template(r,hi),mine=++id;$('ask').disabled=true;$('source').textContent='Loading Gemma (first download is about 320 MB)…';
worker??=new Worker('./src/ai-worker.js',{type:'module'});
const fail=m=>{$('source').textContent='Template text. '+m;$('ask').disabled=false};worker.onerror=()=>{fail('Gemma could not start.');worker=null};
worker.onmessage=({data})=>{if(data.progress)return $('source').textContent='Downloading '+data.progress;if(data.id!==id)return;if(r!==sel)return;
if(data.error)return fail('Gemma failed: '+data.error);if(!validAI(data.text,facts))return fail('Gemma’s answer failed the fact check.');
$('explain').textContent=data.text;$('source').textContent='Written by Gemma 3 270M. Check it against the route numbers.';$('ask').disabled=false};
worker.postMessage({id:mine,prompt:`Rewrite this road information in simple ${hi?'Hindi':'English'}. Add no new facts.\n${facts}`})};
fetch('./data/blackspots.csv').then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).then(t=>{const d=load(t);spots=d.spots;$('data').textContent=`data/blackspots.csv: ${spots.length} valid records, ${d.errors.length} rejected. ${d.errors.join('; ')}`;list()}).catch(e=>$('msg').textContent='Dataset error: '+e.message);
