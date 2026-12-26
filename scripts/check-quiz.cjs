const assert=require("node:assert/strict")
const {generate}=require("../src/app/exam/quizBank.ts")
const blocks=require("../src/app/exam/questions.json")
for(let b=1;b<=3;b++){
 const prompts=new Set()
 for(let n=1;n<=100;n++){
 const tasks=generate(b,n)
 assert.equal(tasks.length,[0,10,8,17][b])
 for(const q of blocks[b-1].items)assert.ok(tasks.some(t=>t.id===b+"-"+q.number))
 for(const t of tasks){
 assert.equal(new Set(t.choices).size,4)
 assert.ok(t.choices.includes(t.correct)&&t.why.length)
 assert.doesNotMatch(JSON.stringify(t),/NaN|undefined/)
 prompts.add(t.prompt)
 }
 }
 console.log(b,prompts.size)
}
