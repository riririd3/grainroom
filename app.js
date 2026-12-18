const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

const FILMS = [
  {id:"gold",name:"Gold 200",tag:"WARM & NOSTALGIC",desc:"Sunlit afternoons, warm reds and golden memories.",swatch:"linear-gradient(135deg,#b77c42,#e2c58b 50%,#71805b)",filter:"sepia(.17) saturate(1.22) contrast(1.04)"},
  {id:"portra",name:"Portra 400",tag:"SOFT & NATURAL",desc:"Gentle contrast, calm colors and lovely skin tones.",swatch:"linear-gradient(135deg,#c78f77,#e4c8a7 52%,#82927d)",filter:"saturate(.83) contrast(.91) sepia(.09)"},
  {id:"superia",name:"Superia 400",tag:"COOL & VIBRANT",desc:"Fresh greens, cool shadows and lively everyday color.",swatch:"linear-gradient(135deg,#5d8b70,#91a98c 50%,#6a8da0)",filter:"saturate(1.18) hue-rotate(-7deg) contrast(1.08)"},
  {id:"ultra",name:"UltraMax 400",tag:"BOLD & SUNNY",desc:"Punchy color, stronger contrast and bright-day energy.",swatch:"linear-gradient(135deg,#db9d43,#b84e37 50%,#477c65)",filter:"saturate(1.34) contrast(1.12)"},
  {id:"tri",name:"Tri-X 400",tag:"TIMELESS MONO",desc:"Expressive monochrome with a documentary mood.",swatch:"linear-gradient(135deg,#242522,#88877b 50%,#d3d0bf)",filter:"grayscale(1) contrast(1.2)"},
  {id:"chrome",name:"Slide 100",tag:"CRISP & DREAMY",desc:"Deep color, cool shadows and luminous highlights.",swatch:"linear-gradient(135deg,#597c91,#b8b98d 48%,#d7a45c)",filter:"saturate(1.28) contrast(1.15) hue-rotate(5deg)"},
  {id:"ektar",name:"Ektar 100",tag:"RICH & SATURATED",desc:"Bold reds, vivid blues and crisp daylight color.",swatch:"linear-gradient(135deg,#c94e37,#e2b35c 48%,#427b91)",filter:"saturate(1.48) contrast(1.16)"},
  {id:"tungsten",name:"Tungsten 800",tag:"NIGHT & NEON",desc:"Cool blue shadows with warm highlights for city nights.",swatch:"linear-gradient(135deg,#263c68,#a34f61 50%,#e3a65b)",filter:"saturate(1.2) hue-rotate(12deg) contrast(1.08)"},
  {id:"portra800",name:"Portra 800",tag:"SOFT LOW LIGHT",desc:"Warm muted tones with a gentle low-light character.",swatch:"linear-gradient(135deg,#9b6d58,#c8a17b 50%,#536e61)",filter:"saturate(.9) sepia(.13) contrast(.94)"},
  {id:"hp5",name:"HP5 400",tag:"GRAINY MONO",desc:"Flexible black and white with a softer tonal range.",swatch:"linear-gradient(135deg,#34342f,#77766c 50%,#c4c0b0)",filter:"grayscale(1) contrast(1.04)"},
  {id:"acros",name:"Acros 100",tag:"FINE MONO",desc:"Clean monochrome, deep blacks and delicate highlights.",swatch:"linear-gradient(135deg,#111310,#77786f 50%,#e0ddcf)",filter:"grayscale(1) contrast(1.28) brightness(1.02)"},
  {id:"velvia",name:"Velvia 50",tag:"VIVID & DRAMATIC",desc:"Rich slide-film color, lush greens, deep blues and punchy contrast.",swatch:"linear-gradient(135deg,#286b46,#4d9c83 45%,#d6a64c)",filter:"saturate(1.62) contrast(1.22) hue-rotate(-3deg) brightness(1.01)"},
  {id:"fuji400",name:"Color 400",tag:"FRESH & EVERYDAY",desc:"Airy colors, cool greens and a relaxed snapshot feel.",swatch:"linear-gradient(135deg,#739b82,#c0c9a0 50%,#7894a8)",filter:"saturate(1.08) hue-rotate(-4deg) contrast(.98)"}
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
function updateLiveFilter(){const f=currentFilm();$("#cameraVideo").style.setProperty("--unused","");$("#cameraVideo").style.filter=f.filter;updatePreviewRatio();}
function updatePreviewRatio(){const ratio=$("#aspectRatio")?.value||"3:2";const [w,h]=ratio.split(":");const viewfinder=$(".viewfinder");if(viewfinder)viewfinder.style.aspectRatio=`${w} / ${h}`;}
async function startCamera(){try{if(state.stream)state.stream.getTracks().forEach(t=>t.stop());const constraints={audio:false,video:{facingMode:{ideal:state.facing},width:{ideal:1920},height:{ideal:1440}}};state.stream=await navigator.mediaDevices.getUserMedia(constraints);const video=$("#cameraVideo");video.srcObject=state.stream;await video.play();$("#cameraPlaceholder").style.display="none";$("#shutterBtn").disabled=false;updateLiveFilter();}catch(err){$("#cameraPlaceholder").innerHTML=`<div class="placeholder-icon">◉</div><p>Camera unavailable.</p><small>${escapeHtml(err.message||"Allow camera access and try again.")}</small><button id="retryCameraBtn" class="primary-button">TRY AGAIN</button>`;$("#retryCameraBtn").addEventListener("click",startCamera);}}
async function flipCamera(){state.facing=state.facing==="environment"?"user":"environment";if(state.stream)await startCamera();}
async function toggleFlash(){if(!state.stream)return;const track=state.stream.getVideoTracks()[0];const caps=track.getCapabilities?.();if(!caps?.torch){alert("Torch flash is not supported by this browser or camera. You can still take photos.");return;}try{state.flash=!state.flash;await track.applyConstraints({advanced:[{torch:state.flash}]});$("#flashLabel").textContent=state.flash?"FLASH ON":"FLASH OFF";$("#flashIndicator").classList.toggle("on",state.flash);}catch(e){state.flash=false;alert("Couldn't enable the camera torch.");}}
function setting(id){return $("#"+id).checked;}
function drawDigitalDate(ctx,w,h){
  // Classic compact orange-red LCD date imprint, like a late-90s point-and-shoot.
  const stamp=new Date();
  const value=`${String(stamp.getFullYear()).slice(-2)}.${String(stamp.getMonth()+1).padStart(2,"0")}.${String(stamp.getDate()).padStart(2,"0")}`;
  const unit=Math.max(2,Math.round(w*.0032)), digitW=unit*5, digitH=unit*8, gap=unit*1.45;
  const total=value.length*(digitW+gap)-gap;
  const x0=w-total-Math.max(22,w*.045), y0=h-digitH-Math.max(22,h*.055);
  const segments={"0":[1,1,1,1,1,1,0],"1":[0,1,1,0,0,0,0],"2":[1,1,0,1,1,0,1],"3":[1,1,1,1,0,0,1],"4":[0,1,1,0,0,1,1],"5":[1,0,1,1,0,1,1],"6":[1,0,1,1,1,1,1],"7":[1,1,1,0,0,0,0],"8":[1,1,1,1,1,1,1],"9":[1,1,1,1,0,1,1]};
  ctx.save();ctx.globalAlpha=.88;ctx.fillStyle="#ff6a32";ctx.shadowColor="rgba(255,72,28,.7)";ctx.shadowBlur=unit*1.25;
  let x=x0;
  for(const ch of value){
    if(ch==="."){ctx.fillRect(x+unit,y0+digitH-unit*1.5,unit,unit);x+=unit*1.8;continue;}
    const t=unit,mid=y0+digitH/2;
    const rects=[[x+t,y0,digitW-2*t,t],[x+digitW-t,y0+t,t,digitH/2-1.5*t],[x+digitW-t,mid+t/2,t,digitH/2-1.5*t],[x+t,y0+digitH-t,digitW-2*t,t],[x,mid+t/2,t,digitH/2-1.5*t],[x,y0+t,t,digitH/2-1.5*t],[x+t,mid-t/2,digitW-2*t,t]];
    segments[ch].forEach((on,i)=>{if(on)ctx.fillRect(...rects[i]);});x+=digitW+gap;
  }
  ctx.restore();
}
function roundedRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function addSprocketBorder(sourceCanvas){
  // Horizontal 35mm negative strip with printed rails and rounded perforations.
  const w=sourceCanvas.width,h=sourceCanvas.height,rail=Math.max(42,Math.round(h*.105));
  const out=document.createElement("canvas");out.width=w;out.height=h+rail*2;
  const c=out.getContext("2d");c.fillStyle="#171914";c.fillRect(0,0,w,out.height);c.drawImage(sourceCanvas,0,rail,w,h);
  const topGrad=c.createLinearGradient(0,0,0,rail);topGrad.addColorStop(0,"#171914");topGrad.addColorStop(.5,"#34362c");topGrad.addColorStop(1,"#24271f");
  const bottomGrad=c.createLinearGradient(0,rail+h,0,out.height);bottomGrad.addColorStop(0,"#24271f");bottomGrad.addColorStop(.55,"#34362c");bottomGrad.addColorStop(1,"#171914");
  c.fillStyle=topGrad;c.fillRect(0,0,w,rail);c.fillStyle=bottomGrad;c.fillRect(0,rail+h,w,rail);
  c.strokeStyle="rgba(220,205,158,.42)";c.lineWidth=1;c.beginPath();c.moveTo(0,rail-.5);c.lineTo(w,rail-.5);c.moveTo(0,rail+h+.5);c.lineTo(w,rail+h+.5);c.stroke();
  const holeW=Math.max(25,Math.round(rail*.46)),holeH=Math.max(20,Math.round(rail*.62)),margin=Math.round(holeW*.55),step=Math.max(holeW+Math.round(holeW*.78),Math.round(w/14)),count=Math.ceil((w-2*margin)/step)+1;
  for(let i=0;i<count;i++){const x=margin+i*step-holeW/2;for(const y of [Math.round((rail-holeH)/2),rail+h+Math.round((rail-holeH)/2)]){roundedRect(c,x,y,holeW,holeH,Math.max(5,Math.round(holeW*.2)));c.fillStyle="#050605";c.fill();c.strokeStyle="rgba(211,202,169,.48)";c.lineWidth=1;c.stroke();}}
  c.fillStyle="#d8c99a";c.font=`700 ${Math.round(rail*.43)}px Arial, sans-serif`;c.textBaseline="middle";
  c.fillText("KODAK 200-8",Math.round(w*.23),rail*.25);c.fillText("KODAK 200-8",Math.round(w*.73),rail*.25);
  c.font=`700 ${Math.round(rail*.54)}px Arial, sans-serif`;c.fillText("33",Math.round(w*.012),rail*.25);c.fillText("34",Math.round(w*.585),rail*.25);
  c.fillText("33A",Math.round(w*.28),rail+h+rail*.79);c.fillText("34A",Math.round(w*.59),rail+h+rail*.79);c.fillText("34",Math.round(w*.91),rail+h+rail*.79);
  c.strokeStyle="#d8c99a";c.lineWidth=Math.max(2,Math.round(rail*.055));const tickBase=rail+h+rail*.72,interval=Math.max(8,Math.round(rail*.18));
  for(let x=0;x<w;x+=interval){const major=(Math.round(x/interval)%5===0);c.beginPath();c.moveTo(x,tickBase);c.lineTo(x,tickBase+(major?rail*.25:rail*.12));c.stroke();}
  return out;
}
function addLightLeak(ctx,w,h){
  // Keep the flare attached to one edge. This avoids the detached, uneven
  // radial-gradient blobs from the previous version.
  const edge=Math.floor(Math.random()*4), strength=.08+Math.random()*.07;
  ctx.save();ctx.globalCompositeOperation="screen";
  if(edge===0||edge===1){
    const fromLeft=edge===0, g=ctx.createLinearGradient(fromLeft?0:w,0,fromLeft?w*.28:w*.72,0);
    g.addColorStop(0,`rgba(255,105,35,${strength})`);g.addColorStop(.35,`rgba(255,155,75,${strength*.48})`);g.addColorStop(1,"rgba(255,150,70,0)");
    ctx.fillStyle=g;ctx.fillRect(fromLeft?0:w*.72,0,w*.28,h);
    const bandY=h*(.18+Math.random()*.62), bandH=h*(.06+Math.random()*.12);
    const band=ctx.createLinearGradient(0,bandY,0,bandY+bandH);
    band.addColorStop(0,"rgba(255,90,35,0)");band.addColorStop(.5,`rgba(255,125,50,${strength*.6})`);band.addColorStop(1,"rgba(255,90,35,0)");
    ctx.fillStyle=band;ctx.fillRect(fromLeft?0:w*.72,bandY,w*.28,bandH);
  }else{
    const fromTop=edge===2, g=ctx.createLinearGradient(0,fromTop?0:h,0,fromTop?h*.3:h*.7);
    g.addColorStop(0,`rgba(255,105,35,${strength})`);g.addColorStop(.4,`rgba(255,155,75,${strength*.45})`);g.addColorStop(1,"rgba(255,150,70,0)");
    ctx.fillStyle=g;ctx.fillRect(0,fromTop?0:h*.7,w,h*.3);
    const bandX=w*(.15+Math.random()*.65), bandW=w*(.07+Math.random()*.13);
    const band=ctx.createLinearGradient(bandX,0,bandX+bandW,0);
    band.addColorStop(0,"rgba(255,90,35,0)");band.addColorStop(.5,`rgba(255,125,50,${strength*.55})`);band.addColorStop(1,"rgba(255,90,35,0)");
    ctx.fillStyle=band;ctx.fillRect(bandX,fromTop?0:h*.7,bandW,h*.3);
  }
  ctx.restore();
}
function processImage(video){
  const canvas=$("#processingCanvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
  const vw=video.videoWidth,vh=video.videoHeight;if(!vw||!vh)throw new Error("Camera is not ready yet.");
  const ratio=$("#aspectRatio").value||"3:2",[rw,rh]=ratio.split(":").map(Number),target=rw/rh;
  let cropW=vw,cropH=vh;
  if(vw/vh>target)cropW=vh*target;else cropH=vw/target;
  const sx=(vw-cropW)/2,sy=(vh-cropH)/2;
  const max=2400,scale=Math.min(1,max/Math.max(cropW,cropH));
  const w=Math.round(cropW*scale),h=Math.round(cropH*scale);
  canvas.width=w;canvas.height=h;ctx.save();
  if(state.facing==="user"){ctx.translate(w,0);ctx.scale(-1,1);}
  ctx.filter=currentFilm().filter;ctx.drawImage(video,sx,sy,cropW,cropH,0,0,w,h);ctx.restore();ctx.filter="none";
  const image=ctx.getImageData(0,0,w,h),d=image.data;
  const grain=setting("grainToggle"),vignette=setting("vignetteToggle"),amount=grain?11:0;
  for(let y=0;y<h;y++){for(let x=0;x<w;x++){const i=(y*w+x)*4;let v=1;if(vignette){const dx=(x-w/2)/(w/2),dy=(y-h/2)/(h/2);v=1-.22*Math.min(1,dx*dx+dy*dy);}const n=amount?(Math.random()-.5)*amount:0;d[i]=Math.max(0,Math.min(255,d[i]*v+n));d[i+1]=Math.max(0,Math.min(255,d[i+1]*v+n));d[i+2]=Math.max(0,Math.min(255,d[i+2]*v+n));}}
  ctx.putImageData(image,0,0);
  if(setting("leakToggle"))addLightLeak(ctx,w,h);
  if(setting("dateToggle"))drawDigitalDate(ctx,w,h);
  let output=canvas;
  if(setting("borderToggle"))output=addSprocketBorder(canvas);
  return new Promise((resolve,reject)=>output.toBlob(b=>b?resolve(b):reject(new Error("Could not create photo.")),"image/jpeg",.94));
}
async function capture(){if(!state.stream){await startCamera();return;}const roll=state.mode==="roll"?activeRoll():null;if(state.mode==="roll"&&!roll){$("#rollDialog").showModal();return;}const count=roll?state.photos.filter(p=>p.rollId===roll.id).length:0;if(roll&&count>=roll.limit){alert("This roll is full. Start a new roll to keep shooting.");return;}const button=$("#shutterBtn");button.disabled=true;try{const blob=await processImage($("#cameraVideo"));const photo={id:makeId(),blob,film:state.film,aspectRatio:$("#aspectRatio").value||"3:2",rollId:roll?.id||null,mode:state.mode,created:Date.now(),effects:{border:setting("borderToggle"),date:setting("dateToggle"),leak:setting("leakToggle"),grain:setting("grainToggle"),vignette:setting("vignetteToggle")}};await put("photos",photo);await refreshData();button.classList.add("captured");setTimeout(()=>button.classList.remove("captured"),180);}catch(e){alert(e.message||"Couldn't take photo.");}finally{button.disabled=false;}}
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
function initDefaults(){const saved=JSON.parse(localStorage.getItem("grainroom-effects")||"{}");for(const [key,value] of Object.entries(saved)){const el=$("#"+key);if(el)el.checked=value;}$("#aspectRatio").value=localStorage.getItem("grainroom-aspect-ratio")||"3:2";$("#aspectRatio").addEventListener("change",e=>{localStorage.setItem("grainroom-aspect-ratio",e.target.value);updatePreviewRatio();});["borderToggle","dateToggle","leakToggle","grainToggle","vignetteToggle"].forEach(id=>{$("#"+id).addEventListener("change",()=>{const data={};["borderToggle","dateToggle","leakToggle","grainToggle","vignetteToggle"].forEach(k=>data[k]=$("#"+k).checked);localStorage.setItem("grainroom-effects",JSON.stringify(data));});});}
async function init(){bind();initDefaults();db=await openDB();await refreshData();const roll=activeRoll();if(roll){state.film=roll.film;state.rollLength=roll.limit;}else if(!state.rolls.length){await createRoll("gold",24);}renderFilms();renderRollInfo();updateLiveFilter();$("#shutterBtn").disabled=true;if(!navigator.mediaDevices?.getUserMedia){$("#cameraPlaceholder").innerHTML="<div class='placeholder-icon'>◉</div><p>Camera API unavailable.</p><small>Open this site over HTTPS in a supported browser.</small>";}if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(console.warn);}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();state.deferredInstall=e;$("#installBtn").hidden=false;});
window.addEventListener("pagehide",()=>{if(state.stream)state.stream.getTracks().forEach(t=>t.stop());});
init().catch(err=>{console.error(err);alert("Grainroom couldn't start. Please reload the page.");});
