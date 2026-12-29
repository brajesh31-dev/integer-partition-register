export const initial={n:6,max:6,index:2};
export const presets=[initial,{n:20,max:20,index:626},{n:8,max:3,index:0},
 {n:0,max:20,index:0}];
export const bounds=(n,max)=>Number.isInteger(n)&&n>=0&&n<=20&&
 Number.isInteger(max)&&max>=1&&max<=20;
export function count(n,max){
 if(!bounds(n,max))throw new RangeError("Use n 0–20 and maximum part 1–20");
 const dp=Array(n+1).fill(0);dp[0]=1;
 for(let part=1;part<=max;part++)for(let s=part;s<=n;s++)dp[s]+=dp[s-part];
 return dp[n];
}
export function partitions(n,max){
 if(!bounds(n,max))throw new RangeError("Invalid bounded partition");
 const out=[];
 function walk(rem,cap,prefix){
  if(rem===0){out.push(prefix);return;}
  for(let p=Math.min(rem,cap);p>=1;p--)walk(rem-p,p,[...prefix,p]);
 }
 walk(n,max,[]);return out;
}
export function conjugate(p){
 return Array.from({length:p[0]||0},(_,i)=>p.filter(v=>v>i).length);
}
export const valid=s=>s!==null&&typeof s==="object"&&bounds(s.n,s.max)&&
 Number.isInteger(s.index)&&s.index>=0&&s.index<count(s.n,s.max);
export function clamp(s){
 if(!s||!bounds(s.n,s.max)||!Number.isInteger(s.index))return s;
 return {...s,index:Math.max(0,Math.min(s.index,count(s.n,s.max)-1))};
}
export function inspect(s){
 if(!valid(s))throw new RangeError("Invalid partition index or bounds");
 const list=partitions(s.n,s.max),selected=list[s.index];
 return {count:count(s.n,s.max),list,selected,transpose:conjugate(selected)};
}
export const equal=(a,b)=>a.n===b.n&&a.max===b.max&&a.index===b.index;
export function commit(applied,draft,history){
 inspect(draft);
 return equal(applied,draft)?{applied,history}:
  {applied:{...draft},history:[...history,applied].slice(-32)};
}
export function undo(applied,history){
 return history.length?{applied:history.at(-1),history:history.slice(0,-1)}:
  {applied,history};
}
