export const WEIGHTS={crashes:.3,fatal:.3,injuries:.15,level:.15,conditions:.1};
export const NEED=['Road Name','Latitude','Longitude','Total Crashes','Fatal','Injuries','Risk Level'];
export function parseCSV(t){const R=[];let r=[],f='',q=false;t=t.replace(/^\uFEFF/,'');
for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
else if(c=='"')q=true;else if(c==','){r.push(f);f=''}else if(c=='\n'){r.push(f);R.push(r);r=[];f=''}else if(c!='\r')f+=c}
if(f||r.length){r.push(f);R.push(r)}return R}
const num=v=>v===undefined||v.trim()===''||!isFinite(+v)?null:+v;
export function load(text){const [h,...rows]=parseCSV(text);const miss=NEED.filter(n=>!h?.includes(n));if(miss.length)throw Error('Missing columns: '+miss);
const spots=[],errors=[],seen=new Set();rows.forEach((r,i)=>{if(r.every(x=>!x.trim()))return;const o=Object.fromEntries(h.map((k,j)=>[k,(r[j]??'').trim()]));
const lat=num(o.Latitude),lon=num(o.Longitude);if(lat===null||lon===null||Math.abs(lat)>90||Math.abs(lon)>180)return errors.push(`Line ${i+2}: invalid coordinates`);
const key=lat+','+lon;if(seen.has(key))return errors.push(`Line ${i+2}: duplicate coordinates`);seen.add(key);
spots.push({...o,id:i,lat,lon,crashes:num(o['Total Crashes']),fatal:num(o.Fatal),injuries:num(o.Injuries)})});
const max={};for(const k of['crashes','fatal','injuries'])max[k]=Math.max(1,...spots.map(s=>s[k]??0));
spots.forEach(s=>s.severity=severity(s,max));return{spots,errors}}
export function severity(s,max){const p={};for(const k of['crashes','fatal','injuries'])if(s[k]!==null)p[k]=Math.log1p(s[k])/Math.log1p(max[k]);
const l={Low:1/3,Medium:2/3,High:1}[s['Risk Level']];if(l)p.level=l;
const c=[['Pavement',/pothole|bad/i],['Missing Signage',/^yes/i],['Visibility',/^(less than 25|25 )/i],['Fog/Dust Hazard',/^yes/i]].filter(([k])=>s[k]);
if(c.length)p.conditions=c.filter(([k,x])=>x.test(s[k])).length/c.length;
let a=0,w=0;for(const k in p){a+=p[k]*WEIGHTS[k];w+=WEIGHTS[k]}return w?a/w:0}
export function distToSegment(p,a,b){const m=111195,c=Math.cos(p[0]*Math.PI/180);const x=q=>(q[1]-p[1])*m*c,y=q=>(q[0]-p[0])*m;
const ax=x(a),ay=y(a),dx=x(b)-ax,dy=y(b)-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0;return Math.hypot(ax+t*dx,ay+t*dy)}
export function analyse(line,spots,buffer){const lats=line.map(p=>p[0]),lons=line.map(p=>p[1]),d=buffer/100000;
const box=[Math.min(...lats)-d,Math.max(...lats)+d,Math.min(...lons)-d,Math.max(...lons)+d];
const near=spots.filter(s=>s.lat>=box[0]&&s.lat<=box[1]&&s.lon>=box[2]&&s.lon<=box[3]&&line.some((a,i)=>i&&distToSegment([s.lat,s.lon],line[i-1],a)<=buffer)).sort((a,b)=>b.severity-a.severity);
const exposure=near.reduce((a,s)=>a+s.severity,0);const sum=k=>near.reduce((a,s)=>a+(s[k]??0),0);
return{near,exposure,critical:near.filter(s=>s['Risk Level']==='High').length,crashes:sum('crashes'),fatal:sum('fatal'),injuries:sum('injuries'),category:exposure<1?'Low':exposure<3?'Moderate':'High'}}
export function choose(routes){const best=f=>routes.reduce((a,b)=>f(b)<f(a)?b:a);const md=Math.max(...routes.map(r=>r.duration))||1,me=Math.max(...routes.map(r=>r.exposure))||1;
return{fastest:best(r=>r.duration),safest:best(r=>r.exposure+r.duration*1e-9),balanced:best(r=>.5*r.duration/md+.5*r.exposure/me)}}
export function template(r,hi){const m=Math.round(r.duration/60),km=(r.distance/1000).toFixed(1);return hi
?`यह रास्ता ${km} km और लगभग ${m} मिनट का है। इसके पास ${r.near.length} ब्लैकस्पॉट हैं, जिनमें ${r.critical} उच्च जोखिम वाले हैं। पुराने रिकॉर्ड सुरक्षा की गारंटी नहीं देते।`
:`This route is ${km} km, about ${m} minutes, with ${r.near.length} recorded blackspots nearby (${r.critical} high risk). Historical records do not guarantee safety.`}
export function validAI(text,facts){const t=(text||'').trim();if(t.length<20||t.length>400)return false;if(/guarantee|completely safe|traffic|weather|probab|ट्रैफ़िक|मौसम|गारंटी/i.test(t))return false;
const ok=new Set(facts.match(/\d+(\.\d+)?/g));return !/[०-९]/.test(t)&&(t.match(/\d+(\.\d+)?/g)||[]).every(n=>ok.has(n))}
