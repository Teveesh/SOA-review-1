const $=s=>document.querySelector(s), C=window.DASH_CONFIG||{};
const fresh=()=>({total:0,ok:0,fail:0,ids:[],cnt:{},log:[]});
const S={sim:fresh(),real:fresh()};
let mode='sim', rr=0, eureka=null, eurekaErr='';
const SIM_IDS=['product-service (sim A)','product-service (sim B)'];
const realReady=()=>!!C.productUrl && !!C.instanceId?.type && !!C.instanceId?.name;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ts=()=>new Date().toLocaleTimeString('en-GB');

function log(msg,cls=''){const s=S[mode];s.log.unshift({t:ts(),msg,cls});s.log.length=Math.min(s.log.length,300);renderLog();}
function renderLog(){$('#log').innerHTML=S[mode].log.map(l=>`<div class="${l.cls}">[${l.t}] ${l.msg}</div>`).join('')||'<div>No activity yet.</div>';}

function slot(id){const s=S[mode];let i=s.ids.indexOf(id);if(i<0){s.ids.push(id);i=s.ids.length-1;}return i;}

function packet(color,from,to,ms){
  const a=$('#arena').getBoundingClientRect(),f=$(from).getBoundingClientRect(),t=$(to).getBoundingClientRect();
  const x1=f.right-a.left,y1=f.top+f.height/2-a.top,x2=t.left-a.left,y2=t.top+t.height/2-a.top;
  const p=document.createElement('div');p.className='pk';p.style.background=color;$('#packets').appendChild(p);
  const an=p.animate([{transform:`translate(${x1}px,${y1}px)`},{transform:`translate(${x2}px,${y2}px)`}],{duration:ms,easing:'ease-in-out'});
  return an.finished.then(()=>p.remove());
}
const COL=['#4cc9f0','#f5a524'];
async function animate(idx,ok){
  if(document.querySelectorAll('.pk').length>40)return;
  const c=ok?(COL[idx]||'#fff'):'#f85149';
  await packet(c,'#n-client','#n-gw',260);
  if(idx<0||idx>1)return;
  const t=$(idx?'#n-i2':'#n-i1');t.classList.add('hit');setTimeout(()=>t.classList.remove('hit'),200);
  await packet(c,'#n-gw',idx?'#n-i2':'#n-i1',300);
}

async function one(){
  const s=S[mode];s.total++;let id=null,ok=false,info='';
  const t0=performance.now();
  if(mode==='sim'){
    const up=[$('#up1').checked,$('#up2').checked],cand=[0,1].filter(i=>up[i]);
    await sleep(20+Math.random()*90);
    if(!cand.length){info='503 no instance available';}
    else{const i=cand[rr++%cand.length];id=SIM_IDS[i];ok=Math.random()>.04;info=ok?'200':'500 simulated error';}
  }else{
    try{
      const r=await fetch(C.productUrl,{cache:'no-store'});
      if(r.ok){ok=true;info=String(r.status);
        if(C.instanceId.type==='header')id=r.headers.get(C.instanceId.name);
        else{const j=await r.json();id=C.instanceId.name.split('.').reduce((o,k)=>o?.[k],j);}
        if(!id){ok=true;id='(identifier missing)';}
      }else info=r.status+' '+r.statusText;
    }catch(e){info='network/CORS error';}
  }
  const ms=Math.round(performance.now()-t0);
  if(ok){s.ok++;s.cnt[id]=(s.cnt[id]||0)+1;const i=slot(id);log(`#${s.total} → ${id} · ${info} · ${ms}ms`,'ok');animate(i,true);}
  else{s.fail++;log(`#${s.total} FAILED · ${info}`,'bad');animate(-1,false);}
  render();
}
let busy=false;
async function send(n){
  if(busy)return;
  if(mode==='real'&&!realReady()){log('Real mode needs productUrl and instanceId in config.js','sys');return;}
  busy=true;log(`Sending ${n} requests through the gateway`,'sys');
  for(let i=0;i<n;i++){await one();await sleep(n>20?35:140);}
  busy=false;
}

function render(){
  const s=S[mode],ids=s.ids,c0=s.cnt[ids[0]]||0,c1=s.cnt[ids[1]]||0,sum=c0+c1||1;
  const names=mode==='sim'?SIM_IDS:[ids[0]||'Instance 1',ids[1]||'Instance 2'];
  $('#i1-name').textContent=names[0];$('#i2-name').textContent=names[1];
  $('#i1-count').textContent=c0;$('#i2-count').textContent=c1;
  $('#stats').innerHTML=[['Total',s.total],['Successful',s.ok],['Failed',s.fail],['Instance 1',c0],['Instance 2',c1]]
    .map(([k,v])=>`<div class="st"><small>${k}</small><b>${v}</b></div>`).join('');
  $('#b1').style.width=(c0/sum*100)+'%';$('#b2').style.width=(c1/sum*100)+'%';
  $('#p1').textContent=`Instance 1: ${(c0/sum*100).toFixed(1)}%`;$('#p2').textContent=`Instance 2: ${(c1/sum*100).toFixed(1)}%`;
  const up=mode==='sim'?[$('#up1').checked,$('#up2').checked]:[true,true];
  ['#n-i1','#n-i2'].forEach((q,i)=>$(q).classList.toggle('off',!up[i]));
  $('#i1-state').textContent=mode==='sim'?(up[0]?'UP (simulated)':'DOWN (simulated)'):(ids[0]?'Responded':'No response yet');
  $('#i2-state').textContent=mode==='sim'?(up[1]?'UP (simulated)':'DOWN (simulated)'):(ids[1]?'Responded':'No response yet');
  banner();services();registry();renderLog();
}

