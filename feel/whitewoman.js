// The White Woman. She went into the snow after somebody, without her shoes, and nobody found her.
// Two iron fans: one flies, and it comes back from behind. Ice hangs over her head and leaves one piece at a time. Every cut you land makes her dress redder.
// Her great attack: everything goes white, and she with it. Only her footprints are left, and they come to you. Cut where they are and she falls out of the snow.
// Where they stop, there is nobody.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {wear} from './regalia.js'
import {glyphs} from './ascii.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE} from './stances.js'
import {special,RED,BLUE} from './heaven.js'
import {crescent} from './bigfx.js'
import {face} from './headless.js'
import {lone,byHand,melt,keep} from './lone.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,UP=new V(0,1,0),rnd=(a,b)=>a+(b-a)*Math.random(),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),{cutA,cutB}=blows
const FROST='#cdeeff',LINING='#b3202a',DRESS=new THREE.Color('#a9cbdc'),SOAKED=new THREE.Color('#8e1a22')
// ---------------- the fans ----------------
// A folded sheet, open round +z.
const sheet=(r0,r,a,n,y=0)=>{const p=[],uv=[],ix=[];for(let i=0;i<=n;i++){const q=(i/n-.5)*a;for(const R of [r0,r]){p.push(Math.sin(q)*R,y+(i%2?1:-1)*.013*R/r,Math.cos(q)*R);uv.push(q*R,R)}}for(let i=0;i<n;i++){const o=i*2;ix.push(o,o+1,o+2,o+2,o+1,o+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
const FAN={a:2.5,r:.5,
 paper:()=>sheet(.12,.5,2.5,18),ring:()=>sheet(.2,.34,2.5,18,.014),
 iron:()=>melt([...Array.from({length:10},(_,i)=>new THREE.BoxGeometry(.012,.016,.47).translate(0,0,.235).rotateY((i/9-.5)*2.5)),...Array.from({length:10},(_,i)=>new THREE.ConeGeometry(.016,.085,4).rotateX(PI/2).translate(0,0,.53).rotateY((i/9-.5)*2.5))])}
const fan=mat=>{const g=new THREE.Group();for(const [k,m] of [['paper',mat('#8aa2b1',.3)],['ring',mat('#a02530',.6)],['iron',mat('#a9c6d6',1)]]){const q=new THREE.Mesh(FAN[k](),m);q.frustumCulled=false;g.add(q)}return g}
// ---------------- what she wears ----------------
wear['set:Snow']=(K,f)=>{
 f.hat.visible=false;for(const o of f.sword.children)o.visible=false;f.sheath.visible=false
 // The face, small and very still.
 const G=face(),skin=glyphs(new THREE.MeshStandardMaterial({color:'#f3f8fb',roughness:.6}),{cell:[.0105,.0175],gap:.56,space:'rest',exact:true,uniforms:f.fx});G.skin.scale(1.03,1.0,1);G.hair.scale(1.12,1.05,1.12)
 K.put('head',G.skin,skin,[0,.106,.012]);K.put('head',G.hair,K.mat('#e6eff4',{gap:.3}),[0,.112,.004]);K.eyes('#7fd0ff',[0,.118,.122],.036,-.12);K.put('head',new THREE.BoxGeometry(.034,.012,.012),K.glow('#d02a35',1),[0,.026,.122])
 for(const [x,z,l,a,w] of [[0,-.12,1.32,0,.17],[.09,-.09,1.26,-.7,.13],[-.09,-.09,1.26,.7,.13],[.125,-.02,1.16,-1.35,.1],[-.125,-.02,1.16,1.35,.1],[.1,.075,.62,-.2,.045],[-.1,.075,.62,.2,.045]])K.strip('head',[x,.16,z],w,l,'#e9f2f7',{flare:1.25,a,rows:13,gap:.3,lit:Math.abs(x)<.095})
 // Ice for a comb.
 for(const [x,h,r] of [[0,.24,0],[.055,.2,-.3],[-.055,.2,.3],[.1,.14,-.62],[-.1,.14,.62]])K.put('head',new THREE.ConeGeometry(.012,h,5),K.glow(FROST,.7),[x,.235+h*.32,-.05],[-.35,0,r])
 // The long sleeves, and what is inside them.
 for(const s of 'LR'){const m=s==='L'?1:-1;K.strip('forearm'+s,[m*.1,-.02,0],.36,.86,'#cfe2ec',{flare:1.25,a:PI/2,rows:10,cols:5,gap:.26});K.strip('forearm'+s,[m*.09,-.03,.03],.3,.8,LINING,{flare:1.2,a:PI/2,rows:10,cols:4,gap:.3})}
 K.put('spine001',new THREE.CylinderGeometry(.178,.186,.25,20,1,true),K.mat('#2b5675',{gap:.3}),[0,.05,.01]);K.put('spine001',new THREE.CylinderGeometry(.184,.19,.035,20,1,true),K.glow(LINING,.7),[0,.05,.01])
 for(const s of [1,-1])K.put('spine001',new THREE.BoxGeometry(.2,.15,.05),K.mat('#2b5675',{gap:.3}),[s*.1,.07,-.2],[0,s*.35,s*.32]);for(const s of [1,-1])K.strip('spine001',[s*.05,.03,-.22],.11,.72,'#2b5675',{a:s*.1,rows:9,gap:.24})
 // A band of cloth that has forgotten what weight is.
 const n=34,p=[],uv=[],ix=[];for(let i=0;i<=n;i++){const a=-.42+(PI+.84)*i/n,x=Math.cos(a)*.64,y=.16+Math.sin(a)*.62,z=-.3-.08*Math.sin(a);for(const w of [-.07,.07]){p.push(x+Math.cos(a)*w*.35,y+Math.sin(a)*w*.35,z+w);uv.push(a*.64,w)}}for(let i=0;i<n;i++){const o=i*2;ix.push(o,o+1,o+2,o+2,o+1,o+3)}
 const band=new THREE.BufferGeometry();band.setAttribute('position',new THREE.Float32BufferAttribute(p,3));band.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));band.setIndex(ix);band.computeVertexNormals();const ring=K.steady('spine003',[0,0,0]);K.add(ring,band,K.glow('#9fcfe6',.4))
 for(const s of [1,-1])K.strip('spine003',[s*.58,-.06,-.27],.13,1.0,'#a9d4e8',{flare:1.1,a:s*.5,rows:12,lit:true,gap:.3})
 const mat=(c,gap)=>K.glow(c,gap),R=fan(mat),L=fan(mat);f.sword.add(R);R.position.z=.02;f.second=K.put('handL',new THREE.BoxGeometry(.001,.001,.001),K.mat('#000'),[.085,-.03,0]);const g=new THREE.Group();g.rotation.x=.06;g.add(L);f.second.add(g);f.fans=[R,L]
 let t=0,was=-1;f.haunt=(dt,fx,time)=>{ring.rotation.z=.05*Math.sin(time*1.1);ring.rotation.x=.06*Math.sin(time*.8+1);t+=dt;if(t>.07&&!f.hid&&f.fx.gone.value<.5){t=0;const a=rnd(0,TAU);fx.burst(f.pos.clone().add(new V(Math.sin(a)*.35,rnd(.05,.3),Math.cos(a)*.35)),{count:1,color:FROST,speed:.35,up:.25,fall:-.05,life:1.1,size:.09})}
  const k=f.max?Math.round(24*(1-Math.max(0,f.hp)/f.max))/24:0;if(k!==was){was=k;for(const c of [f.robe,...f.sleeves])c.mesh.material.color.copy(DRESS).lerp(SOAKED,Math.min(1,k*1.15))}}
}
// ---------------- how she stands ----------------
const slim={wide:.12,len:.26}
Object.assign(POSE,{
 snowside:S([-.52,-.46,.18],[-.55,-.1,.8],{drop:.05,turn:-.18,lean:.02,left:[.52,-.46,.18],...slim}),
 snowtail:S([-.56,-.3,-.2],[-.8,.2,-.5],{drop:.12,turn:-.7,lean:.06,left:[.28,-.18,.5],lead:'L',len:.4,wide:.14}),
 snowhigh:S([-.34,.38,.02],[-.45,.9,-.1],{drop:.04,lean:-.08,left:[.34,.38,.02],...slim}),
 snowpoint:S([-.5,-.04,-.16],[-.4,.8,-.3],{drop:.1,turn:-.8,lean:.02,left:[.2,-.16,.56],lead:'L',len:.42,wide:.14}),
 // Only the eyes over the fan.
 snowclash:S([-.02,-.42,.3],[.05,1,.1],{drop:.05,turn:-.1,lean:.03,left:[.5,-.5,-.12],...slim}),
 snowtalk:S([-.02,-.43,.27],[.03,1,.06],{drop:.02,turn:0,lean:.0,len:.1,wide:.09,left:[.28,-.76,.06]})})
const O=(k,o)=>()=>CUT[k]({wide:.16,...o})
SCHOOLS.Snow={clash:'snowclash',high:'snowhigh',side:'snowside',tail:'snowtail',point:'snowpoint',pair:true,away:'slide',
 a:[O('whirl',{left:[.52,-.1,.1]}),O('rise',{left:[.5,-.3,-.1]}),O('flat',{left:[.5,-.36,.1]})],b:[O('whirlL',{left:[.5,-.1,.1]}),O('liftL',{left:[.5,-.3,.0]}),O('flatL',{left:[.5,-.36,.1]})],over:[O('men',{left:[.2,.2,.3]})],thrust:[O('reach',{left:[.4,-.3,-.2]})],charge:[O('flat',{left:[.5,-.3,-.2]})],
 // Round you, always at the same speed. Her feet do not seem to have much to do with it.
 walk:(e,dt,k)=>({dir:k.round(e.side).addScaledVector(k.to,(k.far-4.4)*.7),speed:1.9}),sway:[.03,.6]}
// ---------------- what she throws ----------------
const fling=w=>[[0,POSE.snowside],[w*.5,S([-.56,-.06,-.3],[-.8,.25,-.55],{drop:.14,turn:-1.05,lean:-.04,lead:'L',left:[.24,-.2,.5]}),'io'],[w-.24,S([-.54,-.02,-.36],[-.75,.3,-.6],{drop:.15,turn:-1.15,lean:-.06,lead:'L',left:[.22,-.2,.52]})],[w-.1,S([.02,-.14,.64],[.4,.1,.9],{drop:.18,turn:.6,lean:.16,len:.5,left:[.5,-.16,-.24]}),'in'],[w+.4,S([.1,-.1,.6],[.5,.2,.8],{drop:.16,turn:.65,lean:.14,len:.5,left:[.5,-.12,-.26]}),'out']],
 take=w=>[[0,S([.1,-.1,.6],[.5,.2,.8],{drop:.15,turn:.6,lean:.12,len:.48,left:[.5,-.12,-.26]})],[w,S([-.12,.26,.44],[-.1,1,.3],{drop:.05,turn:-.1,lean:-.06,left:[.46,-.44,.06],...slim}),'io'],[w+.2,S([-.44,.16,.04],[-.7,.7,-.1],{drop:.08,turn:-.6,lean:-.02,left:[.46,-.4,.2],...slim}),'out'],[w+.5,POSE.snowside]],
 lift=w=>[[0,POSE.snowside],[w*.4,S([-.3,.4,.06],[-.3,.95,0],{drop:.03,lean:-.1,left:[.3,.4,.06],...slim}),'io'],[w-.24,S([-.3,.44,.0],[-.35,.95,-.1],{drop:.03,lean:-.13,left:[.3,.42,.06],...slim})],[w-.08,S([-.08,-.2,.62],[.2,0,1],{drop:.09,turn:.4,lean:.1,left:[.34,.4,-.04],...slim}),'in'],[w+.5,S([-.08,-.24,.6],[.2,-.1,1],{drop:.09,turn:.4,lean:.1,left:[.34,.38,-.04],...slim})]],
 flick=(w,l)=>{const a=l?S([-.32,.38,-.02],[-.3,.95,-.1],{drop:.05,turn:-.4,left:[.1,-.2,.6],...slim}):S([-.08,-.2,.62],[.2,0,1],{drop:.08,turn:.4,left:[.34,.38,-.04],...slim}),b=l?S([-.08,-.2,.62],[.2,0,1],{drop:.08,turn:.4,left:[.34,.38,-.04],...slim}):S([-.32,.38,-.02],[-.3,.95,-.1],{drop:.05,turn:-.4,left:[.1,-.2,.6],...slim});return [[0,b],[w*.45,b],[w-.05,a,'in'],[w+.5,a]]},
 whirls=w=>{const [a,b,c]=CUT.whirl({left:[.56,-.1,.1],wide:.2}),T=-a.spin,q=.5;return [[0,POSE.snowtail],[w*.32,S([-.1,-.5,.3],[.6,-.3,.6],{drop:.24,turn:.5,lean:.24,left:[.1,-.4,.34],lead:'L',len:.4}),'io'],[w-q,{...a,spin:0}],[w,{...b,spin:T},'io'],[w+.2,{...c,spin:T},'out'],[w+.6,{...c,spin:T}]]}
const out=(w=1,o)=>byHand(cutA(w,{reach:11,still:true,cold:'out',...o}),fling(w)),back=(w=.5,o)=>byHand(cutB(w,{reach:14,still:true,parry:true,cold:'back',...o}),take(w)),
 gust=(w=1.15,o)=>byHand(cutB(w,{reach:10,still:true,red:true,big:true,cold:'gust',...o}),whirls(w)),
 ice=(n,k)=>Array.from({length:n},(_,i)=>{const w=i?.34*k:1.15*k;return byHand(cutA(w,{reach:13,still:true,weak:.6,cold:'ice',i,n,next:i<n-1?.1*k:undefined}),i?flick(w,i%2===0):lift(w))})
class Cold{
 constructor(e,fight,land){
  Object.assign(this,{e,fight,P:fight.player,land,at:'hand',t:0,p:new V(),spin:0})
  const mat=(c,gap)=>glyphs(new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}),{cell:[.026,.044],gap,space:'rest'});this.f=new THREE.Group();this.f.add(fan(mat));this.arcs=[0,PI].map(a=>{const m=crescent(FROST);m.visible=true;m.scale.setScalar(.3);m.position.set(Math.sin(a)*.42,0,Math.cos(a)*.42);m.rotation.y=a;this.f.add(m);return m});this.f.visible=false
  const g=melt([new THREE.ConeGeometry(.045,.5,6).translate(0,.25,0),new THREE.ConeGeometry(.045,.16,6).rotateX(PI).translate(0,-.08,0)]).rotateX(PI/2),m=glyphs(new THREE.MeshBasicMaterial({color:'#a8dcf5'}),{cell:[.024,.04],gap:.55,space:'rest'});this.ice=Array.from({length:6},()=>{const q=new THREE.Mesh(g,m);q.visible=false;q.frustumCulled=false;return {m:q,p:new V(),on:0}})
  // A wall of snow, taller than you.
  const u=this.u={now:{value:0},k:{value:0}};this.wall=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.1,2.5,40,1,true,-.82,1.64),glyphs(new THREE.MeshBasicMaterial({color:'#d9efff',side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.1,.165],exact:true,gap:.14,uniforms:u,vertexHead:'uniform float now;',vertex:'vSheet=vec2(uv.x*5.4,uv.y*2.5);{float w_=uv.y;transformed.xz*=1.+.1*sin(uv.x*17.+now*9.)*w_+.16*w_*w_;}',fragmentHead:'uniform float now,k;',
   fragment:'{float e_=smoothstep(0.,.16,vSheet.x/5.4)*smoothstep(1.,.84,vSheet.x/5.4),y_=vSheet.y/2.5,q_=hash(floor(vec2(id.x*.5,id.y-floor(now*22.))));float a_=e_*(1.-y_*y_*.9);if(q_>a_*1.15)discard;outgoingLight*=k*(.25+.7*(1.-y_))*(.6+.6*q_);}'}));this.wall.visible=false;this.wall.frustumCulled=false
  land.scene.add(this.f,this.wall,...this.ice.map(q=>q.m))}
 you(){return this.P.pos.clone().setY(this.P.pos.y+1.15)}
 // Her own fan, sent back to her.
 returned(){this.at='home';this.from=this.p.clone();this.t=0;this.hurt=true}
 update(dt){
  if(!dt)return;const {e,P}=this,fx=this.fight.effects,b=e.blow?.cold?e.blow:e.move?.cold?e.move:null,left=b?b.contact-e.t:9,face=new V(Math.sin(e.goal),0,Math.cos(e.goal)),side=new V(face.z,0,-face.x),live=e.dead===undefined&&!e.kneels;this.t+=dt
  // ---- the fan ----
  const hand=()=>e.steelAt().at.clone()
  if(this.at==='hand'){if(live&&b?.cold==='out'&&left<.25&&left>-.1){this.at='out';this.from=hand();this.s=e.side||1;this.b=b;sfx.play('swing_heavy',{at:e,volume:.6,rate:1.35})}}
  else if(this.at==='out'){const u=Math.min(1,1-left/.25);if(this.b!==b&&e.blow!==this.b&&u<1&&!b){this.at='home';this.from=this.p.clone();this.t=0}else{this.p.lerpVectors(this.from,this.you(),u).addScaledVector(side,this.s*1.1*Math.sin(PI*u));if(u>=1){this.at='past';this.t=0;this.from=this.p.clone();this.far=P.pos.clone().addScaledVector(face,4.8).addScaledVector(side,-this.s*1.7).setY(P.pos.y+1.5)}}}
  else if(this.at==='past'){const u=1-Math.pow(1-Math.min(1,this.t/.42),2.2);this.p.lerpVectors(this.from,this.far,u);this.p.y+=.12*Math.sin(this.t*9);if(live&&b?.cold==='back'){if(left<.32){this.at='back';this.from=this.p.clone();this.b=b;sfx.play('swing_heavy',{at:{pos:this.p},volume:.6,rate:1.5})}}else if(!live||this.t>.5&&!e.pattern||this.t>1.6){this.at='home';this.from=this.p.clone();this.t=0}}
  else if(this.at==='back'){const u=Math.min(1,1-left/.32);if(u>=1||e.blow!==this.b&&!b){this.at='home';this.from=this.p.clone();this.t=0}else this.p.lerpVectors(this.from,this.you(),u*u).addScaledVector(side,this.s*.9*Math.sin(PI*u))}
  else{const u=Math.min(1,this.t/(this.hurt?.2:.26)),h=this.hurt?this.fight.chest(e):hand();this.p.lerpVectors(this.from,h,u);if(u>=1){this.at='hand';if(this.hurt){this.hurt=false;sfx.play('cut_deep',{at:e,volume:.9});fx.burst(h,{count:46,color:'#d8261c',speed:6,up:1,fall:4,life:.7,size:.11});this.fight.freeze=Math.max(this.fight.freeze,.08);e.hp=Math.max(1,e.hp-e.max*.035)}else if(live)sfx.play('deflect',{at:e,volume:.25,rate:1.7})}}
  const air=this.at!=='hand'&&!e.hid;this.f.visible=air;if(e.fans)e.fans[0].visible=!air
  if(air){this.spin+=dt*25;this.f.position.copy(this.p);this.f.rotation.set(.22,this.spin,0,'YXZ');const hot=this.at==='back'||this.at==='out';for(const m of this.arcs){m.material.color.set(hot?BLUE:FROST);m.material.opacity=hot?.9:.5}if(Math.random()<dt*50)fx.burst(this.p,{count:1,color:FROST,speed:.6,fall:.6,life:.6,size:.1})}
  // ---- the ice ----
  const n=b?.cold==='ice'?b.n:0,head=e.pos.clone().setY(e.pos.y+1.62*(e.size||1))
  this.ice.forEach((q,j)=>{
   if(!n||!live){if(q.on){if(q.on===1)fx.burst(q.p,{count:9,color:FROST,speed:2,up:.6,fall:6,life:.6,size:.09});q.on=0;q.m.visible=false}return}
   if(j>=n)return;const l=j===b.i?left:9;if(j<b.i){if(q.on){q.on=0;q.m.visible=false}return}
   const a=(j-(n-1)/2)*.46,home=head.clone().addScaledVector(side,Math.sin(a)*1.05).setY(head.y+.18+Math.cos(a)*.72).addScaledVector(face,-.1);let s=1
   if(b.i===0){s=Math.max(0,Math.min(1,(e.t/b.contact-.12-.09*j)/.22));if(s>0&&!q.on){q.on=1;sfx.play('stones_light',{at:e,volume:.18,rate:1.9+.12*j})}}else q.on||=1
   if(l<.2){if(!q.from){q.from=q.p.clone();sfx.play('knife',{at:e,volume:.55,rate:.8+.05*j})}q.p.lerpVectors(q.from,this.you(),Math.min(1,1-l/.2));if(l<=0){q.on=0;q.m.visible=false;q.from=null;fx.burst(this.you().addScaledVector(face,-.5),{count:22,color:FROST,speed:5,up:.8,fall:7,life:.55,size:.1});return}}
   else{q.from=null;q.p.copy(home);q.p.y+=.03*Math.sin(this.t*5+j)}
   q.m.visible=s>0;q.m.scale.setScalar(Math.max(.01,s));q.m.position.copy(q.p);q.m.lookAt(this.you());if(j===b.i&&l<.45&&Math.random()<dt*40)fx.burst(q.p,{count:1,color:'#ffffff',speed:.4,fall:0,life:.3,size:.12})})
  // ---- the wall ----
  if(live&&b?.cold==='gust'&&left<.5&&left>.05&&!this.go){this.go={p:e.pos.clone(),d:face.clone(),t:0,v:(flat(e.pos,P.pos)-.4)/Math.max(.1,left)};sfx.play('boss_wave',{at:e,volume:.8,rate:.8});this.fight.shake=Math.max(this.fight.shake,.12)}
  if(this.go){const g=this.go;g.t+=dt;g.p.addScaledVector(g.d,g.v*dt*(g.t>.55?.6:1));const y=this.land.world.height(g.p.x,g.p.z);this.wall.visible=true;this.wall.position.set(g.p.x-g.d.x*3.2,y+1.15,g.p.z-g.d.z*3.2);this.wall.rotation.y=Math.atan2(g.d.x,g.d.z);this.u.now.value+=dt;this.u.k.value=Math.min(1,g.t*7)*Math.max(0,1-Math.max(0,g.t-.62)/.4);const q=new V(g.d.z,0,-g.d.x);for(let i=0;i<4;i++)fx.burst(g.p.clone().addScaledVector(q,rnd(-2.3,2.3)).setY(y+rnd(.05,.9)),{count:1,color:Math.random()<.2?RED:'#eaf6ff',speed:2,dir:g.d,up:1.6,fall:3,life:.6,size:.12});if(g.t>1.02){this.go=null;this.wall.visible=false}}
 }
 dispose(){for(const o of [this.f,this.wall])o.parent?.remove(o);this.f.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});this.wall.geometry.dispose();this.wall.material.dispose();for(const q of this.ice)q.m.parent?.remove(q.m);this.ice[0].m.geometry.dispose();this.ice[0].m.material.dispose()}
}
// ---------------- footprints ----------------
export const FOOT=()=>melt([new THREE.CircleGeometry(.042,10).scale(1,1.25,1).translate(0,-.085,0),new THREE.CircleGeometry(.05,10).scale(1.02,1.3,1).translate(.004,.045,0),new THREE.PlaneGeometry(.05,.1).translate(-.008,-.02,0),...[[-.034,.135,.017],[-.011,.142,.0135],[.011,.138,.012],[.03,.127,.011],[.047,.111,.0095]].map(([x,y,r])=>new THREE.CircleGeometry(r,7).translate(x,y,0))]).rotateX(-PI/2)
class Prints{
 constructor(scene,n=96){this.n=n;this.i=0;this.l=[];this.m=new THREE.InstancedMesh(FOOT(),new THREE.MeshBasicMaterial({color:'#ffffff'}),n);this.m.frustumCulled=false;this.zero=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++){this.m.setMatrixAt(i,this.zero);this.m.setColorAt(i,new THREE.Color('#0d1a22'))}this.m.visible=false;scene.add(this.m)}
 add(p,yaw,left,red){const i=this.i=(this.i+1)%this.n,m=new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromAxisAngle(UP,yaw+PI),new V((left?-1:1)*1.6,1,1.6));this.m.setMatrixAt(i,m);this.m.setColorAt(i,new THREE.Color(red?'#7a0f14':'#0d1a22'));this.m.instanceColor.needsUpdate=this.m.instanceMatrix.needsUpdate=true;this.m.visible=true;this.l.push({i,t:0})}
 update(dt){for(const q of [...this.l]){q.t+=dt;if(q.t>5.5){this.l.splice(this.l.indexOf(q),1);this.m.setMatrixAt(q.i,this.zero);this.m.instanceMatrix.needsUpdate=true}}if(!this.l.length)this.m.visible=false}
 clear(){for(const q of this.l)this.m.setMatrixAt(q.i,this.zero);this.l.length=0;this.m.instanceMatrix.needsUpdate=true;this.m.visible=false}
 dispose(){this.m.parent?.remove(this.m);this.m.geometry.dispose();this.m.material.dispose();this.m.dispose()}
}
// ---------------- her great attack ----------------
const white=h=>k=>{const {e,P,fx,fight,box}=k,W=h.land.world,prints=new Prints(h.land.scene),my=h.white={walking:false,found:false},look=[1,-1].map(()=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.032).scale(1.5,.62,1),new THREE.MeshBasicMaterial({color:FROST,fog:false}));m.visible=false;box.add(m);return m});let gone=0,want=0,lit=0
 my.open=()=>{my.found=true;k.w&&(k.w.gone=false)}
 const place=p=>{e.pos.set(p.x,k.H(p.x,p.z),p.z);e.sure=null},settle=()=>{for(const c of e.cloths)c.first=true;const d=k.to();e.yaw=e.headYaw=e.goal=Math.atan2(d.x,d.z)}
 // A line of steps toward you, from a to a. How far out it begins, and where it ends. at(p): she is where it ends.
 function*walk(a,T,n){
  const l=[{a,from:8.4,to:2.7,at:true}];if(n>1)l.push({a:a+PI*rnd(.62,1.38),from:7.6,to:4.7});if(n>2)l.push({a:a+PI*rnd(.3,.5)*(Math.random()<.5?1:-1),from:8,to:5.2})
  for(const q of l){q.d=0;q.i=0;q.s=rnd(-1,1)}let t=0;my.walking=true;const o=P.pos.clone()
  while(t<T&&!my.found){const dt=yield;t+=dt;const u=Math.min(1,t/T);o.lerp(P.pos,1-Math.exp(-dt*3))
   for(const q of l){const v=q.at?u:Math.min(1,u*1.35),r=q.from+(q.to-q.from)*v,b=q.a+.34*q.s*Math.sin(v*PI*1.4)*(1-v),p=new V(o.x+Math.sin(b)*r,0,o.z+Math.cos(b)*r);if(q.was)q.d+=flat(p,q.was);else q.d=9;const yaw=Math.atan2(o.x-p.x,o.z-p.z)
    if(q.d>.56&&(q.at||v<1)){q.d=0;q.i++;const w=q.i%2?1:-1,x=p.x+Math.cos(yaw)*.1*w,z=p.z-Math.sin(yaw)*.1*w;prints.add(new V(x,k.H(x,z)+.1,z),yaw,w<0,q.at&&v>.55);sfx.play('step_snow',{at:{pos:new V(x,P.pos.y,z)},volume:.85,rate:.92});fx.burst(new V(x,k.H(x,z)+.1,z),{count:5,color:'#eef7fc',speed:1,up:.7,fall:4,life:.45,size:.07})}
    q.was=p;if(q.at)place(p)}}
  my.walking=false;settle()}
 return {*run(n){
   my.found=false;yield*k.come(7);yield*k.room(4.6);k.light(1.2,.6)
   // She opens the snow like a curtain.
   const spin=CUT.whirl({left:[.6,-.05,.1],wide:.14});k.act([[0,POSE.snowside],[.24,POSE.snowclash,'io'],[.42,POSE.snowclash],[.52,{...spin[0],spin:0},'io'],[1.0,{...spin[2],spin:-spin[0].spin},'io'],[3,{...POSE.snowhigh,spin:-spin[0].spin},'io']],{grip:0});sfx.play('boss_rain',{at:e,volume:.55,rate:.6});yield*k.wait(.46);W.white=1;sfx.play('swing_heavy',{at:e,volume:.8,rate:.45});let q=0;yield*k.wait(.5,dt=>{q+=dt;for(let i=0;i<5;i++){const a=rnd(0,TAU),r=rnd(.4,1+4*q);fx.burst(e.pos.clone().add(new V(Math.sin(a)*r,rnd(.1,2),Math.cos(a)*r)),{count:1,color:'#eef7fc',speed:4,dir:new V(Math.cos(a),0,-Math.sin(a)),up:1,fall:0,life:.8,size:.15})}want=q>.26?1:0});want=1;yield*k.wait(.12);k.w.gone=true
   let a=k.angle();const T=[.92,.86,.8][n-1]
   for(const red of [[0,1],[0,1,0],[0,0,1,1]][n-1]){
    a+=rnd(1.3,3.2)*(Math.random()<.5?1:-1);yield*walk(a,[1.4,1.28,1.16][n-1],n)
    if(my.found){k.w.gone=false;W.white=0;want=0;prints.clear();sfx.play('crack',{at:e,volume:.7,rate:1.3});fx.burst(k.chest(e),{count:80,color:'#eef7fc',speed:6,up:1.4,fall:3,life:.8,size:.14});fight.freeze=Math.max(fight.freeze,.1);yield*k.wait(.1);return}
    // Two lights where the last step was. Then all of her.
    lit=red?2:1;k.tint(red?RED:BLUE);k.w.gone=false;yield*k.blows(red?special.charge(T,{run:7.6,big:true,stick:0}):special.pass(T,{run:7.6,stick:0,big:false}),{tail:.16,each:()=>{const l=e.blow?e.blow.contact-e.t:9;want=l<.3&&l>-.16?0:1;if(l<.3)lit=0}});want=1;lit=0;k.w.gone=true;k.tint(k.ink);fx.burst(k.chest(e),{count:40,color:'#eef7fc',speed:3.4,up:.8,fall:.6,life:.8,size:.14});yield*k.wait(.12)}
   W.white=0;const p=k.near(k.angle()+rnd(-.6,.6),4,3);place(p);settle();k.act([[0,POSE.snowside],[.6,POSE.snowside]],{grip:0});want=0;k.w.gone=false;fx.burst(k.chest(e),{count:50,color:'#eef7fc',speed:4,up:1,fall:1,life:.8,size:.14});yield*k.wait(.35)},
  draw(dt){
   prints.update(dt);if(!k.w)want=0;const g=gone;gone+=(want-gone)*(1-Math.exp(-dt*(want?9:24)));if(gone>.003||g>.003)e.fx.gone.value=gone>.97?1.1:gone
   const b=e.blow,u=lit&&b?Math.min(1,e.t/Math.max(.2,b.contact-.3)):0,n=e.bone.head.getWorldPosition(new V()),f=new V(Math.sin(e.yaw),0,Math.cos(e.yaw));look.forEach((m,i)=>{const s=i?-1:1;m.visible=u>0;if(!u)return;m.position.copy(n).addScaledVector(f,.14);m.position.x+=f.z*s*.055;m.position.z-=f.x*s*.055;m.position.y+=.11;m.lookAt(P.pos.x,m.position.y,P.pos.z);m.scale.setScalar(.5+1.5*u);m.material.color.set(lit===2?RED:'#4fb4e8')})},
  clear(){W.white=0;want=0;lit=0;my.walking=false;gone=0;e.fx.gone.value=0},
  gone(){W.white=0;prints.dispose();h.white=null}}}
