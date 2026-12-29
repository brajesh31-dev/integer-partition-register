import {initial,presets,bounds,count,valid,clamp,inspect,commit,undo,equal} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},draft={...initial},history=[];
const text=(id,s)=>{$(id).textContent=s};
const ns="http://www.w3.org/2000/svg";
const format=p=>p.length?p.join(" + "):"∅";
function node(tag,attrs){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
function diagram(id,p){
 const svg=$(id);svg.replaceChildren();
 if(!p)return;
 p.forEach((part,row)=>{
  for(let col=0;col<part;col++)svg.append(node("rect",{x:10+10*col,y:10+10*row,
   width:9,height:9,class:"unit","data-row":row,"data-col":col}));
 });
 if(p.length===0){
  const t=node("text",{x:110,y:110,"text-anchor":"middle"});t.textContent="Empty";
  svg.append(t);
 }
}
function receipt(s,r){
 return "n="+s.n+" · max "+s.max+" · "+r.count+" partitions · index "+s.index+" · "+format(r.selected);
}
function table(r,index){
 $("rows").replaceChildren();
 r.list.forEach((p,i)=>{
  const tr=document.createElement("tr"),a=document.createElement("td"),b=document.createElement("td");
  a.textContent=i;b.textContent=format(p);
  if(i===index)tr.setAttribute("aria-current","true");
  tr.append(a,b);$("rows").append(tr);
 });
}
function sync(){for(const key of ["n","max","index"])$(key).value=String(draft[key]);}
function refresh(message){
 const a=inspect(applied);
 diagram("shape",a.selected);diagram("transpose",a.transpose);table(a,applied.index);
 text("applied-receipt",receipt(applied,a));
 text("transpose-receipt","Conjugate: "+format(a.transpose)+" · total "+applied.n);
 if(bounds(draft.n,draft.max)){
  const max=count(draft.n,draft.max)-1;$("index").max=max;text("index-limit","(0–"+max+")");
 }
 if(valid(draft)){
  const d=inspect(draft);diagram("draft-shape",d.selected);text("draft-receipt",receipt(draft,d));
  $("apply").disabled=equal(applied,draft);text("status",message);
 }else{
  diagram("draft-shape",null);text("draft-receipt","Invalid draft");
  $("apply").disabled=true;text("status","Use valid bounded whole numbers");
 }
 $("undo").disabled=history.length===0;text("history",history.length);
}
for(const key of ["n","max","index"]){
 $(key).addEventListener("input",()=>{
  draft[key]=$(key).value===""?NaN:Number($(key).value);
  if(key!=="index"){draft=clamp(draft);$("index").value=draft.index;}
  refresh("Draft changed");
 });
}
presets.forEach((p,i)=>{
 const b=document.createElement("button");b.id="preset-"+i;
 b.textContent=["Six units","Twenty units","Eight, max three","Empty partition"][i];
 b.addEventListener("click",()=>{draft={...p};sync();refresh("Preset drafted");});
 $("presets").append(b);
});
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft={...applied};sync();refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied={...initial};draft={...initial};history=[];sync();refresh("Reset");
});
sync();refresh("Ready");
