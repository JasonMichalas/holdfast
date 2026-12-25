import {T,V,mat,mesh,group,box,oval,drum,rod,thread,paint,bake,clamp,sat,mix,pi,tau,cos,sin,fade,noise,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {finish} from './kiln.js'
import {wrack} from './wrack.js'
// The giant wears a glazed ceramic funeral mask with strips of hammered copper replacing broken seams.
import {faceZ} from './passage.js'
function patch(p,m,points,width=.04,z=.035){
 let path=new T.CatmullRomCurve3(points.map(([x,y])=>V(x,y,faceZ(x,y)+z)))
 let g=grid(Math.max(14,points.length*5),3,(a,b)=>{
  let v=path.getPoint(a),t=path.getTangent(a),l=width*(b-.5)*(.61+sin(43*a)*.063+.56*sin(pi*a))
  v.x-=t.y*l;v.y+=t.x*l;v.z=faceZ(v.x,v.y)+z+.009*sin(pi*b)
  return v
 },false,3,1)
 return mesh(p,g,m)
}
export function reef(p,k,x,y,z,r,seed=54){
 let ran=seeded(seed),cluster=group(p,x,y,z)
 for(let j=0;j<13;j++){
  let a=ran(-.97,.97),b=ran(-.84,.85),s=ran(.058,.184)*r
  let barnacle=group(cluster,a*r,b*r*.55,ran(-.025,.027)*r)
  barnacle.rotation.x=1.28+ran(-.23,.23)
  barnacle.rotation.z=ran(-.17,.17)
  let m=['shell','chalk','milk'][j%3]
  let g=grid(16,6,(u,t,i,l)=>{
   let w=[1.06,1.04,.89,.73,.65,.38,.28][l]*s*(i%2?.91:1)
   return V(w*sin(tau*u),s*[-.39,.12,.43,.65,.79,.64,.26][l]*(1+.09*sin(u*6*pi)),w*cos(tau*u))
  })
  mesh(barnacle,g,k[m]);drum(barnacle,k.brass,0,.24*s,0,.33*s,.125*s,8)
  for(let o of barnacle.children.slice())cluster.attach(o)
  cluster.remove(barnacle)
 }
 oval(cluster,k.verdigris,0,0,-.18*r,1.1*r,.531*r,.218*r);bake(cluster);return cluster
}
export function guardian(world,k){
 let p=group(world),tile=group(p),r=seeded(9163)
 const down=finish('fired',0x23415a,.9,.13,.64),mosaic=finish('fired',0xbcb8a4,.84,.12,.83),stripe=finish('fired',0x386569,.73,.32,.68)
 let colors=[down,mosaic,mosaic,stripe,k.glaze,mosaic,k.cobalt,k.milk,k.green]
 // Long curved porcelain vault. Each split has a recessed dark grout line.
 function art(x,y){return V(x,y,faceZ(x,y))}
 let raw=mesh(tile,grid(87,152,(a,b)=>{let v=art(-12+18.47*a,-15+26.36*b);v.z-=.18;return v},false,15,19),k.iron)
 for(let i=0;i<8;i++){
  let y=[-14,-6.7,-3.3,-1.23,.19,2.1,3.54,6.42,11.38][i],dy=[7.3,3.4,2.07,1.42,1.91,1.44,2.88,4.96][i]
  for(let j=0;j<8;j++){
   let x=[-11,-7.74,-4.2,-2.31,.91,2.71,4.01,5.25,6.4][j],w=[3.26,3.54,1.89,3.22,1.8,1.3,1.24,1.15][j]
   let m=colors[(i*3+j+(j%2?3:6))%9]
   if(i===4&&j===3)m=k.deep
   let shape=grid(24,22,(a,b)=>{
    let X=x+.003+a*(w-.006),Y=y+.003+b*(dy-.006)
    let u=X+.122*sin(2*Y+.6*X)+.015*sin(14*Y+.47*X),v=Y+.15*sin(.7*X+Y)+.014*cos(14*X+Y)
    let s=art(u,v)
    s.z+=.023*sin(14*X+3*Y)*.18-.119*(1-fade(0,.039,Math.min(a,b,1-a,1-b)))
    return s
   },false,w*.87,dy*.87)
   mesh(tile,shape,m)
  }
 }
 // The face and far collapsed body have different silhouette scales.
 let core=group(world)
 oval(core,k.deep,-3,-5,-11,9.25,17,6.3)
 oval(core,k.cobalt,-7,-37,-16,11,30,7.81)
 oval(core,k.deep,-11,-85,-19,43,61,23)
 oval(core,k.cobalt,6,-59,-19,19,22,19)
 oval(core,k.milk,-42,-62,-6,26,21,24)
 for(let i=0;i<5;i++){
  let o=tor(core,i%2?k.verdigris:k.gold,-6,-29-i*2.14,-16,11.5+i*.62,.44,64,6)
  o.rotation.x=pi/2;o.scale.y=.81
 }
 bake(core)
 let repair=[
  [[-3.25,2.61],[-2.63,2.12],[-2.53,1.85],[-2.18,1.72],[-1.85,1.54]],
  [[.36,3.8],[.63,3.18],[.52,2.73],[.78,2.48],[.68,2.13],[.93,1.87],[.98,1.51],[1.33,1.43],[1.45,1.03],[1.43,.88],[1.77,.67],[1.83,.24],[2.25,.04],[2.66,-.52],[2.61,-1.13]],
  [[1.46,1.04],[1.87,1.09],[2.31,1.42],[2.63,1.44],[2.83,1.91]],
  [[.38,-.2],[1.43,-.51],[1.53,-.76],[1.88,-1.43],[2.09,-1.49],[2.26,-1.93],[2.87,-2.16]],
  [[-2.25,.24],[-1.8,-.52],[-1.86,-1.21],[-1.13,-1.59],[-.83,-2.13],[-.47,-2.05],[-.47,-2.84],[-.17,-3.1],[-.24,-3.45]],
  [[1.69,5.54],[2.34,4.57],[2.36,4.11],[2.83,3.24],[3.3,3.42],[3.62,3.25],[3.71,2.87],[3.97,2.53],[4.32,2.13],[4.19,1.48],[4.41,1.29]]
 ]
 for(let a of repair){
  patch(tile,k.brass,a,.13,.053);patch(tile,k.copper,a,.089,.073);patch(tile,k.gold,a,.023,.086)
  for(let [x,y] of a){
   let z=faceZ(x,y)+.125
   coin(tile,k.brass,x,y,z,.046,.048,10);coin(tile,k.gold,x,y,z+.03,.031,.019,6)
   box(tile,k.deep,x,y,z+.04,.031,.006,.003).rotation.z=r(-1,1)
  }
 }
 // Brow sweeps upward like a cresting breaker.
 for(let i=0;i<6;i++){
  let path=Array.from({length:25},(_,j)=>{
   let b=j/24,x=-2.71+3.46*b+.015*i,y=2.06+.28*sin(b*pi)+.37*b+i*.085
   return V(x,y,faceZ(x,y)+.41-i*.052)
  })
  thread(tile,[k.brass,k.gold,k.cobalt,k.copper,k.green,k.milk][i],path,i===1?.027:.068,9)
 }
 for(let i=0;i<32;i++){
  let x=r(-2.01,-1.45),y=r(2.17,2.52),z=faceZ(x,y)+.56,scale=r(.15,.83)
  let a=grid(3,10,(u,v)=>V(x+.2*v+sin(i+5*v)*.09+.055*(u-.5)*sin(v*pi),y-scale*v,z+.14*v+.05*sin(i+7*v)+.04*u))
  mesh(tile,a,i%2?k.green:k.verdigris)
 }
 // A separate cheekbone projects forward beneath the eye.
 let ledge=group(p)
 oval(ledge,k.glaze,-.92,-1.64,-2.324,2.257,1.64,1.111)
 oval(ledge,k.cobalt,-3.82,-.51,-2.623,.756,2.23,.712)
 oval(ledge,k.glaze,-6.488,-1.585,-4.53,2.051,1.721,1.276).rotation.y=-.367
 for(let side of [-1,1]){
  let x=side===1?-.82:-6.43,z=side===1?-2.37:-4.205
  let base=group(ledge,x,-1.48,z)
  base.rotation.y=side===1?.061:-.417
  for(let j=0;j<4;j++){
   let points=Array.from({length:21},(_,i)=>{
    let a=-.474+.91*i/20-.084*j
    return V(side*2.08*sin(a),-.365-.146*j+.499*sin(a*2.77),1.079*cos(a)-.038*j)
   })
   thread(base,[k.gold,k.brass,k.cobalt,k.copper][j],points,j===0?.038:.082,7)
  }
  for(let i=0;i<7;i++){
   let u=i/6,r=.048+.087*sin(u*pi)
   coin(base,k.cobalt,side*(u-.5)*1.62,-1.21+.211*u,1.099-.68*(u-.5)**2,r,.088,11)
   coin(base,k.gold,side*(u-.5)*1.62,-1.21+.211*u,1.146-.68*(u-.5)**2,r*.46,.054,12)
  }
  bake(base)
 }
 for(let i=0;i<11;i++){
  let x=r(-2.61,.3),y=r(-1.48,-.41)
  let reach=1-((x+.92)/2.12)**2-((y+1.64)/1.49)**2;if(reach>.025)reef(p,k,x,y,-2.324+1.111*Math.sqrt(reach)+.015,r(.085,.27),i*9+33)
 }
 wrack(p,k);bake(tile);bake(ledge)
 return p
}

