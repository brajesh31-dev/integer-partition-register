import test from "node:test";
import assert from "node:assert/strict";
import {initial,count,partitions,conjugate,valid,clamp,inspect,commit,undo} from "../site/model.mjs";
function oracle(n,max){
 const out=[];
 function walk(part,left,counts){
  if(part>Math.min(n,max)){
   if(left===0){
    const p=[];for(let i=counts.length-1;i>=0;i--)for(let j=0;j<counts[i];j++)p.push(i+1);
    out.push(p);
   }
   return;
  }
  for(let k=0;k*part<=left;k++)walk(part+1,left-k*part,[...counts,k]);
 }
 walk(1,n,[]);
 return out.sort((a,b)=>{
  for(let i=0;i<Math.max(a.length,b.length);i++)if((a[i]||0)!==(b[i]||0))
   return (b[i]||0)-(a[i]||0);
  return 0;
 });
}
test("Every total and maximum against independent multiplicity enumeration",()=>{
 let configs=0,items=0;
 for(let n=0;n<=20;n++)for(let max=1;max<=20;max++){
  const expected=oracle(n,max),actual=partitions(n,max);
  assert.equal(count(n,max),expected.length);assert.deepEqual(actual,expected);
  for(const p of actual){
   const t=conjugate(p);
   assert.equal(p.reduce((s,v)=>s+v,0),n);
   assert.equal(t.reduce((s,v)=>s+v,0),n);
   assert.deepEqual(conjugate(t),p);
   assert.ok(p.every((v,i)=>v>=1&&v<=max&&(i===0||p[i-1]>=v)));
   items++;
  }
  for(const index of new Set([0,Math.floor(actual.length/2),actual.length-1])){
   const r=inspect({n,max,index});assert.deepEqual(r.selected,expected[index]);
   assert.deepEqual(r.transpose,conjugate(expected[index]));
  }
  configs++;
 }
 assert.equal(configs,420);assert.equal(items,39178);
});
test("Known counts, bounds and clamp",()=>{
 assert.equal(count(20,20),627);assert.equal(count(6,6),11);assert.equal(count(8,3),10);
 assert.deepEqual(inspect(initial).selected,[4,2]);
 assert.deepEqual(inspect({n:0,max:20,index:0}).selected,[]);
 assert.deepEqual(clamp({n:2,max:20,index:626}),{n:2,max:20,index:1});
 for(const s of [null,undefined,{n:21,max:20,index:0},{n:0,max:0,index:0},
  {n:6,max:6,index:11},{n:6,max:6,index:1.5}]){
  assert.equal(valid(s),false);assert.throws(()=>inspect(s),RangeError);
 }
});
test("Distinct snapshots, Undo and bounded history",()=>{
 let applied={...initial},history=[],draft={n:8,max:3,index:0};
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{n:i%21,max:20,index:0},history));
 assert.equal(history.length,32);
});
