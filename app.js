const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

const FILMS = [
  {id:"gold",name:"Gold 200",tag:"WARM & NOSTALGIC",desc:"Sunlit afternoons, warm reds and golden memories.",swatch:"linear-gradient(135deg,#b77c42,#e2c58b 50%,#71805b)",filter:"sepia(.17) saturate(1.22) contrast(1.04)"},
  {id:"portra",name:"Portra 400",tag:"SOFT & NATURAL",desc:"Gentle contrast, calm colors and lovely skin tones.",swatch:"linear-gradient(135deg,#c78f77,#e4c8a7 52%,#82927d)",filter:"saturate(.83) contrast(.91) sepia(.09)"},
  {id:"superia",name:"Superia 400",tag:"COOL & VIBRANT",desc:"Fresh greens, cool shadows and lively everyday color.",swatch:"linear-gradient(135deg,#5d8b70,#91a98c 50%,#6a8da0)",filter:"saturate(1.18) hue-rotate(-7deg) contrast(1.08)"},
  {id:"ultra",name:"UltraMax 400",tag:"BOLD & SUNNY",desc:"Punchy color, stronger contrast and bright-day energy.",swatch:"linear-gradient(135deg,#db9d43,#b84e37 50%,#477c65)",filter:"saturate(1.34) contrast(1.12)"},
  {id:"tri",name:"Tri-X 400",tag:"TIMELESS MONO",desc:"Expressive monochrome with a documentary mood.",swatch:"linear-gradient(135deg,#242522,#88877b 50%,#d3d0bf)",filter:"grayscale(1) contrast(1.2)"},
  {id:"chrome",name:"Slide 100",tag:"CRISP & DREAMY",desc:"Deep color, cool shadows and luminous highlights.",swatch:"linear-gradient(135deg,#597c91,#b8b98d 48%,#d7a45c)",filter:"saturate(1.28) contrast(1.15) hue-rotate(5deg)"}
];

const state = {mode:"roll",film:"gold",facing:"environment",stream:null,flash:false,photos:[],rolls:[],activePhoto:null,deferredInstall:null,rollLength:24};
const DB_NAME="grainroom-db", DB_VERSION=1;
let db;

