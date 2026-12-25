const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const {layout,prime}=vm.runInNewContext(fs.readFileSync(__dirname+'/math.js','utf8')+'\n;({layout,prime})')

test('mirror levels',()=>{
  assert.deepEqual(Array.from({length:30},(_,i)=>i).filter(prime),[2,3,5,7,11,13,17,19,23,29])
})
test('arrangements stay inside the gift canvas',()=>{
  const special=[2,3,4,5,8,9,13,16,21,25,27,34,36,49,55,64,81,89,100]
  for(let n=0;n<=101;n++){
    const points=layout(n)
    assert.equal(points.length,special.includes(n)?n:1)
    assert.equal(new Set(points.map(([x,y])=>x+','+y)).size,points.length)
    for(const [x,y,size] of points){
      assert.ok(Math.max(Math.abs(x),Math.abs(y))+41*size<=50)
    }
  }
})

const {counter,percentage}=vm.runInNewContext(fs.readFileSync(__dirname+'/math.js','utf8')+'\n;({counter,percentage})')
test('progress never rounds to 100',()=>{
  assert.deepEqual([0,1,2,3,4].map(percentage),['0%','50%','75%','87,5%','93,75%'])
  assert.equal(percentage(10),'99,90234375%')
  assert.equal(percentage(20),'99,9999046326%')
  assert.equal(percentage(30),'99,9999999069%')
  for(let n=10;n<1000;n++)assert.ok(percentage(n).startsWith('99,'))
})

test('one adjacent swap per point, including punctuation and identical digits',()=>{
  const text=n=>counter(n).chars.map(c=>c.text).join('')
  assert.equal(text(41),'аРспаковано:99,9999999999…%')
  assert.equal(text(42),'асРпаковано:99,9999999999…%')
  const original=text(41).replace('аР','Ра')
  const length=original.length
  const ids=Array.from(original,(_,id)=>id)
  let n=41
  for(let turn=0;turn<length;turn++){
    for(let i=1;i<length;i++){
      const {chars,active}=counter(n++)
      ;[ids[i-1],ids[i]]=[ids[i],ids[i-1]]
      assert.deepEqual(Array.from(chars,c=>c.id),ids)
      assert.equal(active,i)
      assert.equal(chars[i].text,original[turn])
    }
  }
  assert.equal(text(n-1),original)
  assert.equal(text(n),text(41))
})
