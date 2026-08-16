const LIBRARY={"root":[{"title":"COVER / GRAPHICS","type":"folder","children":[{"title":"COVER / GRAPHIC 01","image":"assets/cover-graphics/cover-01.jpg"},{"title":"COVER / GRAPHIC 02","image":"assets/cover-graphics/cover-02.jpg"},{"title":"COVER / GRAPHIC 03","image":"assets/cover-graphics/cover-03.jpg"},{"title":"COVER / GRAPHIC 04","image":"assets/cover-graphics/cover-04.jpg"},{"title":"COVER / GRAPHIC 05","image":"assets/cover-graphics/cover-05.jpg"}]},{"title":"MIX MEDIA","type":"folder","children":[{"title":"XOXO / FREAK COLLECTION","type":"folder","children":[{"title":"XOXO / FREAK 01","image":"assets/mix-media/xoxo-freak-collection/xoxo-freak-01.jpg"},{"title":"XOXO / FREAK 02","image":"assets/mix-media/xoxo-freak-collection/xoxo-freak-02.jpg"},{"title":"XOXO / FREAK 03","image":"assets/mix-media/xoxo-freak-collection/xoxo-freak-03.jpg"},{"title":"XOXO / FREAK 04","image":"assets/mix-media/xoxo-freak-collection/xoxo-freak-04.jpg"},{"title":"XOXO / FREAK 05","image":"assets/mix-media/xoxo-freak-collection/xoxo-freak-05.jpg"},{"title":"XOXO / FREAK 06","image":"assets/mix-media/xoxo-freak-collection/xoxo-freak-06.jpg"},{"title":"XOXO / FREAK 07","image":"assets/mix-media/xoxo-freak-collection/xoxo-freak-07.jpg"}]},{"title":"XOXO PARIS","type":"folder","children":[{"title":"XOXO PARIS 01","image":"assets/mix-media/xoxo-paris/xoxo-paris-01.jpg"},{"title":"XOXO PARIS 02","image":"assets/mix-media/xoxo-paris/xoxo-paris-02.jpg"},{"title":"XOXO PARIS 03","image":"assets/mix-media/xoxo-paris/xoxo-paris-03.jpg"},{"title":"XOXO PARIS 04","image":"assets/mix-media/xoxo-paris/xoxo-paris-04.jpg"}]},{"title":"BALLIN / SEXTAPE","type":"folder","children":[{"title":"BALLIN / SEXTAPE 01","image":"assets/mix-media/ballin-sextape/ballin-01.jpg"},{"title":"BALLIN / SEXTAPE 02","image":"assets/mix-media/ballin-sextape/ballin-02.jpg"},{"title":"BALLIN / SEXTAPE 03","image":"assets/mix-media/ballin-sextape/ballin-03.jpg"},{"title":"BALLIN / SEXTAPE 04","image":"assets/mix-media/ballin-sextape/ballin-04.jpg"}]}]},{"title":"FASHION","type":"folder","children":[{"title":"COMING SOON","type":"disabled"}]},{"title":"BEATS","type":"folder","children":[{"title":"EDM","type":"folder","children":[{"title":"GRAPES","audio":"assets/audio/edm/grapes-cmaj-125.mp3","bpm":125,"key":"Cmaj"},{"title":"XCX RMX","audio":"assets/audio/edm/xcx-rmx-128-cmajor.mp3","bpm":128,"key":"Cmaj"},{"title":"NACHTARA NO8","audio":"assets/audio/edm/nachtara-no8-demo.mp3","bpm":null,"key":"—"}]},{"title":"TRAP","type":"folder","children":[{"title":"ZYN / JOEYREVERSE","audio":"assets/audio/trap/zyn-126-fsharpmin.mp3","bpm":126,"key":"F#min"},{"title":"CALL & COLLECT","audio":"assets/audio/trap/call-collect-90-fmin.mp3","bpm":90,"key":"Fmin"},{"title":"TOUCH ME I'M SICK","audio":"assets/audio/trap/touch-me-im-sick-149.mp3","bpm":149,"key":"—"},{"title":"BOSSMOVE","audio":"assets/audio/trap/bossmove-144.mp3","bpm":144,"key":"—"},{"title":"2THEBANKK","audio":"assets/audio/trap/2thebankk-145-fsharpmin.mp3","bpm":145,"key":"F#min"}]}]},{"title":"DJ SETS","type":"folder","children":[{"title":"SETS WILL BE ADDED LATER","type":"disabled"}]}]};

let stack=[{title:"ROOT",items:LIBRARY.root}], selected=0, viewerItems=[], viewerIndex=0;
let dragging=false, jogY=0, jogRotation=0, tempo=0;
const $=id=>document.getElementById(id);
const audio=$("audio");