function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains("photos")){const s=d.createObjectStore("photos",{keyPath:"id"});s.createIndex("rollId","rollId",{unique:false});}if(!d.objectStoreNames.contains("rolls"))d.createObjectStore("rolls",{keyPath:"id"});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function store(name,mode="readonly"){return db.transaction(name,mode).objectStore(name);}
function getAll(name){return new Promise((res,rej)=>{const r=store(name).getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function put(name,value){return new Promise((res,rej)=>{const r=store(name,"readwrite").put(value);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function getOne(name,key){return new Promise((res,rej)=>{const r=store(name).get(key);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function currentFilm(){return FILMS.find(f=>f.id===state.film)||FILMS[0];}
function activeRoll(){return state.rolls.filter(r=>!r.closed).sort((a,b)=>b.created-a.created)[0]||null;}
function makeId(){return crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2);}
function dateText(ts=Date.now()){return new Date(ts).toLocaleDateString(undefined,{year:"2-digit",month:"2-digit",day:"2-digit"});}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

async function refreshData(){state.photos=await getAll("photos");state.rolls=await getAll("rolls");state.photos.sort((a,b)=>b.created-a.created);state.rolls.sort((a,b)=>b.created-a.created);renderRollInfo();renderLibrary();}
function renderRollInfo(){const roll=activeRoll(),count=roll?state.photos.filter(p=>p.rollId===roll.id).length:0;$("#filmBadge").textContent=currentFilm().name.toUpperCase();$("#currentFilmName").textContent=currentFilm().name.toUpperCase();$("#modeCaption").textContent=state.mode==="roll"?"FILM ROLL":"FREE SHOOT";$("#shotCounter").textContent=state.mode==="free"?"∞ / ∞":`${String(count).padStart(2,"0")} / ${roll?.limit||state.rollLength}`;$("#rollName").textContent=state.mode==="free"?"FREE SHOOT · OPEN GALLERY":roll?`${filmById(roll.film).name.toUpperCase()} · ROLL ${String(roll.number).padStart(3,"0")}`:"NO ACTIVE ROLL";$("#rollSubline").textContent=state.mode==="free"?`${state.photos.filter(p=>p.mode==="free").length} photos in free shoot`:roll?`${roll.limit} exposures · ${count} photos taken`:"Load a roll to start shooting";$("#effectCaption").textContent=enabledEffects().join(" · ")||"CLEAN LOOK";$("#photoTotal").textContent=String(state.photos.length).padStart(2,"0");$("#navPhotoDot").style.display=state.photos.length?"block":"none";}
function filmById(id){return FILMS.find(f=>f.id===id)||FILMS[0];}
function enabledEffects(){const labels=[];if($("#grainToggle").checked)labels.push("GRAIN");if($("#dateToggle").checked)labels.push("DATE");if($("#leakToggle").checked)labels.push("LEAK");return labels;}
function renderFilms(){$("#filmGrid").innerHTML=FILMS.map(f=>`<button class="film-card ${state.film===f.id?"selected":""}" data-film="${f.id}"><div class="film-swatch" style="background:${f.swatch}"><span>${f.name.split(" ")[0]}</span></div><div class="film-info"><strong>${f.name}</strong><small>${f.desc}</small><em>${state.film===f.id?"✓ CURRENT FILM":f.tag}</em></div></button>`).join("");$$("[data-film]").forEach(b=>b.addEventListener("click",()=>selectFilm(b.dataset.film)));}
function renderLibrary(){const groups=[];for(const roll of state.rolls){const photos=state.photos.filter(p=>p.rollId===roll.id);if(photos.length)groups.push({title:`${filmById(roll.film).name} · ROLL ${String(roll.number).padStart(3,"0")}`,sub:`${photos.length} / ${roll.limit} frames`,photos});}const free=state.photos.filter(p=>p.mode==="free");if(free.length)groups.push({title:"FREE SHOOT",sub:`${free.length} photographs`,photos:free});$("#librarySummary").textContent=state.photos.length?`${state.photos.length} photographs · ${groups.length} collections`:"No photos yet";$("#downloadAllBtn").disabled=!state.photos.length;$("#emptyLibrary").style.display=state.photos.length?"none":"block";$("#rollsList").innerHTML=groups.map(g=>`<section class="roll-group"><div class="roll-group-head"><strong>${escapeHtml(g.title)}</strong><small>${escapeHtml(g.sub)}</small></div><div class="photo-grid">${g.photos.map(p=>`<button class="photo-thumb" data-photo="${p.id}" aria-label="Open photo"><img src="${URL.createObjectURL(p.blob)}" loading="lazy" alt=""></button>`).join("")}</div></section>`).join("");$$("[data-photo]").forEach(b=>b.addEventListener("click",()=>openPhoto(b.dataset.photo)));}
async function selectFilm(id){
  if(state.mode==="roll"){
    const roll=activeRoll();
    if(roll){
      const count=state.photos.filter(p=>p.rollId===roll.id).length;
      if(count>0 && roll.film!==id){
        alert("This roll already has photos. Load a new roll to change film stock.");
        showScreen("cameraScreen");
        return;
      }
      roll.film=id;
      await put("rolls",roll);
    }
  } else {
    localStorage.setItem("grainroom-free-film",id);
  }
  state.film=id;renderFilms();renderRollInfo();updateLiveFilter();showScreen("cameraScreen");
}
function showScreen(id){$$(".screen").forEach(s=>s.classList.toggle("active",s.id===id));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.screen===id));if(id==="filmsScreen")renderFilms();if(id==="rollsScreen")renderLibrary();window.scrollTo({top:0,behavior:"smooth"});}
function setMode(mode){state.mode=mode;$$(".mode-option").forEach(b=>b.classList.toggle("selected",b.dataset.mode===mode));if(mode==="free"){state.film=localStorage.getItem("grainroom-free-film")||state.film;}else{const r=activeRoll();if(r)state.film=r.film;}renderRollInfo();renderFilms();updateLiveFilter();}
function updateLiveFilter(){const f=currentFilm();$("#cameraVideo").style.setProperty("--unused","");$("#cameraVideo").style.filter=f.filter;}
async function startCamera(){try{if(state.stream)state.stream.getTracks().forEach(t=>t.stop());const constraints={audio:false,video:{facingMode:{ideal:state.facing},width:{ideal:1920},height:{ideal:1440}}};state.stream=await navigator.mediaDevices.getUserMedia(constraints);const video=$("#cameraVideo");video.srcObject=state.stream;await video.play();$("#cameraPlaceholder").style.display="none";$("#shutterBtn").disabled=false;updateLiveFilter();}catch(err){$("#cameraPlaceholder").innerHTML=`<div class="placeholder-icon">◉</div><p>Camera unavailable.</p><small>${escapeHtml(err.message||"Allow camera access and try again.")}</small><button id="retryCameraBtn" class="primary-button">TRY AGAIN</button>`;$("#retryCameraBtn").addEventListener("click",startCamera);}}
async function flipCamera(){state.facing=state.facing==="environment"?"user":"environment";if(state.stream)await startCamera();}
async function toggleFlash(){if(!state.stream)return;const track=state.stream.getVideoTracks()[0];const caps=track.getCapabilities?.();if(!caps?.torch){alert("Torch flash is not supported by this browser or camera. You can still take photos.");return;}try{state.flash=!state.flash;await track.applyConstraints({advanced:[{torch:state.flash}]});$("#flashLabel").textContent=state.flash?"FLASH ON":"FLASH OFF";$("#flashIndicator").classList.toggle("on",state.flash);}catch(e){state.flash=false;alert("Couldn't enable the camera torch.");}}
function setting(id){return $("#"+id).checked;}
function processImage(video){const canvas=$("#processingCanvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});let w=video.videoWidth,h=video.videoHeight;if(!w||!h)throw new Error("Camera is not ready yet.");const max=2400,scale=Math.min(1,max/Math.max(w,h));w=Math.round(w*scale);h=Math.round(h*scale);canvas.width=w;canvas.height=h;ctx.save();if(state.facing==="user"){ctx.translate(w,0);ctx.scale(-1,1);}ctx.filter=currentFilm().filter;ctx.drawImage(video,0,0,w,h);ctx.restore();ctx.filter="none";const image=ctx.getImageData(0,0,w,h),d=image.data;const grain=setting("grainToggle");const vignette=setting("vignetteToggle");const leak=setting("leakToggle");const amount=grain?12:0;for(let y=0;y<h;y++){for(let x=0;x<w;x++){const i=(y*w+x)*4;let v=1;if(vignette){const dx=(x-w/2)/(w/2),dy=(y-h/2)/(h/2);v=1-.24*Math.min(1,dx*dx+dy*dy);}const n=amount?(Math.random()-.5)*amount:0;d[i]=Math.max(0,Math.min(255,d[i]*v+n));d[i+1]=Math.max(0,Math.min(255,d[i+1]*v+n));d[i+2]=Math.max(0,Math.min(255,d[i+2]*v+n));}}ctx.putImageData(image,0,0);
  if(leak){const g=ctx.createRadialGradient(Math.random()*w,Math.random()*h,0,Math.random()*w,Math.random()*h,Math.max(w,h)*.55);g.addColorStop(0,"rgba(255,120,35,.18)");g.addColorStop(.45,"rgba(255,90,20,.07)");g.addColorStop(1,"rgba(255,70,10,0)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
  if(setting("borderToggle")){const b=Math.max(18,Math.round(w*.025));ctx.fillStyle="#eee9d8";ctx.fillRect(0,0,w,b);ctx.fillRect(0,h-b,w,b);ctx.fillRect(0,0,b,h);ctx.fillRect(w-b,0,b,h);}
  if(setting("dateToggle")){const size=Math.max(14,Math.round(w*.025));ctx.font=`bold ${size}px monospace`;ctx.textAlign="right";ctx.fillStyle="#ff9b42";ctx.shadowColor="rgba(30,10,0,.7)";ctx.shadowBlur=2;ctx.fillText(dateText(),w-Math.max(20,w*.045),h-Math.max(24,h*.045));ctx.shadowBlur=0;}
  return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Could not create photo.")),"image/jpeg",.94));}
async function capture(){if(!state.stream){await startCamera();return;}const roll=state.mode==="roll"?activeRoll():null;if(state.mode==="roll"&&!roll){$("#rollDialog").showModal();return;}const count=roll?state.photos.filter(p=>p.rollId===roll.id).length:0;if(roll&&count>=roll.limit){alert("This roll is full. Start a new roll to keep shooting.");return;}const button=$("#shutterBtn");button.disabled=true;try{const blob=await processImage($("#cameraVideo"));const photo={id:makeId(),blob,film:state.film,rollId:roll?.id||null,mode:state.mode,created:Date.now(),effects:{border:setting("borderToggle"),date:setting("dateToggle"),leak:setting("leakToggle"),grain:setting("grainToggle"),vignette:setting("vignetteToggle")}};await put("photos",photo);await refreshData();button.classList.add("captured");setTimeout(()=>button.classList.remove("captured"),180);}catch(e){alert(e.message||"Couldn't take photo.");}finally{button.disabled=false;}}
async function createRoll(film,length){const existing=state.rolls;const number=Math.max(0,...existing.map(r=>r.number||0))+1;const roll={id:makeId(),film,limit:Number(length),number,created:Date.now(),closed:false};const old=activeRoll();if(old){old.closed=true;await put("rolls",old);}await put("rolls",roll);state.film=film;state.rollLength=Number(length);state.mode="roll";$$(".mode-option").forEach(b=>b.classList.toggle("selected",b.dataset.mode==="roll"));await refreshData();renderFilms();updateLiveFilter();}
function openRollDialog(){$("#rollFilmSelect").innerHTML=FILMS.map(f=>`<option value="${f.id}" ${f.id===state.film?"selected":""}>${f.name}</option>`).join("");$("#rollLengthSelect").value=$("#rollLength").value||"24";$("#rollDialog").showModal();}
async function openPhoto(id){const p=await getOne("photos",id);if(!p)return;state.activePhoto=p;$("#largePhoto").src=URL.createObjectURL(p.blob);$("#photoFilmMeta").textContent=`${filmById(p.film).name.toUpperCase()} · ${p.mode==="free"?"FREE SHOOT":"FILM ROLL"}`;$("#photoDateMeta").textContent=new Date(p.created).toLocaleString();$("#photoDialog").showModal();}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
function downloadCurrentPhoto(){if(state.activePhoto)downloadBlob(state.activePhoto.blob,`grainroom-${filmById(state.activePhoto.film).id}-${dateText(state.activePhoto.created).replaceAll("/","-")}.jpg`);}
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
async function makeZip(entries){
  const enc=new TextEncoder(),local=[],central=[];let offset=0;
  const u16=(v)=>new Uint8Array([v&255,(v>>>8)&255]);
  const u32=(v)=>new Uint8Array([v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]);
  const join=(parts)=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;};
  for(const entry of entries){
    const name=enc.encode(entry.name),data=new Uint8Array(await entry.blob.arrayBuffer()),crc=crc32(data);
    const header=join([u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),name]);
    local.push(header,data);
    const dir=join([u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]);
    central.push(dir);offset+=header.length+data.length;
  }
  const centralBytes=join(central),end=join([u32(0x06054b50),u16(0),u16(0),u16(entries.length),u16(entries.length),u32(centralBytes.length),u32(offset),u16(0)]);
  return new Blob([...local,centralBytes,end],{type:"application/zip"});
}
async function downloadAll(){
  if(!state.photos.length)return;
  const entries=state.photos.map((p,i)=>({name:`grainroom/${filmById(p.film).id}-${String(i+1).padStart(3,"0")}.jpg`,blob:p.blob}));
  const blob=await makeZip(entries);downloadBlob(blob,"grainroom-photos.zip");
}

function bind(){ $$(".nav-item").forEach(b=>b.addEventListener("click",()=>showScreen(b.dataset.screen)));$$("[data-go]").forEach(b=>b.addEventListener("click",()=>showScreen("cameraScreen")));$$(".mode-option").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));$("#settingsBtn").addEventListener("click",()=>$("#settingsDialog").showModal());$("#startCameraBtn").addEventListener("click",startCamera);$("#shutterBtn").addEventListener("click",capture);$("#flipCameraBtn").addEventListener("click",flipCamera);$("#flashBtn").addEventListener("click",toggleFlash);$("#filmQuickBtn").addEventListener("click",()=>showScreen("filmsScreen"));$("#effectsQuickBtn").addEventListener("click",()=>$("#settingsDialog").showModal());$("#newRollBtn").addEventListener("click",openRollDialog);$("#rollForm").addEventListener("submit",async e=>{e.preventDefault();await createRoll($("#rollFilmSelect").value,$("#rollLengthSelect").value);$("#rollDialog").close();});$$("[data-close]").forEach(b=>b.addEventListener("click",()=>$("#"+b.dataset.close).close()));$("#closePhotoBtn").addEventListener("click",()=>$("#photoDialog").close());$("#downloadPhotoBtn").addEventListener("click",downloadCurrentPhoto);$("#downloadAllBtn").addEventListener("click",downloadAll);$("#rollLength").addEventListener("change",e=>state.rollLength=Number(e.target.value));["borderToggle","dateToggle","leakToggle","grainToggle","vignetteToggle"].forEach(id=>$("#"+id).addEventListener("change",renderRollInfo));$("#installBtn").addEventListener("click",async()=>{if(state.deferredInstall){state.deferredInstall.prompt();await state.deferredInstall.userChoice;state.deferredInstall=null;$("#installBtn").hidden=true;}});}
function initDefaults(){const saved=JSON.parse(localStorage.getItem("grainroom-effects")||"{}");for(const [key,value] of Object.entries(saved)){const el=$("#"+key);if(el)el.checked=value;}["borderToggle","dateToggle","leakToggle","grainToggle","vignetteToggle"].forEach(id=>{$("#"+id).addEventListener("change",()=>{const data={};["borderToggle","dateToggle","leakToggle","grainToggle","vignetteToggle"].forEach(k=>data[k]=$("#"+k).checked);localStorage.setItem("grainroom-effects",JSON.stringify(data));});});}
async function init(){bind();initDefaults();db=await openDB();await refreshData();const roll=activeRoll();if(roll){state.film=roll.film;state.rollLength=roll.limit;}else if(!state.rolls.length){await createRoll("gold",24);}renderFilms();renderRollInfo();updateLiveFilter();$("#shutterBtn").disabled=true;if(!navigator.mediaDevices?.getUserMedia){$("#cameraPlaceholder").innerHTML="<div class='placeholder-icon'>◉</div><p>Camera API unavailable.</p><small>Open this site over HTTPS in a supported browser.</small>";}if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(console.warn);}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();state.deferredInstall=e;$("#installBtn").hidden=false;});
window.addEventListener("pagehide",()=>{if(state.stream)state.stream.getTracks().forEach(t=>t.stop());});
init().catch(err=>{console.error(err);alert("Grainroom couldn't start. Please reload the page.");});
