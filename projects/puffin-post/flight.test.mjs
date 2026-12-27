import test from 'node:test'
import assert from 'node:assert/strict'
import './flight.js'
const {routes,create,step,height} = globalThis.Flight

for(const [index,route] of routes.entries()){
  test(route.name+' is fully collectible with drag controls',()=>{
    const s=create(index)
    for(const [at,y] of route.rows) step(s,at-s.t+.21,{target:y})
    step(s,5)
    assert.deepEqual([s.mode,s.hearts,s.stars],['delivered',3,route.rows.length])
    const snapshot=JSON.stringify(s)
    step(s,1,{key:1})
    assert.equal(JSON.stringify(s),snapshot)
    assert.equal(s.t,route.length)
  })
}
test('holding near the ceiling on Pine Bay hits exactly three balloons before delivery',()=>{
  const s=create()
  step(s,20,{target:.135})
  assert.equal(s.mode,'bumped')
  assert.equal(s.hearts,0)
  assert.equal(s.log.filter(e=>e.kind==='balloon').length,3)
})
test('stamps cannot be counted twice after a skipped frame',()=>{
  const s=create()
  step(s,1.95)
  step(s,.03)
  step(s,.31)
  assert.equal(s.stars,1)
  assert.equal(s.log.length,1)
})
test('too little postage prevents delivery even if the plane is intact',()=>{
  const s=create()
  step(s,14,{target:.995})
  assert.equal(s.mode,'short')
  assert.equal(s.stars,0)
  assert.equal(s.hearts,3)
})
test('winds change direction, heights remain on the playfield and retries are clean',()=>{
  const s=create(2)
  step(s,.5)
  assert.ok(s.y<.5)
  step(s,4,{target:.7})
  assert.ok(s.wind>0)
  for(const item of s.goods) assert.ok(height(item,s.t)>0 && height(item,s.t)<1)
  const retry=create(2)
  assert.deepEqual([retry.y,retry.t,retry.hearts,retry.stars,retry.log],[.5,0,3,0,[]])
})
test('keyboard can cross and brake without passing the upper or lower edge',()=>{
  const s=create()
  step(s,.6,{key:-1})
  assert.equal(s.y,0)
  step(s,1,{key:1})
  assert.equal(s.y,1)
  step(s,.5)
  assert.equal(s.y,1)
})
