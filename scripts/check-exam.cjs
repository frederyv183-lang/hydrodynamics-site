const assert=require("node:assert/strict")
const labs=require("../src/app/exam/labs.ts").default
const {tools,experiment}=require("../src/components/experiments.ts")
const questions=require("../src/app/exam/questions.json")
const ids=questions.flatMap((b,i)=>b.items.map(q=>(i+1)+"-"+q.number))
const pen=tools(new Proxy({},{get:()=> (...args)=>args.forEach(a=>{if(typeof a==="number")assert.ok(Number.isFinite(a))})}))
let n=0
for(const id of [...ids,...Array.from({length:7},(_,i)=>"eq"+(i+1))]){
 const lab=labs[id]??experiment({"1-4":"dew","1-5":"balloon"}[id])
 assert.ok(lab,id)
 const rows=lab.controls.reduce((rows,[,a,b,,c])=>rows.flatMap(r=>[a,b,c].map(x=>[...r,x])),[[]])
 for(const row of rows){
 const ex=lab.calculate(...row)
 assert.doesNotMatch(JSON.stringify(ex.results),/NaN|∞|undefined/)
 for(const t of [0,1.3,4.9])ex.paint(pen,t)
 n++
 }
}
console.log(ids.length,n)