function productInstances(){
  const n=(C.serviceNames?.product||'').toUpperCase();
  return (eureka||[]).find(a=>a.name.toUpperCase()===n)?.instances||[];
}
function banner(){
  const b=$('#banner'),tag=$('#tag');
  $('#simctl').style.display=mode==='sim'?'flex':'none';
  tag.className='tag'+(mode==='real'?' real':'');tag.textContent=mode==='sim'?'DEMO SIMULATION':'REAL BACKEND';
  if(mode==='sim'){b.className='banner sim';b.textContent='DEMO SIMULATION: all numbers on this screen are generated in the browser. No backend is being called.';return;}
  if(!realReady()){b.className='banner err';b.textContent='Real mode is not configured. Set productUrl and instanceId in config.js using your real gateway route and response.';return;}
  const ni=productInstances().length,seen=S.real.ids.length;
  if(eureka&&ni<2||seen===1&&S.real.total>=5&&eureka==null){b.className='banner';b.textContent=`Limitation: only ${ni||seen} ProductService instance detected. Load balancing cannot be demonstrated until a second instance is running.`;}
  else if(seen===1&&S.real.total>=5){b.className='banner';b.textContent='Limitation: all responses so far came from one instance. Load balancing is not shown yet.';}
  else{b.className='banner';b.textContent='Real mode: requests go through your API Gateway to the endpoint set in config.js.';}
}
function services(){
  const list=[['Eureka Server','8761'],['API Gateway',''],['Auth Service','8001'],['ProductService Instance 1',''],['ProductService Instance 2',''],['OrderService','8003']];
  let st=list.map(()=> 'UNKNOWN');
  if(mode==='sim'){st=['UP','UP','UP',$('#up1').checked?'UP':'DOWN',$('#up2').checked?'UP':'DOWN','UP'];}
  else{
    const find=k=>{const n=(C.serviceNames?.[k]||'').toUpperCase();return n&&(eureka||[]).find(a=>a.name.toUpperCase()===n);};
    st[0]=eureka?'UP':(eurekaErr?'DOWN':'UNKNOWN');
    const g=find('gateway'),a=find('auth'),o=find('order'),p=productInstances();
    const f=x=>x?(x.instances.some(i=>i.status==='UP')?'UP':'DOWN'):'UNKNOWN';
    st[1]=f(g);st[2]=f(a);st[5]=f(o);st[3]=p[0]?p[0].status:'UNKNOWN';st[4]=p[1]?p[1].status:(eureka?'DOWN':'UNKNOWN');
  }
  $('#svc').innerHTML=list.map((x,i)=>`<div class="s"><div>${x[0]}<small>${mode==='sim'?'simulated':x[1]?'configured port '+x[1]:'from Eureka'}</small></div><span class="pill ${st[i]}">${st[i]}</span></div>`).join('');
}
function registry(){
  if(mode==='sim'){const u1=$('#up1').checked,u2=$('#up2').checked;
    $('#reg').innerHTML=[['AUTH-SERVICE',[['UP']]],['PRODUCT-SERVICE',[[u1?'UP':'DOWN'],[u2?'UP':'DOWN']]],['ORDER-SERVICE',[['UP']]],['API-GATEWAY',[['UP']]]]
      .map(([n,i])=>`<div class="a"><div><b>${n}</b><small>${i.length} instance(s) · simulated</small></div><span>${i.map(x=>`<span class="pill ${x[0]}">${x[0]}</span>`).join(' ')}</span></div>`).join('');return;}
  if(eurekaErr){$('#reg').innerHTML=`<div class="a"><small>${eurekaErr}</small></div>`;return;}
  if(!eureka){$('#reg').innerHTML='<div class="a"><small>Loading registry…</small></div>';return;}
  $('#reg').innerHTML=eureka.map(a=>`<div class="a"><div><b>${a.name}</b><small>${a.instances.length} instance(s)</small></div>${a.instances.map(i=>`<div><small>${i.host}:${i.port}</small><span class="pill ${i.status==='UP'?'UP':'DOWN'}">${i.status}</span></div>`).join('')}</div>`).join('')||'<div class="a"><small>No services registered.</small></div>';
}
async function poll(){
  if(mode!=='real')return;
  try{const r=await fetch(C.eurekaUrl,{headers:{Accept:'application/json'}});if(!r.ok)throw Error(r.status);
    const d=await r.json();let apps=d.applications?.application||[];if(!Array.isArray(apps))apps=[apps];
    eureka=apps.map(a=>{let ins=a.instance||[];if(!Array.isArray(ins))ins=[ins];
      return{name:a.name,instances:ins.map(i=>({host:i.hostName,port:i.port?.$,status:i.status}))};});eurekaErr='';
  }catch(e){eureka=null;eurekaErr='Could not reach Eureka ('+e.message+'). Check the URL and CORS.';}
  render();
}
function setMode(m){mode=m;$('#m-sim').classList.toggle('on',m==='sim');$('#m-real').classList.toggle('on',m==='real');render();poll();}
$('#m-sim').onclick=()=>setMode('sim');$('#m-real').onclick=()=>setMode('real');
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>send(+b.dataset.n));
$('#reset').onclick=()=>{S[mode]=fresh();rr=0;render();log('Metrics reset','sys');};
['#up1','#up2'].forEach(q=>$(q).onchange=render);
setInterval(poll,5000);render();
