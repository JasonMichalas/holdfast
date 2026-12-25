import * as T from 'three'
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
import sunrise from './scans/kloppenheim_06_puresky.hdr'
import stone from './scans/rock_face_03Diffuse.jpg'
import limestone from './scans/rock_face_03nor_gl.jpg'
import rust from './scans/rusty_metal_04.jpg'
import oxide from './scans/rusty_metal_04_n.jpg'
// All plates are measurements from Poly Haven, CC0. Keep scalar data linear.
function radiance(bytes){
 const f=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))
 const src=new RGBELoader().parse(f.buffer)
 const o=new T.DataTexture(src.data,src.width,src.height,T.RGBAFormat,src.type)
 o.colorSpace=T.LinearSRGBColorSpace;o.magFilter=o.minFilter=T.LinearFilter
 o.flipY=true;o.wrapS=T.RepeatWrapping;o.needsUpdate=true
 return o
}
export const lightProbe=radiance(sunrise)
let done=[]
function layer(source,rgb=false){
 const image=new Image(),o=new T.Texture(image)
 o.wrapS=o.wrapT=T.RepeatWrapping;o.anisotropy=6
 if(rgb)o.colorSpace=T.SRGBColorSpace
 image.src='data:image/jpeg;base64,'+source
 done.push(image.decode().then(()=>{o.needsUpdate=true}))
 return o
}
export const calcite=layer(stone,true),fault=layer(limestone),iron=layer(rust,true),fleck=layer(oxide)
import texture from './scans/dermis.jpg'
export const dermis=layer(texture,true)
export const scanned=Promise.all(done)
export const domeGL=`
uniform sampler2D measuredRadiance;
vec3 seaSky(vec3 dir){
 vec3 d=normalize(dir);
 float a=atan(d.z,d.x);
 float h=abs(d.y);
 vec2 u=vec2(.612793+(a-.363)/6.2831853,.5+asin(clamp(h,0.,.99999))*.31830989);
 vec3 light=texture2D(measuredRadiance,u).rgb;
 float l=dot(light,vec3(.23,.66,.11));
 vec3 amber=mix(vec3(1.40,.849,.542),vec3(.79,.852,.96),smoothstep(.028,.65,h));
 vec3 weather=mix(light,vec3(l),.09)*amber;
 float sunlight=pow(clamp(dot(d,normalize(vec3(.937,.086,.356))),0.,1.),86.);
 weather*=.61+.28*smoothstep(.22,1.52,l);
 return weather+vec3(1.,.693,.34)*(.09+sunlight*2.15);
}
`

