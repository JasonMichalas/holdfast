import {Vector3} from 'three'
export const V=(...a)=>new Vector3(...a),pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,abs=Math.abs,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),sat=t=>clamp(t,0,1),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>sat(t)**2*(3-2*sat(t)),fade=(a,b,t)=>smooth((t-a)/(b-a)),bump=(x,a,b,d=1)=>fade(a-d,a,x)*(1-fade(b,b+d,x)),pulse=u=>sin(pi*sat(u))**2
export const turn=t=>fade(24,35.9,t)
export const wake=t=>fade(.31,2.52,t)*(1-.96*fade(57.7,60,t))*(1-.83*(fade(9,9.34,t)-fade(9.4,9.85,t)))
export const eyeCentre=V(-.76,.91,-1.69),rx=1.44,ry=1.02
export function rim(u,t,side){
 let a=Math.sqrt(Math.max(0,1-u*u))
 return a*(.078+side*(side>0?.852:.934)*wake(t))+.073*u
}
export function lidZ(u,v){return .664-.401*u*u-.23*v*v}
export function lidPoint(t,u=.596){
 let v=rim(u,t,1);return V(eyeCentre.x+rx*u,eyeCentre.y+ry*v,eyeCentre.z+lidZ(u,v)+.207)
}
export function faceZ(x,y){let a=x+.73,d=y-.91
 return -1.78-.081*a*a-.017*d*d+.14*sin(y*1.6+x*.64)+.056*cos(x*2.7-y*.56)+.37*Math.exp(-((d+1.5)**2)/4)}
export const rail=0,lid=3,cheek=7,cross=10,line=15,jump=17,palm=18,takeoff=19,ear=20,brow=27,release=33
// Each handhold is anchored in a single metre-scale chart on the moving head.
export const ledges=[
 [0,0,0,'rest'],[.529,.383,-.215,'stud'],[.384,.914,-.577,'shell'],[0,0,0,'lid'],
 [.593,1.477,-1.088,'stud'],[1.037,1.042,-1.403,'crack'],[1.466,.712,-1.554,'shell'],
 [1.971,.421,-1.676,'rest'],[2.315,.979,-1.887,'stud'],[2.019,1.565,-1.93,'crack'],[2.34,2.025,-2.14,'stud'],
 [2.774,2.395,-2.45,'crack'],[3.135,2.817,-2.75,'fracture'],[3.556,3.271,-2.941,'shell'],[4.103,3.64,-3.18,'stud'],
 [4.565,3.933,-3.28,'line'],[5.14,4.146,-3.62,'crack'],[5.46,4.624,-3.797,'rest'],
 [0,0,0,'palm'],[0,0,0,'tip'],[6.22,7.41,-5.411,'ear'],[5.873,7.853,-5.318,'shell'],
 [5.36,8.11,-5.048,'shell'],[4.991,8.58,-4.88,'shell'],[4.453,8.725,-4.49,'stud'],[4.091,9.164,-4.381,'line'],
 [3.635,9.48,-4.21,'crack'],[3.21,9.893,-4.04,'rest'],[2.87,10.43,-3.935,'stud'],[2.36,10.76,-3.78,'crack'],
 [2.58,11.43,-3.741,'shell'],[2.26,12.019,-3.75,'stud'],[2.03,12.61,-3.796,'crack'],[1.86,13.214,-3.788,'latch']
]
export const isRest=id=>['rest','palm','tip','ear','latch'].includes(ledges[id][3])
export const palmLift=t=>fade(17.2,24.4,t)
export const runPad=(t,u)=>{
 let rise=palmLift(t),rv=turn(t),s=fade(28,35.75,t)
 return V(7.43+1.328*(1-fade(26.65,32.13,t))+.426*sin(3.55*u)+.176*sin(.71*t)-u*.64,3.18+1.37*rise-1.024*(1-fade(25.21,30.23,t))-18*(1-rise)+1.62*rv-.36*u+.23*sin(pi*u)+.094*cos(.79*t),3.893-u*8.01-7.03*(1-fade(25.28,31.75,t)))
}
export function node(id,t,other=false){
 let [x,y,z,kind]=ledges[id]
 if(id===lid)return lidPoint(t)
 if(id===palm||id===takeoff)return runPad(t,id===palm?0:1)
 if(id===ear)return V(x,y+.13*cos(t*.923),z+.083*sin(t*.818))
 if(kind==='line'){x+=.17*sin(t*1.73);z+=.098*cos(t*1.39);y+=.035*sin(t*3.46)}
 if(other&&id>=cross&&id<=14){let u=sin(pi*(id-9)/6);x-=.331*u;z+=.192*u;y+=.472*u}
 return V(x,y,z)
}
export function toe(id,t,side,other=false){
 let p=node(id,t,other)
 p.x+=.178*side
 p.y+=-1.294+.071*side
 p.z+=.172
 // Restrict the toe to the front of the current plate and let its cleat move with the plate.
 p.z=Math.max(p.z,faceZ(p.x,p.y)+.221)
 return p
}
export const contactPoint=(id,t,side,other=false)=>{
 let o=node(id,t,other),d=side*(isRest(id)?.197:id===3?.098:.079)
 return o.add(V(d,0,0))
}
export const clock=1/120
export const track=[.14,1.17,2.28,3.936,5.422,6.529,7.551,10.888,11.921,12.995,14.052,15.421,16.803,17.88,19.394,20.603,22.004,24.192,32.356,35.713,37.412,38.796,40.11,41.524,42.84,44.31,45.608,47.355,48.555,49.94,51.25,52.523,53.79]
export const sideFor=[0,1,-1,1,1,1,1,1,1,-1,1,1,1,1,1,1,1,1,0,0,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,-1,-1,-1]

