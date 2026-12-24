import {readFileSync,readdirSync} from "node:fs";
const f=readdirSync("prof").find(x=>x.endsWith(".cpuprofile")); const p=JSON.parse(readFileSync("prof/"+f));
const by=new Map(p.nodes.map(n=>[n.id,n])); const parent=new Map(); for(const n of p.nodes) for(const c of n.children??[]) parent.set(c,n.id);
const self=new Map(), total=new Map(); const name=n=>`${n.callFrame.functionName||"(anon)"} ${n.callFrame.url.split("/lib/").pop()}:${n.callFrame.lineNumber+1}`;
p.samples.forEach((id,i)=>{const d=p.timeDeltas[i]/1000; let n=by.get(id); self.set(name(n),(self.get(name(n))??0)+d); const seen=new Set(); while(n){const k=name(n); if(!seen.has(k)){seen.add(k); total.set(k,(total.get(k)??0)+d);} n=by.get(parent.get(n.id));}});
const top=(m,l)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,l).forEach(([k,v])=>console.log(Math.round(v)+" ms",k));
console.log("== SELF"); top(self,25); console.log("== TOTAL"); top(total,55);
