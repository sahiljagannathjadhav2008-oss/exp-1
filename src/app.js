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
const cache=new Map();let last=0;
async function geocode(q){if(cache.has(q))return cache.get(q);await new Promise(r=>setTimeout(r,Math.max(0,last+1100-Date.now())));last=Date.now();
const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&viewbox=73.65,20.1,73.95,19.85&q='+encodeURIComponent(q));if(!r.ok)throw Error('Place search failed ('+r.status+')');
const j=await r.json();if(!j[0])throw Error('Place not found: '+q);const p={lat:+j[0].lat,lon:+j[0].lon,name:j[0].display_name};cache.set(q,p);return p}
function show(){if(!raw.length)return;routes=raw.map((r,i)=>({...r,n:i+1,...analyse(r.line,spots,+$('buffer').value)}));const c=choose(routes);sel=c[mode];draw(c)}
function draw(c){layer.clearLayers();routes.filter(r=>r!==sel).concat(sel).forEach(r=>L.polyline(r.line,r===sel?{color:'#1457d9',weight:7}:{color:'#17803d',weight:4,dashArray:'8 8'}).on('click',()=>{sel=r;draw(c)}).addTo(layer));
$('cards').innerHTML=(routes.length<2?'<p>The routing service returned only one route, so all three priorities are the same.</p>':'')+routes.map(r=>`<button class="card ${r===sel?'on':''}" data-n="${r.n}"><strong>Route ${r.n}</strong> ${Object.keys(c).filter(k=>c[k]===r).join(', ')}<span>${(r.distance/1000).toFixed(1)} km, ${Math.round(r.duration/60)} min</span><span>Historical exposure ${r.exposure.toFixed(2)} (${r.category})</span><span>${r.near.length} blackspots, ${r.critical} high risk; ${r.crashes} crashes, ${r.fatal} fatal</span></button>`).join('');
$('cards').querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=routes[b.dataset.n-1];draw(c)});
$('why').innerHTML=sel.near.slice(0,5).map(s=>`<li>${esc(s['Road Name'])}: severity ${s.severity.toFixed(2)}, ${esc(s['Risk Level'])}</li>`).join('')||'<li>No recorded blackspots in this buffer. This does not mean the road is safe.</li>';
$('explain').textContent=template(sel,$('lang').value==='hi');$('source').textContent='Template text';$('ask').disabled=false}
$('form').onsubmit=async e=>{e.preventDefault();const b=$('go');b.disabled=true;$('msg').textContent='Finding routes…';try{
const a=await geocode($('from').value),z=await geocode($('to').value);const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${z.lon},${z.lat}?alternatives=3&overview=full&geometries=geojson`);
const j=await r.json();if(j.code!=='Ok')throw Error('Routing failed: '+j.code);raw=j.routes.map(x=>({distance:x.distance,duration:x.duration,line:x.geometry.coordinates.map(([o,l])=>[l,o])}));
show();map.fitBounds(raw.flatMap(x=>x.line));$('msg').textContent=`From ${a.name} to ${z.name}`}catch(err){raw=[];layer.clearLayers();$('cards').innerHTML='';$('ask').disabled=true;$('explain').textContent='';$('msg').textContent=err.message}b.disabled=false};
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
