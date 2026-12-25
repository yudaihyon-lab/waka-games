const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../js/arena02.js'), 'utf8');
const section = (from, to) => source.slice(source.indexOf(from), source.indexOf(to));
function trails(field, cleared=true) {
  return vm.runInNewContext(
    section('const fieldXY=', 'let changingScene=') +
    section('const fieldTrails=', 'const gateLocked=') +
    '({fieldStep,onFieldTrail,paths:fieldTrails[field],gates:fieldGates[field].concat(field===0?[hillGate]:[])})',
    {field, clearedGlade:()=>cleared, W:1280, H:720, missions:Array(3).fill([{},{}]), clamp:(x,a,b)=>Math.max(a,Math.min(b,x))}
  );
}

for (let field=0; field<3; field++) {
  test('field '+field+' keeps all branches and entrances walkable', () => {
    const {paths,gates,onFieldTrail,fieldStep} = trails(field);
    for (const gate of gates) assert.ok(onFieldTrail(gate.x,gate.z),gate.name);
    assert.equal(onFieldTrail(640,40),false);
    for (const path of paths) for (const route of [path,[...path].reverse()]) {
      let p=route[0];
      for (const target of route.slice(1)) {
        const x=target.x-p.x, z=target.z-p.z, n=Math.ceil(Math.hypot(x,z)/4.9);
        for (let i=0;i<n;i++) p=fieldStep(p.x,p.z,x/n,z/n);
        assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<0.001);
      }
    }
  });
}

test('diagonal movement slides along the lower forest edge without leaving the trail', () => {
  const {fieldStep,onFieldTrail}=trails(0);
  let p={x:294.4,z:532.8};
  for (let i=0;i<35;i++) {
    const q=fieldStep(p.x,p.z,-3,3);
    assert.ok(q && onFieldTrail(q.x,q.z));
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<=Math.sqrt(18)+0.01);
    p=q;
  }
  assert.ok(p.x<210);
});

test('forest shortcut stays closed and the full glade width requires victory', () => {
  for (const cleared of [true,false]) {
    const {fieldStep,onFieldTrail}=trails(0,cleared);
    assert.equal(onFieldTrail(0.54*1280,0.46*720),false);
    for(const offset of [-22,0,22]){
      const x=0.36*1280+offset,z=0.49*720;
      assert.equal(fieldStep(x,z+2,0,-5).z,cleared?z-3:z);
      assert.equal(onFieldTrail(x,z-1),cleared);
    }
  }
});
