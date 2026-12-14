"use strict";
(() => {
 const staff = document.querySelector("#staff");
 if (!staff) return;
 const byId = id => document.getElementById(id);
 const rows = byId("tracks"), search = byId("search"), kind = byId("kind"), btn = byId("play"), tempo = byId("tempo"), status = byId("demo-status");
 const riffs = [
  {title:"Открытая струна",kind:"Простой",label:"01",bpm:96,notes:[[5,0],[5,3],[5,5],[5,3],[5,0],[4,2],[4,0],[5,3]]},
  {title:"Тёплый перебор",kind:"Простой",label:"02",bpm:82,notes:[[4,0],[3,2],[2,2],[1,1],[0,0],[1,1],[2,2],[3,2]]},
  {title:"Вечерний рифф",kind:"Средний",label:"03",bpm:116,notes:[[5,0],[4,2],[3,2],[2,0],[1,3],[0,3],[1,0],[3,2]]}
 ];
 const tuning = [64,59,55,50,45,40];
 let track = riffs[0], step = 0, playing = false, timer, audio, activeVoice, generation = 0;
 function shape(tag,attrs,label) {
   const el=document.createElementNS("http://www.w3.org/2000/svg",tag);
   Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,value));
   if (label !== undefined) el.textContent=label;
   staff.append(el);
 }
 function draw(active=-1) {
   staff.replaceChildren();
   if(active>=0) shape("rect",{x:47+active*49,y:12,width:43,height:148,rx:5,class:"cursor"});
   ["e","B","G","D","A","E"].forEach((str,i)=>{
     const y=30+i*22;shape("line",{x1:35,x2:432,y1:y,y2:y,class:"staff-line"});shape("text",{x:12,y:y+5,class:"fret"},str);
   });
   shape("line",{x1:240,x2:240,y1:30,y2:140,class:"staff-line"});
   track.notes.forEach(([s,f],i)=>shape("text",{x:69+i*49,y:35+s*22,"text-anchor":"middle",class:i===active?"fret active":"fret"},String(f)));
 }
 function syncBpm(){byId("bpm").textContent=tempo.value+" BPM"}
 function stop() {
   generation++;playing=false;clearTimeout(timer);if(activeVoice){activeVoice.disconnect();activeVoice=null}btn.textContent="Играть";draw();
 }
 function playNote(note) {
   const [s,f]=note, now=audio.currentTime;
   const osc=audio.createOscillator(), gain=audio.createGain();
   osc.type="triangle";osc.frequency.value=440*2**((tuning[s]+f-69)/12);
   gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.15,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.37);
   osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(now+.4);
   activeVoice=gain;osc.onended=()=>{if(activeVoice===gain)activeVoice=null};
 }
 function tick(){if(!playing)return;draw(step);playNote(track.notes[step]);step=(step+1)%track.notes.length;timer=setTimeout(tick,30000/Number(tempo.value))}
 function render(){
   rows.replaceChildren();
   const shown=riffs.filter(r=>r.title.toLowerCase().includes(search.value.trim().toLowerCase())&&(!kind.value||r.kind===kind.value));
   if(!shown.length){const p=document.createElement("p");p.className="muted";p.textContent=" Ничего не нашлось.";rows.append(p)}
   for(const r of shown){
     const b=document.createElement("button"), badge=document.createElement("b"), info=document.createElement("span"), meta=document.createElement("small");
     b.type="button";b.className="track";b.setAttribute("aria-pressed",String(r===track));badge.textContent=r.label;info.textContent=r.title;meta.textContent=r.kind+" · "+r.bpm+" BPM";info.append(meta);b.append(badge,info);
     b.addEventListener("click",()=>{stop();track=r;step=0;tempo.value=r.bpm;syncBpm();byId("current").textContent=r.title;draw();rows.querySelectorAll("button").forEach(el=>el.setAttribute("aria-pressed",String(el===b)))});
     rows.append(b);
   }
 }
 btn.addEventListener("click",async()=>{
   if(playing){stop();return}
   const ticket=++generation;
   try{
     audio??=new AudioContext();await audio.resume();if(ticket!==generation)return;
     step=0;playing=true;btn.textContent="Стоп";tick();
   }catch{stop();status.textContent="Этот браузер не смог запустить звук."}
 });
 search.addEventListener("input",render);kind.addEventListener("change",render);tempo.addEventListener("input",syncBpm);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
 render();draw();syncBpm();
})();