// ---------------- the frozen pond ----------------
const lie=(H,X,Z,R,y)=>{const N=56,M=16,p=[0,H(X,Z)+y,0],uv=[0,0],ix=[];for(let j=1;j<=M;j++)for(let i=0;i<N;i++){const a=i/N*TAU,r=R*j/M*(j===M?1+.05*Math.sin(a*5+X)+.04*Math.sin(a*9):1),x=Math.sin(a)*r,z=Math.cos(a)*r;p.push(x,H(X+x,Z+z)+y,z);uv.push(x,z)}for(let i=0;i<N;i++)ix.push(0,1+i,1+(i+1)%N);for(let j=0;j<M-1;j++)for(let i=0;i<N;i++){const a=1+j*N+i,b=1+j*N+(i+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function ground(c,h){
 const {land}=h,b=c.b,R=h.d.r,H=(x,z)=>land.world.height(x,z),r=k=>{const n=Math.sin(k*47.3+c.X*.7)*43758.5453;return n-Math.floor(n)},live=[]
 const u={k:{value:0}},pond=new THREE.Mesh(lie(H,c.X,c.Z,R-1.2,.045),glyphs(new THREE.MeshBasicMaterial({color:'#ffffff'}),{cell:[.13,.2],exact:true,gap:.3,fragment:'{float n_=hash(floor(vSheet*.55)),v_=min(abs(sin(vSheet.x*.42+1.7*sin(vSheet.y*.31)+.5*sin(vSheet.y*1.9))),abs(sin(vSheet.y*.37+1.5*sin(vSheet.x*.27+1.)+.4*sin(vSheet.x*2.1))));float c_=smoothstep(.055,.012,v_);outgoingLight=mix(vec3(.012,.031,.043)*(.55+.8*n_),vec3(.16,.3,.38),c_);}'}))
 const snow=new THREE.Mesh(lie(H,c.X,c.Z,R+7,.085),glyphs(new THREE.MeshBasicMaterial({color:'#8fa0ab'}),{cell:[.12,.19],exact:true,gap:.86,uniforms:u,fragmentHead:'uniform float k;',fragment:'{float d_=length(vSheet)/'+(R+7).toFixed(1)+';if(hash(id+5.)>k*1.05*smoothstep(1.,.72,d_))discard;outgoingLight*=.86+.2*hash(floor(id*.13));}'}));snow.visible=false
 pond.renderOrder=-1;live.push(pond,snow);for(const m of [pond,snow]){m.position.set(c.X,0,c.Z);land.scene.add(m)}
 // Whoever came to look for her is still looking.
 const at=[];for(let i=0;i<8;i++){const a=i/8*TAU+.35+.3*r(i),q=R-1.6+1.2*r(i+9),x=Math.sin(a)*q,z=Math.cos(a)*q;if(z>R*.62&&Math.abs(x)<3.6)continue;const yaw=a+PI+.6*(r(i+4)-.5),k=.92+.14*r(i+2),M='#8fa9b8';at.push([x,z,yaw,k]);c.at(x,z,yaw);const tilt=.16+.2*r(i+6)
  b.add(new THREE.CylinderGeometry(.24,.34,.95,8),M,0,.47,0,[0,0,0],.7).add(new THREE.CylinderGeometry(.13,.22,.62,8),M,0,1.2,.05,[tilt,0,0],.7).add(new THREE.SphereGeometry(.12,9,7),M,0,1.62,.13,[0,0,0],.8).add(new THREE.ConeGeometry(.3,.13,12),'#5b7485',0,1.74,.13,[.1,0,0],.8);const g=.5+.9*r(i+7);b.add(new THREE.CylinderGeometry(.045,.055,.62,6),M,.18,1.32,.3,[PI/2-g*.4,0,0],.7);if(i%2)b.add(new THREE.CylinderGeometry(.045,.055,.6,6),M,-.18,1.26,.28,[PI/2,0,.1],.7);b.round?.(0,0,.5)}
 const ice=new THREE.InstancedMesh(new THREE.CylinderGeometry(.44,.66,2.25,7,1),glyphs(new THREE.MeshBasicMaterial({color:'#33525f',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.05,.083],exact:true,gap:.1,uniforms:u,fragmentHead:'uniform float k;',fragment:'if(hash(id+2.)<.42)discard;outgoingLight*=1.-.8*k;'}),at.length);at.forEach(([x,z,yaw,k],i)=>ice.setMatrixAt(i,new THREE.Matrix4().compose(new V(c.X+x,H(c.X+x,c.Z+z)+1.08*k,c.Z+z),new THREE.Quaternion().setFromEuler(new THREE.Euler(.05,yaw,.04)),new V(k,k,k))));ice.frustumCulled=false;land.scene.add(ice);live.push(ice)
 // Snow blown up against everything, and three trees that did not make it.
 for(let i=0;i<14;i++){const a=i/14*TAU+.1,q=R+.2+1.1*r(i+30);if(Math.cos(a)*q>R*.75&&Math.abs(Math.sin(a)*q)<3.2)continue;c.at(Math.sin(a)*q,Math.cos(a)*q,a).add(new THREE.SphereGeometry(1,12,6,0,TAU,0,PI/2).scale(1.5+.9*r(i),.35+.4*r(i+3),.9),'#a7b6c0',0,-.05,0,[0,0,0],.8)}
 for(const [a,q,l] of [[2.6,R+.9,5.4],[4.1,R+1.4,4.6],[5.6,R+.7,6]]){c.at(Math.sin(a)*q,Math.cos(a)*q,a).add(new THREE.CylinderGeometry(.07,.15,l,7),'#aebcc4',0,l/2,0,[.05,0,.04],.7);for(let i=0;i<7;i++){const y=l*(.42+.08*i),s=1.5-.16*i,w=i*2.4;b.add(new THREE.CylinderGeometry(.018,.045,s,5),'#aebcc4',Math.sin(w)*s*.36,y+s*.26,Math.cos(w)*s*.36,[Math.cos(w)*.95,0,-Math.sin(w)*.95],.7)}b.round?.(0,0,.25)}
 // Her sandals. Side by side, the way one leaves them at a door.
 c.at(1.5,R-1.9,PI+.1);for(const s of [1,-1])b.box(s*.09,.06,0,.1,.03,.25,'#c9a765',[0,0,0]);c.at(-3,R-1.4,.3).stoneLamp?.(true)
 h.gone=()=>{h.cold?.dispose();h.cold=null;land.world.white=0;for(const m of live){land.scene.remove(m);m.geometry.dispose();m.material.dispose();m.dispose?.()}live.length=0}
 h.tick=dt=>{const e=h.e,w=land.world.wt||0;u.k.value=Math.min(1,w*1.25);snow.visible=w>.01;if(e&&h.fight.enemies.includes(e)){if(!h.cold||h.cold.e!==e){h.cold?.dispose();h.cold=new Cold(e,h.fight,land)}h.cold.update(dt)}else if(h.cold&&!h.fight.enemies.includes(h.cold.e)){h.cold.dispose();h.cold=null}}
}
const LOOK={robe:'#a9cbdc',body:'#d7e4ea',accent:'#cfe2ec',hat:'#a9cbdc',rim:'#cfe2ec',steel:'#eefaff',trail:FROST,sleeve:1.05,set:'Snow',weapon:'katana',size:1}
export const snow={id:'snow',name:'The White Woman',sign:'雪',land:'snow',r:13,points:5,from:3,task:'Find the white woman',why:'On Mount Yomi, on a frozen pond.',keep:'snow',
 letter:{title:'A letter that will not get warm',to:'To whoever goes up there',text:'She went into the snow after somebody she loved, and she left her sandals at the edge of the pond.\n\nNine of us went to bring her home. I am the one who turned round.\n\nWhen it goes white, look at the ground. Follow no footprints that stop.'},
 guard:'snowclash',pose:'snowtalk',way:'rise',build:ground,
 make:h=>{const n=h.level(),e=h.fight.spawn({name:'The White Woman',hp:42+4.6*n,rest:[.5,1],pace:2.8,boss:true,skilled:true,armored:true,elite:true,look:LOOK,patterns:[[cutA(.5)]]},h.c.X,h.c.Z,{aware:false,danger:0,yaw:0});e.home=new V(h.c.X,e.pos.y,h.c.Z);teach(e,'Snow');e.kuso_=true;return e},
 begin:(e,h)=>{const n=h.level(),{fight,P}=h,k=1-.012*n;let last=-1
  const L=[()=>[out(1.0*k,{next:.34}),back(.52*k)],()=>ice(e.phase_>1?4:3,k),()=>[gust(1.15*k)],()=>[cutA(.52*k,{next:.22}),cutB(.46*k,{next:.22}),cutA(.46*k)],()=>[cutB(.5*k,{next:.22}),cutA(.44*k,{next:.36}),gust(1.0*k)],()=>[out(.92*k,{next:.12}),cutB(.5*k,{next:.12}),back(.42*k)],()=>ice(5,.94*k)]
  e.arts_=L
  lone(e,fight,{school:'Snow',n,hard:.3+.05*n,haste:1.08+.015*n,strings:[2,3],tired:.9,great:white(h),first:[9,11],gap:[22,28],hurt:[1,1.4],bite:.55,
   choose:()=>{const far=flat(e.pos,P.pos)>4.4;let i;do i=Math.floor(Math.random()*(e.phase_>1?7:5));while(i===last||far&&(i===3));last=i;e.begin(L[i]());return true}})
  // Met at the last moment on its way back, the fan goes home by itself.
  const deflected=e.deflected;e.deflected=function(from){const b=this.blow||this.move,hit=fight.perfect_&&b?.cold==='back'&&!this.sig_&&h.cold,r=deflected.call(this,from);if(!hit)return r;h.cold.returned();this.pattern=null;this.stun(1.6);return true}
  // Your blade where the steps are.
  const struck=e.struck;e.struck=function(d,from,o={}){const q=h.white;if(q?.walking&&!o.lethal&&this.dead===undefined){q.open();return struck.call(this,d*1.6,from,{...o,pierce:true})}return struck.call(this,d,from,o)}},
 prize:()=>keep('snow')}
