import test from 'node:test'
import assert from 'node:assert/strict'
import * as f from './physics.mjs'
import {floater} from './rider.js'
import {Vector3} from '../piyo-ops/three.module.min.js'

test('gravity follows a parabola at different frame rates',()=>{
  for(const fps of [30,60,120]){
    const p=new Vector3(0,2,0),v=new Vector3(0,1,-18)
    for(let i=0;i<fps/2;i++)f.ballistic(p,v,1/fps)
    assert.ok(Math.abs(p.y-(2+.5-4.905*.25))<1e-6)
    assert.equal(p.z.toFixed(2),'-9.00')
  }
})
test('wave crests add, opposing displacements cancel, dry gaps isolate pools',()=>{
  function run(a,b){
    f.reset()
    f.paint(0,0,5)
    f.paint(7,0,1)
    f.pulse(-1,0,a)
    f.pulse(1,0,b)
    for(let i=0;i<15;i++)f.advance()
    assert.equal(f.force(7,0).h,0)
    return f.force(0,0).h
  }
  const single=run(.035,0)
  assert.ok(single>.005)
  assert.ok(Math.abs(run(.035,.035)-single*2)<1e-5)
  assert.ok(Math.abs(run(.035,-.035))<1e-5)
})
test('wave lifts and carries a floating target, then settles',()=>{
  f.reset()
  f.paint(0,0,6)
  const p={x:0,z:0},float=floater()
  for(let x=-3;x<3;x+=.5)f.pulse(x,-2,.13)
  let peak=0,y=0
  for(let i=0;i<360;i++){
    f.advance()
    y=float(p,f.step)
    peak=Math.max(peak,y)
  }
  assert.ok(peak>.5 && p.z>.4)
  assert.ok(y<.01)
  f.reset()
  assert.ok(!f.wet.some(Boolean)&&!f.height.some(Boolean))
})
