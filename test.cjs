const fs=require('fs'),vm=require('vm'),assert=require('assert')
const [lib,game]=[...fs.readFileSync('Skyport07.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])
const ui={}, noop=()=>{},ctx={console,assert,performance,requestAnimationFrame:noop,innerWidth:1280,innerHeight:720,devicePixelRatio:1,document:{body:{prepend:noop},getElementById:k=>ui[k]??={style:{}},createElement:()=>({getContext:()=>({fillText:noop,fillRect:noop,createRadialGradient:()=>({addColorStop:noop})})})}}
for(let name of ['onresize','onblur','onkeydown','onkeyup','onpointerup','onmousemove','onpointermove'])ctx[name]=null
vm.createContext(ctx)
vm.runInContext(lib,ctx)
ctx.THREE.WebGLRenderer=class{domElement={};setPixelRatio(){}setSize(){}}
vm.runInContext(game,ctx)
vm.runInContext(`
begin()
assert.equal(drones.length,4)
fire();assert.equal(total,1);assert.equal(ammo,7)
pause();assert.equal(mode,'paused');begin();assert.equal(total,1)
recharge();for(let j=0;j<72;j++)tick(1/60);assert.equal(ammo,8)
console.log('PASS hit / pause / resume / recharge')
reset();clearDrones();cam.position.set(7,1.85,6);drone(7,1.85,-4)
assert(!aim().target);fire();assert.equal(total,0)
keys.KeyW=true;for(let i=0;i<50;i++)tick(1/60);assert(cam.position.z>3&&cam.position.z<3.2)
console.log('PASS occlusion / movement collision',cam.position.z)
keys={};left=.01;tick(.02);assert.equal(mode,'end');assert.equal($('title').textContent,'行动超时')
begin();assert.equal(left,90);assert.equal(life,100);assert.equal(ammo,8)
for(let i=0;i<2700&&mode==='play';i++)tick(1/60)
assert.equal(mode,'end');assert.equal(life,0)
console.log('PASS timeout / restart / loss')
begin()
for(let i=0;i<4200&&mode==='play';i++){
 for(let d of drones){cam.lookAt(d.a.position);if(aim().target){fire();break}}
 if(mode==='play')tick(1/60)
}
assert.equal(total,12);assert.equal(mode,'end');assert.equal($('title').textContent,'回收完成')
console.log('PASS victory',total,points)
begin();assert.equal(points+total,0);assert.equal(drones.length,4)
console.log('PASS clean restart')
`,ctx)

