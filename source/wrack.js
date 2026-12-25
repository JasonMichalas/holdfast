import {T,V,group,mat,mesh,pi,tau,sin,cos,sat,mix,clamp,fade,bump,box,oval,drum,rod,thread,paint,bake,seeded} from './foundry.js'
import {grid,tor,coin,spun} from './forms.js'
import {faceZ} from './passage.js'
import {finish,lightTime} from './kiln.js'
// Weather follows copper joints and the lee of shell deposits. The fronds are torn
// ribbons rooted in the original fittings, with a stiffer central rib.
export function wrack(p,k){
 const r=seeded(610),g=group(p)
 const olive=finish('leather',0x535730,.68,.054,.54),kelp=finish('leather',0x2d4431,.751,.12,.32)
 const limpet=finish('shell',0x9b8160,.86,.143,.68),black=finish('leather',0x19242d,.83,.323,.32)
 olive.side=kelp.side=T.DoubleSide
 for(const m of [olive,kelp]){
  const shade=m.onBeforeCompile
  m.customProgramCacheKey=()=> 'wrack2'
  m.onBeforeCompile=(s)=>{
   shade(s)
   s.uniforms.sprayTime=lightTime
   s.vertexShader='uniform float sprayTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float deflection=uv.y*uv.y;
   transformed.z+=.044*deflection*cos(6.7*position.x+sprayTime*1.63+position.y*6.);
   transformed.x+=.057*deflection*sin(sprayTime*1.71+position.y*7.835+position.x*11.);
   `)
  }
 }
 for(const [x,y,z,sz] of [[-2.123,2.52,.438,1.22],[-2.72,.8,.42,1.12],[-2.43,-.65,.561,.91],[.66,.974,.14,.56],[1.959,-.06,.07,1.3],[1.08,-1.23,.068,.8],[2.975,1.63,.045,.741],[4.12,2.47,.063,.87],[3.364,4.758,.094,.833],[-.37,3.98,.054,.743],[-3.72,2.026,.03,1.2],[-1.95,6.21,.04,.81],[-4.19,7.815,.053,1.51]]){
  for(let i=0;i<27;i++){
   let x1=x+r(-.415,.415)*sz,y1=y+r(-.111,.131)*sz,z1=faceZ(x1,y1)+z+r(-.008,.027)
   const size=r(.019,.079)*sz
   let shell=oval(g,i%4?black:limpet,x1,y1,z1,size*.47,size,size*.49)
   shell.rotation.z=r(-1.27,1.83)
   shell.rotation.x=-.45
   if(i%4===0){
    let u=group(g,x1,y1,z1)
    u.rotation.x=1.38+r(-.3,.193);u.rotation.y=r(-1,1)
    spun(u,i%8?k.chalk:limpet,[[-.008,size],[.006,size*.946],[.82*size,size*.719],[size,size*.45],[.619*size,size*.31]],12)
    drum(u,black,0,.62*size,0,.32*size,.24*size,9)
    for(let o of u.children.slice())g.attach(o)
    g.remove(u)
   }
  }
  for(let i=0;i<28;i++){
   let x0=x+r(-.32,.32)*sz,y0=y+r(-.067,.073)*sz,length=r(.077,.735)*sz
   let a=r(0,tau),f=r(.012,.065)*sz
   let ribbon=grid(4,16,(u,v)=>{
    let bend=a+9*v,vv=v+.011*cos(22*v+4*u+a),width=f*(.21+.79*sin(pi*v)**.57)*(1+.138*sin(21*v+a))
    let xx=x0+v*length*.213+.067*sin(bend)*v+(u-.5)*width*cos(bend*.83)
    let yy=y0-length*vv
    return V(xx,yy,faceZ(xx,yy)+z+.071*v+.126*sin(v*pi)+.026*v*cos(2*bend)+(u-.5)*width*sin(bend*.83)+.003*sin(pi*u))
   })
   mesh(g,ribbon,i%3?kelp:olive)
  }
 }
 bake(g)
}
export function crumple(p,oilcloth,depth){
 for(let o of p.children){
  if(o.material!==oilcloth||!o.isMesh||o.geometry.attributes.position.count<160)continue
  let g=o.geometry.clone()
  o.geometry=g
  let pos=g.attributes.position
  for(let j=0;j<pos.count;j++){
   let x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
   let a=Math.atan2(x,z)
   const ridge=sin(29*y+2.7*sin(a+.88)+1.55*sin(11*y+3*a))
   let tension=(1.-Math.abs(ridge))**2.4
   let u=(.026*sin(9*a+13*y)-.099*tension+.016*cos(8*a+39*y))*depth
   pos.setXYZ(j,x*(1+u),y+.008*sin(6*a+23*y)*depth,z*(1+u))
  }
  g.computeVertexNormals()
 }
}