function items(){ return stack[stack.length-1].items || [] }
function current(){ return items()[selected] }
function itemType(x){
  if(!x) return "—";
  if(x.type==="folder") return "FOLDER";
  if(x.type==="disabled") return "—";
  if(x.audio) return "AUDIO";
  if(x.image) return "IMAGE";
  return "ITEM";
}
function fmtTime(sec){
  if(!isFinite(sec)||sec<0) return "--:--";
  sec=Math.floor(sec);
  const h=Math.floor(sec/3600), m=Math.floor((sec%3600)/60), s=sec%60;
  return h ? `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}` : `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}
function setDate(){
  const d=new Date();
  $("lcdDate").textContent=`${d.getFullYear()} ${String(d.getMonth()+1).padStart(2,"0")}`;
}
function render(){
  const list=items(), x=current();
  $("rows").innerHTML=list.map((item,i)=>`
    <div class="row ${i===selected?"active":""}" data-i="${i}">
      <span>${String(i+1).padStart(3,"0")}↪</span>
      <span>${item.title}</span>
      <span class="rowType">${itemType(item)}</span>
    </div>`).join("");

  document.querySelectorAll(".row").forEach(row=>{
    row.onclick=()=>{selected=+row.dataset.i; render()};
    row.ondblclick=openCurrent;
  });

  const path=stack.map(s=>s.title).join(" > ");
  $("crumb").textContent=path;
  $("topGenre").textContent=`[ ${stack[stack.length-1].title} ]`;
  $("itemCount").textContent=`${String(list.length).padStart(2,"0")} ITEMS`;
  $("positionLabel").textContent=list.length?`${selected+1} / ${list.length}`:"0 / 0";
  $("trackNum").textContent=String(selected+1).padStart(2,"0");

  $("infoTitle").textContent=x?.title || "NO MEDIA";
  $("bpm").textContent=x?.bpm ? (x.bpm*(1+tempo/100)).toFixed(1) : "—";
  $("key").textContent=x?.key || "—";
  $("type").textContent=itemType(x);

  const preview=$("preview"), folder=$("folderPreview");
  if(x?.image){
    preview.style.backgroundImage=`url("${x.image}")`;
    folder.style.display="none";
    $("previewLabel").textContent="ENTER — FULLSCREEN";
  }else{
    preview.style.backgroundImage="none";
    folder.style.display="flex";
    $("folderName").textContent=x?.title || "NO DISC";
    $("folderCount").textContent=x?.type==="folder" ? `${(x.children||[]).length} ITEMS` : x?.audio ? "LOAD AUDIO" : "NO MEDIA";
    $("previewLabel").textContent=x?.type==="folder" ? "ENTER — OPEN FOLDER" : x?.audio ? "ENTER — LOAD TRACK" : "SELECT / ENTER";
  }

  if(!x?.audio){
    $("duration").textContent=x?.type==="folder" ? `${String((x.children||[]).length).padStart(2,"0")} FILES` : "--:--";
  } else if(audio.src && decodeURI(audio.src).endsWith(x.audio) && isFinite(audio.duration)){
    $("duration").textContent=fmtTime(audio.duration);
  } else {
    $("duration").textContent="--:--";
  }
  drawWave();
}
function move(delta){
  const list=items(); if(!list.length) return;
  selected=(selected+delta+list.length)%list.length;
  render();
}
function openCurrent(){
  const x=current(); if(!x || x.type==="disabled") return;
  if(x.type==="folder"){
    audio.pause();
    stack.push({title:x.title,items:x.children||[]});
    selected=0; render(); return;
  }
  if(x.image){
    viewerItems=items().filter(i=>i.image);
    viewerIndex=viewerItems.indexOf(x);
    showViewer(); return;
  }
  if(x.audio){
    const same=audio.src && decodeURI(audio.src).endsWith(x.audio);
    if(!same){
      audio.src=x.audio;
      audio.playbackRate=1+tempo/100;
      audio.play();
    }else togglePlay();
  }
}
function back(){
  if(stack.length>1){
    audio.pause();
    stack.pop(); selected=0; render();
  }
}
function togglePlay(){
  const x=current();
  if(!x?.audio){
    if(audio.src){ audio.paused ? audio.play() : audio.pause(); }
    else openCurrent();
    return;
  }
  const same=audio.src && decodeURI(audio.src).endsWith(x.audio);
  if(!same){ audio.src=x.audio; audio.playbackRate=1+tempo/100; audio.play(); }
  else { audio.paused ? audio.play() : audio.pause(); }
}
function cue(){
  if(audio.src){ audio.currentTime=0; $("time").textContent="00:00"; $("playhead").style.left="0%" }
}
function updateAudioState(){
  const playing=!audio.paused && !!audio.src;
  $("status").textContent=playing ? "PLAYING" : audio.src ? "PAUSED" : "READY";
  $("statusDot").classList.toggle("on",playing);
  $("audioLed").classList.toggle("on",playing);
  $("playIcon").textContent=playing ? "Ⅱ" : "▶";
  $("jogText").textContent=playing ? "PLAY" : "BROWSE";
}
function showViewer(){
  const x=viewerItems[viewerIndex]; if(!x)return;
  $("viewerImg").src=x.image; $("viewerTitle").textContent=x.title; $("viewer").classList.add("open");
}
function viewerMove(n){
  if(!viewerItems.length)return;
  viewerIndex=(viewerIndex+n+viewerItems.length)%viewerItems.length; showViewer();
}
function drawWave(){
  const c=$("wave"),ctx=c.getContext("2d"),w=c.width,h=c.height;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle="#55606c"; ctx.lineWidth=1; ctx.beginPath();
  let seed=(selected+1)*991 + stack.length*123;
  for(let x=0;x<w;x++){
    seed=(seed*9301+49297)%233280;
    const amp=(seed/233280-.5)*h*.7*(.48+Math.abs(Math.sin(x*.033)));
    const y=h/2+amp;
    x?ctx.lineTo(x,y):ctx.moveTo(x,y);
  }
  ctx.stroke();
  ctx.strokeStyle="rgba(210,220,225,.35)"; ctx.beginPath(); ctx.moveTo(0,h/2); ctx.lineTo(w,h/2); ctx.stroke();
}
function seekFromPointer(e){
  if(!audio.duration) return;
  const r=$("waveArea").getBoundingClientRect();
  const ratio=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
  audio.currentTime=audio.duration*ratio;
}
audio.addEventListener("loadedmetadata",()=>{ $("duration").textContent=fmtTime(audio.duration); updateAudioState(); });
audio.addEventListener("play",updateAudioState);
audio.addEventListener("pause",updateAudioState);
audio.addEventListener("ended",()=>{ $("status").textContent="READY"; updateAudioState(); });
audio.addEventListener("timeupdate",()=>{
  $("time").textContent=fmtTime(audio.currentTime).replace(/^0:/,"");
  $("playhead").style.left=(audio.duration?audio.currentTime/audio.duration*100:0)+"%";
});
audio.addEventListener("error",()=>{$("status").textContent="AUDIO ERROR";updateAudioState()});

$("prev").onclick=()=>move(-1);
$("next").onclick=()=>move(1);
$("enter").onclick=openCurrent;
$("back").onclick=back;
$("play").onclick=togglePlay;
$("cue").onclick=cue;
$("infoButton").onclick=()=>{ const x=current(); if(x?.image) openCurrent(); else if(x?.audio) togglePlay(); else openCurrent(); };
$("close").onclick=()=>$("viewer").classList.remove("open");
$("vprev").onclick=()=>viewerMove(-1);
$("vnext").onclick=()=>viewerMove(1);
$("tempo").oninput=e=>{
  tempo=+e.target.value;
  $("tempoText").textContent=`${tempo>=0?"+":""}${tempo.toFixed(1)}%`;
  audio.playbackRate=1+tempo/100;
  render();
};
$("waveArea").addEventListener("pointerdown",seekFromPointer);

window.addEventListener("keydown",e=>{
  if($("viewer").classList.contains("open")){
    if(e.key==="Escape") $("viewer").classList.remove("open");
    if(e.key==="ArrowLeft") viewerMove(-1);
    if(e.key==="ArrowRight") viewerMove(1);
    return;
  }
  if(e.key==="ArrowUp"){e.preventDefault();move(-1)}
  if(e.key==="ArrowDown"){e.preventDefault();move(1)}
  if(e.key==="ArrowLeft"||e.key==="Backspace"){e.preventDefault();back()}
  if(e.key==="Enter"){e.preventDefault();openCurrent()}
  if(e.code==="Space"){e.preventDefault();togglePlay()}
  if(e.key.toLowerCase()==="c"){e.preventDefault();cue()}
});

const jog=$("jog");
jog.addEventListener("wheel",e=>{e.preventDefault();move(e.deltaY>0?1:-1)},{passive:false});
jog.addEventListener("pointerdown",e=>{dragging=true;jogY=e.clientY;jog.setPointerCapture(e.pointerId)});
jog.addEventListener("pointermove",e=>{
  if(!dragging)return;
  const d=e.clientY-jogY;
  if(Math.abs(d)>9){
    move(d>0?1:-1);
    jogRotation+=d>0?12:-12;
    jog.style.transform=`rotate(${jogRotation}deg)`;
    jogY=e.clientY;
  }
});
jog.addEventListener("pointerup",()=>dragging=false);
jog.addEventListener("dblclick",openCurrent);

setDate(); render(); updateAudioState();
