// Nothing is drawn before the graphics chip is ready for it (Jonathan, 2026-12-24: "check for frame drops ingame too. i felt some").
//
// Every new kind of surface needs a program on the chip. The first picture that showed one used to stand still until it was there: 8 ms when the
// chip had made it before, up to 400 ms on the first evening after an update, in the middle of a walk or a fight. Now
//  sweep: whatever is new in the scene gets its program beside the game, seen or not. Places and people are made far behind the fog, so all of it
//   is ready long before you see them.
//  gate: something whose program is not there yet is left out of the picture until it is. Nobody waits for it.
// The very first picture (behind the title) still waits for everything, and so do the films, the menu and the passes over the whole screen.
const LATE={late:true}
// soon: work that would stop a picture if it waited until it is needed. Done behind the title, one piece a picture; what is left after that is done when it is needed.
export const ahead={on:false,late:0,made:0,sweep(){},todo:[],soon(f){this.todo.push(f)},idle(){const f=this.todo.shift();if(f)try{f()}catch(e){console.warn('ahead',e)}return this.todo.length}}
export function getAhead(renderer,scene){
 const programs=renderer.info.programs,push=programs.push,draw=renderer.renderBufferDirect,props=renderer.properties,asked=new WeakSet(),queue=[]
 let gate=false,at=0,now_=[]
 // A program is asked for its uniforms right before its first use, and the answer waits until the chip has done everything before it. So that is
 // asked at the start of a picture, when the chip has nothing to do (meet), two at a time. No program is ever thrown away: it would have to be made again.
 const fresh=[]
 programs.push=function(p){
  ahead.made++;p.usedTimes++;const get=p.getUniforms,q={p,known:false};fresh.push(q)
  p.getUniforms=()=>{if(gate&&!q.known)throw LATE;q.known=true;p.getUniforms=get;return get()};return push.call(this,p)}
 const meet=t=>{for(let i=0,n=0;i<fresh.length&&n<2&&performance.now()-t<3;i++){const q=fresh[i];if(!q.known){if(!q.p.isReady())continue;q.p.getUniforms();q.p.getAttributes();n++}fresh.splice(i--,1)}}
 renderer.renderBufferDirect=(camera,s,geometry,material,object,group)=>{
  gate=ahead.on&&(s===null||s===scene)
  try{draw(camera,s,geometry,material,object,group)}catch(e){if(e!==LATE)throw e;ahead.late++}finally{gate=false}}
 const list={traverse(f){for(const o of now_)f(o)},traverseVisible(){}},look=o=>{const m=o.material;if(!m||!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return
  for(const q of Array.isArray(m)?m:[m])if(!asked.has(q)){asked.add(q);if(!props.get(q).currentProgram)queue.push(o)}}
 // Once a picture, before it is drawn: at most a handful, so this never becomes a drop of its own.
 ahead.sweep=(camera,target)=>{
  if(!ahead.on)return
  const t=performance.now();if(fresh.length)meet(t);if(!queue.length){if(t-at<120)return;at=t;scene.traverse(look);if(!queue.length)return}
  now_=queue.splice(0,6);const was=renderer.getRenderTarget()
  try{renderer.setRenderTarget(target);renderer.compile(list,camera,scene)}catch(e){console.warn('ahead',e)}finally{renderer.setRenderTarget(was);now_=[]}}
}
