// Run from the repository root with node tests/atlas.cjs. No browser or dependencies required.
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const el = { addEventListener(){}, setAttribute(){}, querySelector(){return el}, viewBox:{baseVal:{}} };
const context = vm.createContext({document:el, setInterval(){}, assert, console, exists:fs.existsSync});
for (const file of ["data/provinces", "data/trivia", "data/languages", "data/history", "data/extras", "rounds", "game"]) {
  vm.runInContext(fs.readFileSync("dist/" + file + ".js", "utf8"), context, {filename:file});
}
vm.runInContext(`{
  assert.equal(byId.size,34);
  let count=0;
  for(const r of regions) {
    const d=trivia[r.id];
    assert.ok(exists("dist/"+d.landmarkImage),r.id);
    assert.ok(d.landmarkImageCredit.artist && d.landmarkImageCredit.license && d.landmarkImageCredit.url,r.id);
    assert.ok(r.neighbors.every(id=>byId.get(id).neighbors.includes(r.id)),r.id);
    assert.ok(d.cityPopulations.every((n,i,a)=>!i || n<=a[i-1]),r.id);
    assert.ok(gdpData[r.id]>0 && languages[d.language], r.id);
    dailyGame=emptyGame(r.id);
    assert.equal(unlocked(),false);
    dailyGame.guesses=[r.id];
    assert.ok(unlocked() && won());
    for(const [k] of stages.slice(1,-1)){
      dailyGame.stage=k;
      const tasks=roundTasks(k);
      assert.ok(tasks.length,r.id+k);
      for(const [i,t] of tasks.entries()){
        roundState().step=i;
        render();
        assert.doesNotMatch(panel.innerHTML,/undefined|NaN|could not be loaded/);
        if(t.kind==="choice") assert.equal(t.choices.filter(c=>c.value===t.correct).length,1,r.id+k);
        count++;
      }
    }
  }
  console.log(count,"questions rendered with stub DOM");
  const sequence=n=>Array.from({length:34},(_,i)=>dailyPuzzle(new Date(2026,10,12+n*34+i)).id);
  for(let n=2;n<102;n++){
    const a=sequence(n), b=sequence(n-1);
    assert.equal(new Set(a).size,34);
    assert.notDeepEqual(a,b);
    assert.notEqual(a[0],b.at(-1));
  }
}`,context);
