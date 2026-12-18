const $ = id => document.getElementById(id);
const materials = {
  steel1030:{sfm:120,ipt:0.0012,note:"1030 steel: generic conservative placeholders; actual condition and cutter geometry matter."},
  steel1045:{sfm:100,ipt:0.0010,note:"1045 steel: generic conservative placeholders; hardness and heat treatment can change data."},
  aluminum:{sfm:300,ipt:0.0020,note:"Aluminum: generic placeholders. Alloy, temper, chip evacuation, and tool geometry matter."},
  bronze:{sfm:180,ipt:0.0015,note:"Bronze unknown alloy: generic cautious placeholders. Bronze alloys vary widely; verify actual grade and tool data."},
  stainless:{sfm:65,ipt:0.0008,note:"Stainless unknown grade: deliberately cautious placeholders. Grade, work hardening, and heat control matter."}
};
const approaches = {cautious:{sfm:.70,ipt:.75},balanced:{sfm:1,ipt:1},productive:{sfm:1.15,ipt:1.15}};
const ids = ["material","diameter","flutes","toolType","operation","doc","woc","approach","slotting","sfmBase","iptBase"];
function read(){return Object.fromEntries(ids.map(id=>[id,$(id).type==="checkbox"?$(id).checked:$(id).value]));}
function num(id){return Number($(id).value);}
function fmt(n,d=2){return Number.isFinite(n)?n.toFixed(d):"—";}
function getCalc(a, approachKey){
  const dia=Number(a.diameter), flutes=Number(a.flutes), doc=Number(a.doc), woc=a.slotting?dia:Number(a.woc);
  const mult=approaches[approachKey], hss=a.toolType==="hss"?.45:1, finish=a.operation==="finish"?.75:1;
  const targetSfm=Number(a.sfmBase)*mult.sfm*hss;
  const targetIpt=Number(a.iptBase)*mult.ipt*finish*hss;
  if(!(dia>0&&flutes>0&&doc>=0&&woc>=0&&targetSfm>0&&targetIpt>0)) return null;
  const rawRpm=targetSfm*3.82/dia;
  const rpm=Math.floor(rawRpm/10)*10;
  const sfm=rpm*dia/3.82;
  const feed=rpm*flutes*targetIpt;
  const radial=100*woc/dia, axial=100*doc/dia;
  const mrr=doc*woc*feed;
  return {rpm,sfm,feed,ipt:targetIpt,radial,axial,mrr,woc};
}
function render(){
  const a=read(), key=a.approach, c=getCalc(a,key);
  $("assumptionNote").textContent=materials[a.material].note+" HSS and finishing apply additional reductions.";
  if(!c){["rpm","feed","ipt","sfm","mrr","radial","axial"].forEach(id=>$(id).textContent="Check inputs");$("warnings").innerHTML='<div class="warning urgent">Enter valid positive tool and cutting values.</div>';return;}
  $("rpm").textContent=c.rpm.toLocaleString("en-US");
  $("feed").innerHTML=fmt(c.feed,2)+' <i>IPM</i>';
  $("ipt").innerHTML=fmt(c.ipt,4)+' <i>IPT</i>';
  $("sfm").innerHTML=fmt(c.sfm,0)+' <i>SFM</i>';
  $("mrr").innerHTML=fmt(c.mrr,3)+' <i>in³/min</i>';
  $("radial").textContent=fmt(Math.min(c.radial,999),0)+"%";
  $("axial").textContent=fmt(c.axial,0)+"%";
  const warnings=[];
  if(c.radial>50)warnings.push(["urgent","Heavy radial engagement: above 50% of tool diameter. Expect substantially higher load than light side milling. Consider reducing stepover and validating the tool maker's slot/engagement data."]);
  else if(c.radial>30)warnings.push(["","Moderate-to-heavy radial engagement. Watch spindle load, sound, chip formation, and deflection; reduce engagement if the cut is unstable."]);
  if(c.axial>50)warnings.push(["urgent","Axial depth exceeds half the tool diameter. Check flute length, stickout, rigidity, tool deflection, and the manufacturer's recommended axial engagement."]);
  else if(c.axial>30)warnings.push(["","Significant axial engagement. Verify usable flute length and watch for deflection and chatter."]);
  if(a.slotting)warnings.push(["urgent","Full-width slotting selected: 100% radial engagement. Side-milling assumptions do not automatically apply to slotting. Use slotting-specific cutter data and pay close attention to chip evacuation."]);
  else warnings.push(["","Side-milling calculation: MRR uses entered radial stepover. This is not a plunging, drilling, ramping, or full-slot model."]);
  if(c.rpm>10000)warnings.push(["urgent","Confirm the VF-6 spindle speed limit and the toolholder/cutter speed rating."]);
  warnings.push(["","Calculated values are estimates. Confirm actual alloy, cutter diameter, flute count, edge geometry, coating, coolant, tool reach, workholding, and machine condition. Start with a controlled test cut and monitor load and chips."]);
  $("warnings").innerHTML=warnings.map(([type,msg])=>`<div class="warning ${type}">${msg}</div>`).join("");
  $("compareRows").innerHTML=Object.keys(approaches).map(k=>{const x=getCalc(a,k);return `<tr><td>${k[0].toUpperCase()+k.slice(1)}${k===key?" • current":""}</td><td>${x?x.rpm.toLocaleString("en-US"):"—"}</td><td>${x?fmt(x.feed,2)+" IPM":"—"}</td><td>${x?fmt(x.mrr,3):"—"}</td></tr>`}).join("");
}
function setMaterialDefaults(){const m=materials[$("material").value];$("sfmBase").value=m.sfm;$("iptBase").value=m.ipt;render();}
function applyExample(){
  $("material").value="bronze";$("diameter").value=".750";$("flutes").value="4";$("toolType").value="carbide";$("operation").value="rough";$("doc").value=".200";$("woc").value=".300";$("approach").value="balanced";$("slotting").checked=false;$("sfmBase").value=(1000*.75/3.82).toFixed(2);$("iptBase").value=".0015";render();
}
ids.forEach(id=>$(id).addEventListener("input",()=>{if(id==="material")setMaterialDefaults();else render();}));
$("restoreDefaults").addEventListener("click",setMaterialDefaults);
$("useExample").addEventListener("click",applyExample);
function presets(){try{return JSON.parse(localStorage.getItem("vf6-presets")||"[]")}catch{return []}}
function savePresets(p){localStorage.setItem("vf6-presets",JSON.stringify(p));showPresets();}
function showPresets(){
  const p=presets();$("savedList").innerHTML=p.length?p.map((x,i)=>`<div class="saved-item"><div><strong>${escapeHtml(x.name)}</strong><span class="hint">${escapeHtml(x.summary)}</span></div><div><button data-load="${i}" class="secondary">Load</button> <button data-del="${i}" class="delete">Delete</button></div></div>`).join(""):'<p class="hint">No saved setups yet.</p>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("savePreset").addEventListener("click",()=>{const name=$("presetName").value.trim();if(!name){alert("Enter a name for this setup first.");$("presetName").focus();return;}const a=read();const summary=`${a.diameter}" ${a.toolType} • ${$("material").selectedOptions[0].text} • ${a.flutes} flutes`;const p=presets();p.unshift({name,summary,values:a});savePresets(p);$("presetName").value="";});
$("savedList").addEventListener("click",e=>{const load=e.target.dataset.load,del=e.target.dataset.del;if(load!==undefined){const p=presets()[Number(load)];if(!p)return;ids.forEach(id=>{if(id in p.values){if($(id).type==="checkbox")$(id).checked=!!p.values[id];else $(id).value=p.values[id];}});render();window.scrollTo({top:0,behavior:"smooth"});}if(del!==undefined){const p=presets();p.splice(Number(del),1);savePresets(p);}});
window.addEventListener("online",status);window.addEventListener("offline",status);
function status(){$("networkStatus").textContent=navigator.onLine?"Online / cached app":"Offline mode";}
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
status();showPresets();applyExample();

