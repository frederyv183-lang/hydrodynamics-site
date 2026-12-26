const assert = require("node:assert/strict");
const { experiment, tools } = require("../src/components/experiments.ts");
const { formulas } = require("../src/data/formulas.ts");
const { models } = require("../src/data/models.ts");
const katex = require("katex");
const ctx = new Proxy({}, {
  get: () => (...args) => args.forEach(n => {
    if (typeof n === "number") assert.ok(Number.isFinite(n));
  })
});
const pen = tools(ctx);
let count = 0;
for (const {slug} of [...formulas, ...models]) {
  if (slug === "continuity") continue; // Dedicated particle component
  const lab = experiment(slug);
  assert.ok(lab, slug);
  katex.renderToString(lab.math,{throwOnError:true});
  const inputs = lab.controls.reduce((rows,[,min,max,,initial]) =>
    rows.flatMap(row => [min,initial,max].map(v=>[...row,v])),[[]]);
  for (const row of inputs) {
    const sample = lab.calculate(...row);
    assert.doesNotMatch(JSON.stringify(sample.results),/NaN|∞|undefined/);
    for(const time of [0,2.4,11]) sample.paint(pen,time);
    count++;
  }
}
function number(slug,values,key){
  const result = experiment(slug).calculate(...values).results[key];
  return parseFloat(result.replace(/\s/g,"").replace(",","."));
}
assert.equal(number("bernoulli",[2,2],"Падение давления"),6);
assert.equal(number("hydrostatic",[10,1000],"Избыточное"),98.1);
assert.equal(number("reynolds-number",[.2,30,2],"Число Re"),3000);
assert.equal(number("nested-grids",[18,3],"Внутренний шаг"),6);
assert.equal(number("primitive-sigma",[750,.6],"Над вершиной"),450);
assert.equal(number("shallow-water",[10,5],"Скорость гребня"),9.905);
console.log("Passed",count,"parameter combinations");
