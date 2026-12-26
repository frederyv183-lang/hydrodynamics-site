const fs=require("node:fs"), assert=require("node:assert/strict"),ts=require("typescript");
const {curves,links}=require("../src/components/curves.ts");
const {models}=require("../src/data/models.ts"),{methods}=require("../src/data/methods.ts");
const at=[];
for(const file of fs.readdirSync("src/data/atmosphere").filter(x=>x.endsWith(".ts")&&x!=="index.ts")){
 const mod={};new Function("exports",ts.transpile(fs.readFileSync("src/data/atmosphere/"+file,"utf8"),{module:ts.ModuleKind.CommonJS}))(mod);
 const section=Object.values(mod)[0];
 for(const item of section.formulas){
   assert.ok(curves[item.slug],item.slug);
   at.push(item.slug);
 }
}
const eqs=models.flatMap(m=>(m.equations||[]).map((_,i)=>links[m.slug][i]));
const numeric=methods.flatMap(m=>m.formulas.map((_,i)=>m.slug+(i?"-"+i:"")));
const calc=fs.readdirSync("src/app/calculators",{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name);
for(const id of [...eqs,...numeric,...calc,"theory-bernoulli","reynolds","barometric-formula","continuity-equation","sutherland"])assert.ok(curves[id],id);
let tests=0;
for(const [id,{x,k,f,discrete}] of Object.entries(curves)){
 const n=discrete?(x[2]-x[1])/x[4]:160;
 for(const p of k?[k[1],k[2],k[3]]:[0]){
 for(let i=0;i<=n;i++){
  const a=x[1]+(x[2]-x[1])*i/n;
  assert.ok(Number.isFinite(f(a,p)),id+" "+a+" "+p);
  tests++;
 }}
}
for(const [id,x,k,v,tol] of [["rainbow",1.333,0,42.08,.01],["scale-stereo",60,0,1,.0001],["scale-conic",30,0,1,.0001],["scale-conic",60,0,1,.0001],["newton-method",6,2,Math.sqrt(2),1e-8],["magnus",0,0,6.112,.001],["dew-point",6.112,0,0,.001],["jet-stream",10,1000,36.33,.01],["relative-geopotential",1000,290,0,.01],["geostrophic-wind",0,60,0,.01]]){
 assert.ok(Math.abs(curves[id].f(x,k)-v)<tol,id)
}
console.log({at:at.length,methods:numeric.length,models:eqs.length,calculators:calc.length,tests});
