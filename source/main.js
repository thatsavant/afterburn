import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=s=>document.getElementById(s), PI=Math.PI,{sin,cos,sqrt,abs,max,min,atan2,exp}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,V=(...a)=>new T.Vector3(...a)
let seed=178,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'}),scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.055,850)
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08
scene.background=new T.Color(0x101b2a);scene.fog=new T.FogExp2(0x192536,.004)
function at(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>at(p,new T.Group(),...a),mesh=(p,g,m,...a)=>at(p,new T.Mesh(g,m),...a),lit=(color,metalness=.1,roughness=.5,opts={})=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...opts}),flat=(color,k=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(k),side:T.DoubleSide})
function box(p,m,x,y,z,a,b,c){return mesh(p,new T.BoxGeometry(a,b,c),m,x,y,z)}
function rod(p,m,a,b,r,n=8){let u=V(...a),v=V(...b),o=mesh(p,new T.CylinderGeometry(r,r,u.distanceTo(v),n),m);o.position.lerpVectors(u,v,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return o}
function batch(p){let map=new Map();for(let o of [...p.children])if(o.isMesh){o.updateMatrix();if(!map.has(o.material))map.set(o.material,[]);map.get(o.material).push(o.geometry.clone().applyMatrix4(o.matrix));p.remove(o)}for(let [m,gs] of map)mesh(p,mergeGeometries(gs),m)}
function skin(p,m,rows){let g=new T.BufferGeometry(),ix=[],n=rows[0].length;for(let j=1;j<rows.length;j++)for(let i=1;i<n;i++){let k=j*n+i;ix.push(k-n-1,k-n,k,k-n-1,k,k-1)}g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));g.setAttribute("uv",new T.Float32BufferAttribute(new Float32Array(rows.length*n*2),2));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m)}
function tex(size,draw){let c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
let radial=tex(128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [t,a] of [[0,1],[.08,.75],[.24,.32],[.5,.09],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(p,x,y,z,col,w,h=w,opacity=.6){let o=at(p,new T.Sprite(new T.SpriteMaterial({map:radial,color:col,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})),x,y,z);o.scale.set(w,h,1);return o}
// A high range reflection stage with arc lights above, a blue horizon and illuminated track edges.
const env=new T.Scene()
let room=mesh(env,new T.SphereGeometry(46,64,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;
float line(float y,float w){return exp(-abs(y)/w);}
void main(){
vec3 d=normalize(v);float el=d.y,az=atan(d.z,d.x);
vec3 c=mix(vec3(.032,.045,.075),vec3(.17,.26,.41),smoothstep(-.34,.28,el));
c+=vec3(.36,.55,.76)*line(el-.04,.12);
c+=vec3(.7,.86,1.)*line(el-.39+.11*cos(az*2.),.06)*(1.+cos(az*4.));
c+=vec3(1.,.07,.018)*line(el+.16,.011)*(.42+.35*sin(az*5.));
c+=vec3(.26,.46,.7)*line(el+.66,.095);
gl_FragColor=vec4(c,1.);}`}))
for(let s of [-1,1]){
let panel=box(env,flat(0xdbeeff,4),0,5,s*11,27,.48,.06);panel.rotation.z=s*.14
box(env,flat(0x88aeef,1.6),0,-3.4,s*10,22,.71,.05)
box(env,flat(0xadc8e4,2.4),s*12,-1.3,0,.1,.22,18)
box(env,flat(0xeff8ff,4.5),s*11,3,0,.1,.84,14)
for(let i=-4;i<=4;i++){
let h=i%2?2.4:1.5
box(env,flat(0xc8e6ff,11),i*3,h,s*10,1.2,.34,.05)
box(env,flat(0xd7edff,6),s*12,1.3,i*2,.2,.26,.71)
}
}
for(let x of [-7,1.5,5.4]){
let o=box(env,flat(0xdaf0ff,3.4),x,10,0,.94,.05,22);o.rotation.y=.35}
let cube=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType}),capture=new T.CubeCamera(.1,100,cube);capture.update(renderer,env);scene.environment=cube.texture;scene.environmentIntensity=.32
at(scene,new T.HemisphereLight(0xc1e1ff,0x75829b,.58))
at(scene,new T.DirectionalLight(0xe9efff,1.43),-6,12,6)
at(scene,new T.DirectionalLight(0xa1ceff,2.32),7,5,-5)
const paint=lit(0xcad8e3,.58,.21),glass=lit(0x172536,.63,.115,{envMap:cube.texture,envMapIntensity:.58}),carbon=lit(0x171a20,.5,.33),rubber=lit(0x111216,.03,.76),alloy=lit(0xc1c6cd,.88,.245),black=lit(0x030508,.16,.68),red=flat(0xff0803,3),white=flat(0xdcedff,9),steel=lit(0x384451,.69,.41)


const car=group(scene),body=group(car),wheels=[],sides=[-1,1]
function loft(mat,sections,profile){let path=new T.CatmullRomCurve3(sections.map(([x,y,w])=>V(x,y,w)));skin(body,mat,path.getPoints(sections.length*5).map(({x,y,z})=>profile(x,y,z)))}
let clearCoat=new T.MeshPhysicalMaterial({color:0xd6dfe6,metalness:.48,roughness:.29,clearcoat:1,clearcoatRoughness:.155,side:T.DoubleSide})
let fans=group(car),seal=flat(0x21cfff,2),aura=at(car,new T.PointLight(0x60dbff,0,3),0,.064,.81)
for(let side of sides){
box(fans,seal,0,.106,side*1.015,1.87,.024,.056)
glow(fans,0,.065,side*1.058,0x28cfff,2.32,.345,1.55)
for(let x of [-.64,.64]){
let ring=mesh(body,new T.TorusGeometry(.267,.048,10,48),steel,x,.105,side*.5);ring.rotation.x=PI/2
mesh(fans,new T.TorusGeometry(.221,.011,8,48),seal,x,.065,side*.5).rotation.x=PI/2
for(let i=0;i<12;i++){
let a=i*PI/6
box(body,alloy,x+.125*cos(a),.085,side*.5+.125*sin(a),.20,.015,.033).rotation.y=-a+.29
}
}
}
fans.visible=false
const pearl=clearCoat
pearl.color.set(0xc7d2dd);pearl.roughness=.235;pearl.metalness=.58;pearl.envMap=cube.texture;pearl.envMapIntensity=.68
const lacquer=lit(0x10171f,.68,.19,{envMap:cube.texture,envMapIntensity:.53}),disc=lit(0x676e78,.78,.38),smokeGlass=lit(0x220409,.48,.22),tail=flat(0xff0402,6),hot=flat(0xff3821,4.2),graphite=lit(0x47505b,.85,.215,{envMap:cube.texture,envMapIntensity:.64})
function sample(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n,i))}
function line3(mat,pts,r=.009,n=24,p=body){
return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),n,r,7),mat)}
function strip3(mat,n,fn){return skin(body,mat,sample(n,fn))}
function bell(x){return Math.exp(-x*x)}
function mixProfile(rows,u){
let t=clamp(u)*(rows.length-1),i=min(rows.length-2,Math.floor(t));t-=i
return rows[i].map((a,k)=>{let b=rows[i+1][k],p=i?rows[i-1][k]:2*a-b,q=i<rows.length-2?rows[i+2][k]:2*b-a
return a+.5*t*(b-p+t*(2*p-5*a+4*b-q+t*(3*(a-b)+q-p)))})}

// Longitudinal stations, front to rear. Each row defines the centerline,
// roof edge, window base, shoulder crease and maximum half breadth.
pearl.color.set(0xedeae6);pearl.roughness=.247;pearl.metalness=.47;pearl.envMapIntensity=.54
glass.color.set(0x311e19);glass.metalness=.62;glass.roughness=.221;glass.envMapIntensity=.54
const trim=lit(0x070912,.28,.29),shut=lit(0x191b20,.11,.63),bright=lit(0xbcc0c4,.63,.265,{envMap:cube.texture,envMapIntensity:.66})
const stations=[
[2.27,.523,.642,.519,.643,.519,.518,.645],
[2.035,.651,.59,.632,.754,.683,.558,.863],
[1.82,.757,.542,.737,.827,.799,.59,.966],
[1.608,.825,.507,.814,.873,.86,.618,1.015],
[1.367,.911,.861,.887,.893,.882,.647,1.024],
[1.00,1.053,.782,1.024,.889,.884,.691,1.009],
[.718,1.159,.71,1.125,.884,.88,.723,.999],
[.395,1.261,.649,1.224,.881,.874,.755,.992],
[.202,1.289,.619,1.258,.879,.868,.777,.984],
[-.164,1.305,.577,1.27,.871,.873,.802,.982],
[-.598,1.295,.548,1.251,.847,.92,.844,.989],
[-.845,1.274,.536,1.229,.804,.968,.863,1.002],
[-1.018,1.243,.523,1.204,.674,1.047,.879,1.018],
[-1.152,1.212,.509,1.177,.554,1.143,.89,1.029],
[-1.426,1.139,.461,1.102,.689,1.048,.906,1.05],
[-1.705,1.064,.357,1.035,.647,.999,.919,1.047],
[-1.986,.985,.268,.965,.627,.948,.925,1.006],
[-2.263,.939,.343,.931,.558,.926,.918,.928],
[-2.317,.914,.413,.912,.653,.91,.903,.863]]
function station(t){
let a=mixProfile(stations,t/18),j=min(17,Math.floor(t))
if(t<4||t<5&&t>=4){for(let k of [2,3])a[k]=mix(stations[j][k],stations[j+1][k],t-j)}
if(t<=1){for(let k of [4,5,7])a[k]=mix(stations[0][k],stations[1][k],t)}
if(t>=11&&t<=14){a[4]=mix(stations[j][4],stations[j+1][4],t-j);a[5]=mix(stations[j][5],stations[j+1][5],t-j)}
return a}
let lerpPt=(a,b,t)=>a.map((v,j)=>mix(v,b[j],t))
function center(t,k,s){
let [x,h,w,y]=station(t),xx=x+max(0,1-t)**2*.097*(1-k*k)
return [xx,mix(h,y,k*k),s*k*w]}
function base(t,s){let [x,h,w,y,z,b]=station(t);return [x,b,s*z]}
function shoulder(t,s){let a=station(t);return [a[0],a[6],s*a[7]]}
function edge(t,s){return center(t,1,s)}
function sideGlass(t,v,s){
let p=lerpPt(edge(t,s),base(t,s),v)
p[2]+=s*.014*sin(PI*v);return p}
function flank(t,v,s){
let a=base(t,s),b=shoulder(t,s),p=lerpPt(a,b,v)
p[1]+=.018*sin(PI*v)*clamp(1-abs(t-4)/4)
p[2]+=s*.02*sin(PI*v)*clamp(t)
return p}
function outer(t,s){
let [x,y,z]=shoulder(t,s),d=min(abs(x-1.401),abs(x+1.454))
let h=d<.426?.382+sqrt(.426**2-d*d):.279+.032*clamp((-x-1.7)*2)
return [x,h,z-s*(.026-.019*bell(d/.63))+s*.054*bell(t/.8)]}
function panelAt(t,v,s){
let p=lerpPt(shoulder(t,s),outer(t,s),v)
return p}
function segment(m,t1,t2,n,fn){strip3(m,n,u=>fn(mix(t1,t2,u)))}
function stroke(m,fn,r=.0026,n=38){line3(m,sample(n,fn),r,n*2)}
function pair(a,b){return [a,b]}
// Door leaves are separate shells with true front pivots.
const leaves=[],cabin=group(car),wing=group(car)
let opened=false,aperture=0
function createLeaf(s){
let pivot=group(car,.815,.766,s*.965),leaf=group(pivot,-.815,-.766,-s*.965)
leaves.push({s,pivot,leaf})
return leaf}
function patches(fn,s,leaf,n,steps,edge1,edge2,lo,hi,m){
for(let part=0;part<3;part++){
let obj=part===1?leaf:body
let rows=sample(n,t=>sample(steps,v=>{
let bounds=[lo,edge1(v),edge2(v),hi]
return fn(mix(bounds[part],bounds[part+1],t),v,s)}))
skin(obj,m,rows)
if(part===1){
for(let end of [0,n]){let p=rows[end];skin(obj,carbon,[p,p.map(([x,y,z])=>[x,y,z-.057*s])])}
if(fn===sideGlass){
skin(leaf,trim,rows.map(r=>[r[0],[r[0][0],r[0][1]-.031,r[0][2]-.031*s]]))
}
}
}}
const amber=flat(0xff6525,1.85)
function detailLeaf(leaf,s){
for(let n of [0,1]){
let offset=n?.202:0
line3(trim,sample(16,v=>sideGlass(mix(6.91+offset,5.711+offset,v),v,s)),.004,24,leaf)
line3(trim,sample(16,v=>sideGlass(mix(9.994-offset,10.348-offset,v),v,s)),.004,24,leaf)}
let inner=sample(26,t=>{
let p=panelAt(mix(5.46,10.4,t),0,s),q=panelAt(mix(5.835,10.77,t),1,s),b=base(mix(5.7,10.36,t),s)
return [b,[b[0],b[1]-.04,b[2]-.042*s],[p[0],p[1]-.046,p[2]-.116*s],[p[0],.437,p[2]-.129*s],[q[0],q[1],q[2]-.068*s],q]})
skin(leaf,carbon,inner)
line3(amber,inner.map(r=>r[2]),.004,24,leaf)
box(leaf,graphite,.059,.511,s*.836,.719,.044,.065)
batch(leaf)}
function reveal(){
let open=mode==='studio'&&opened
aperture=mode==='studio'?mix(aperture,+open,.113):0
if(abs(aperture-(+open))<.001)aperture=+open
for(let {s,pivot} of leaves){
pivot.rotation.order='YXZ'
pivot.rotation.set(s*.164*aperture,s*.225*aperture,-aperture*1.235)
}
cabin.visible=aperture>.001;wing.visible=cabin.visible
wing.position.set(-2.11-.36*aperture,.949+.224*aperture,0)
wing.scale.y=max(.001,aperture)
}
function furnish(){
box(cabin,black,-.04,.29,0,1.965,.12,1.79)
box(cabin,trim,-.86,.614,0,.338,.67,1.664)
box(cabin,carbon,.847,.649,0,.4,.304,1.597)
box(cabin,graphite,0,.414,0,1.394,.156,.268)
box(cabin,trim,0,.471,0,1.301,.057,.23)
for(let s of sides){
box(cabin,black,.732,.519,s*.685,.289,.39,.381)
box(cabin,black,-.776,.549,s*.659,.309,.512,.435)
box(cabin,trim,-.02,.292,s*.827,1.59,.09,.206)
line3(amber,[[-.692,.324,s*.812],[0,.344,s*.818],[.627,.351,s*.836]],.004,12,cabin)
let seat=mesh(cabin,new T.SphereGeometry(1,24,14),carbon,-.102,.402,s*.443);seat.scale.set(.427,.088,.295)
let back=mesh(cabin,new T.SphereGeometry(1,24,14),trim,-.42,.707,s*.443);back.scale.set(.112,.428,.292);back.rotation.z=.352
for(let d of sides){
let bolster=mesh(cabin,new T.SphereGeometry(1,20,12),graphite,-.382,.683,s*.443+d*.205)
bolster.scale.set(.124,.296,.061);bolster.rotation.z=.31}
mesh(cabin,new T.SphereGeometry(1,20,12),carbon,-.552,1.024,s*.443).scale.set(.089,.114,.17)
let lamp=at(cabin,new T.PointLight(0xff7f32,.38,1.8),.234,.78,.453*s)
}
mesh(cabin,new T.TorusGeometry(.157,.021,10,36),carbon,.4,.738,-.446).rotation.y=1.34
box(cabin,trim,.396,.722,-.446,.052,.052,.276)
box(cabin,lacquer,.506,.747,0,.029,.219,.35).rotation.z=.27
box(cabin,amber,.623,.799,0,.02,.012,1.31)
skin(wing,pearl,sample(32,t=>{let z=t*2.144-1.072,y=z*z*.039
return [[.213,y-.017,z],[.094,y+.014,z],[-.136,y+.036,z],[-.242,y+.064,z],[-.238,y+.021,z],[-.021,y-.032,z],[.213,y-.017,z]]}))
for(let s of sides){
skin(wing,pearl,[-.007,.007].map(d=>[[.21,-.018,s*1.068+d],[.12,-.201,s*1.068+d],[-.218,-.086,s*1.068+d],[-.239,.11,s*1.068+d],[.21,-.018,s*1.068+d]]))
skin(wing,graphite,[-.025,.025].map(d=>[[.48,-.237,s*.563+d],[.021,-.016,s*.563+d],[-.097,-.016,s*.563+d],[.321,-.235,s*.563+d]]))
rod(wing,alloy,[.275,-.239,s*.574],[.05,-.017,s*.574],.014)}
batch(cabin);batch(wing)
}


for(let s of sides){
let leaf=createLeaf(s)
for(let [a,b,m] of [[0,3,pearl],[3,4,glass],[4,16,glass],[16,18,pearl]]){
segment(m,a,b,16*(b-a),t=>sample(16,u=>center(t,u,s)))}
for(let [a,b,m] of [[.001,4,pearl],[4,13.0,glass],[13.0,18,pearl]]){
if(m===glass)patches(sideGlass,s,leaf,55,12,v=>mix(6.9,5.7,v),v=>mix(10,10.36,v),4,13,glass);else segment(m,a,b,36,t=>sample(8,u=>sideGlass(t,u,s)))}
patches(flank,s,leaf,45,12,v=>mix(5.7,5.45,v),v=>mix(10.36,10.41,v),5.18,11.5,pearl);for(let [t0,t1] of [[0,5.18],[11.5,18]])segment(pearl,t0,t1,Math.round((t1-t0)*50),t=>{let top=shoulder(t,s),bottom=outer(t,s)
let edge=1
if(bottom[1]>top[1]){
let l=0,h=1
for(let j=0;j<11;j++){let k=(l+h)*.5;if(flank(t,k,s)[1]>bottom[1])l=k;else h=k}
edge=(h+l)*.5}
return sample(8,u=>flank(t,edge*u,s))})
// The wheel openings run right through the shoulder crease. Clip both panels to the arch.
let bodyRows=[],archRows=[]
for(let j=0;j<=900;j++){
let t=j/50,top=shoulder(t,s),low=outer(t,s),d=min(abs(top[0]-1.401),abs(top[0]+1.454))
let border=top
if(low[1]>top[1]){let l=0,h=1;for(let j=0;j<11;j++){let k=(l+h)*.5;if(flank(t,k,s)[1]>low[1])l=k;else h=k}border=flank(t,(h+l)*.5,s);low=border;top=border}
if(t<=5.18||t>=11.5)bodyRows.push([border,lerpPt(top,low,.14),lerpPt(top,low,.76),low,[low[0],low[1]-.003,low[2]-.014*s]])
if(t<=5.18||t>=11.5)archRows.push([low,[low[0],low[1]-.008,low[2]-.125*s]])}
for(let a of [bodyRows,archRows]){let m=a===bodyRows?pearl:black;skin(body,m,a.slice(0,260));skin(body,m,a.slice(260))}
patches(panelAt,s,leaf,45,12,v=>5.45+v*.37,v=>10.41+v*.37,5.18,11.5,pearl)
detailLeaf(leaf,s)
segment(pearl,4,13.0,93,t=>sample(4,u=>{
let p=sideGlass(t,(.018+u*.106),s);return [p[0],p[1]+.004,p[2]+s*.004]}))

stroke(lacquer,t=>sideGlass(13.0-t*.018,t,s),.006)

for(let [a,b] of [[5.7,5.45],[10.36,10.41]]){
stroke(shut,u=>flank(mix(a,b,u),u,s))
stroke(shut,u=>panelAt(b+u*.37,u,s),.0029)}
for(let t of [3,7.4,10,16])stroke(trim,u=>center(t,u,s),.003)
stroke(trim,t=>center(7.4+2.6*t,.28-.10*t,s))
stroke(trim,t=>edge(3+13*t,s),.0034)
stroke(shut,t=>edge(3*t,s),.0021)
stroke(shut,t=>center(2.48,t,s),.0021)
stroke(shut,t=>flank(16,t,s),.0021)
stroke(shut,t=>sideGlass(16,t,s),.0021)
segment(lacquer,4.56,5.45,16,t=>[panelAt(t,.008,s),panelAt(t,.127,s)].map(p=>[p[0],p[1],p[2]+s*.005]))
line3(flat(0xff741b,3),[[.953,.671,1.02*s],[.91,.676,1.017*s],[.875,.68,1.016*s]],.006)
for(let [a,b] of [[.001,1.967],[5.073,12.145],[15.633,18]]){
segment(carbon,a,b,54,t=>{
let [x,h,z]=outer(t,s);let y=.265+.032*clamp((-x-1.7)*2)
return [[x,y+.011,z],[x,y-.015,z+s*.002],[x,.141,z-.008*s],[x,.114,z-.047*s],[x,.121,z-.162*s]]})}
for(let x of [-1.38,1.38]){
rod(body,graphite,[x,.214,s*.68],[x,.065,s*.68],.133,26)
rod(body,black,[x,.071,s*.68],[x,.059,s*.68],.106,26)}
}
// Wedge nose with a single continuous blade above the dark intake.
function front(u,h,off=0){return [2.367-.097*u*u+off,h,u*(.645+(.52-h)*.208)]}
strip3(lacquer,86,t=>{let u=t*2-1;return [front(u,.272,-.012),front(u,.306,-.003),front(u,.478,.002),front(u,.521)]})
strip3(black,86,t=>{let u=t*2-1;return [front(u,.129),front(u,.304,-.011)]})
strip3(graphite,86,t=>{let u=t*2-1;let y=.123+.027*clamp((.97-abs(u))*7)
return [front(u,.111,-.124),front(u,y,.04),front(u,y+.018,.041),front(u,y+.025,-.018)]})
stroke(white,t=>front(2*t-1,.517,.003),.008)
stroke(steel,t=>front(2*t-1,.308),.005)
for(let s of sides){
stroke(trim,t=>front(s,.519-t*.247),.004)
let lampFace=(t,v)=>sideGlass(t+.008,v,s)
segment(bright,.01,1.012,32,t=>sample(6,v=>{let p=lampFace(t,v);p[1]+=.004;return p}))
stroke(white,v=>{let p=lampFace(.99,v);p[1]+=.008;return p},.007)
for(let j=0;j<6;j++)stroke(flat(0xfff9dd,2),v=>{let p=lampFace(.73+v*.267,j/6+.04);p[1]+=.01;return p},.004,6)
glow(car,2.155,.691,s*.682,0xc1e3ff,.93,.48,.65)
}
// Rear light bar and retracting airfoil. Its upper surface closes flush with the deck.
const airfoil=group(car),bladeM=lit(0xd2dae2,.49,.224),braces=[]
function tailPoint(u,h,offset=0){return [-2.342+.025*u*u+offset,h,u*(.846+.053*(.91-h))]}
strip3(lacquer,84,t=>{let u=2*t-1;return [tailPoint(u,.759),tailPoint(u,.887),tailPoint(u,.909)]})
strip3(pearl,84,t=>{let u=2*t-1;return [tailPoint(u,.554,.075),tailPoint(u,.659,.046),tailPoint(u,.743,-.007),tailPoint(u,.77,-.012)]})
for(let s of sides){
segment(carbon,15.65,18,48,t=>{let [x,h,z]=outer(t,s);return [[x,.438+.166*(t-15.65)/2.35,shoulder(t,s)[2]+s*.004],[x,.156,z+s*.008],[x,.137,z-.196*s]]})
strip3(lacquer,16,u=>[tailPoint(s,.903-u*.349,.074*u),panelAt(18,.55*u,s),panelAt(17.41+.33*u,.477*u+.015,s)].map(([x,y,z])=>[x-.011,y,z+s*.017]))
box(body,carbon,-2.191,.357,.751*s,.184,.411,.232)
glow(car,-2.37,.836,s*.688,0xff1208,1.02,.205,.54)
}
stroke(tail,t=>tailPoint(2*t-1,.843,-.006),.012)
stroke(hot,t=>tailPoint(2*t-1,.845,-.016),.004)
glow(car,-2.38,.843,0,0xff1204,2.2,.214,.54)
box(body,carbon,-2.184,.424,0,.195,.325,1.766)
box(body,black,-2.29,.338,0,.069,.395,1.22)
for(let u of sides){
box(body,carbon,-2.199,.303,.598*u,.317,.364,.056)
line3(graphite,[[-2.35,.146,.611*u],[-2.35,.462,.606*u],[-2.35,.539,.553*u],[-2.35,.566,.42*u],[-2.35,.566,0]],.012)
for(let j of [1,3]){
let a=u*j*.112
rod(body,graphite,[-2.25,.486,a],[-2.363,.486,a],.052,28)
rod(body,black,[-2.365,.486,a],[-2.369,.486,a],.044,28)
}}
for(let j=-3;j<=3;j++)box(body,carbon,-2.227,.269,j*.157,.227,.209,.018).rotation.z=.09
box(body,graphite,-2.329,.402,0,.045,.022,1.11)
box(body,carbon,-2.25,.158,0,.218,.045,1.16)
let plate=tex(512,(c,n)=>{c.fillStyle='#abb8c5';c.fillRect(0,0,n,n);c.fillStyle='#1e2736';c.textAlign='center';c.scale(1,1.52);c.font='90px Impact, Arial';c.fillText('RDSTR',256,218);c.strokeStyle='#52606e';c.lineWidth=9;c.strokeRect(7,9,498,319)})
mesh(body,new T.PlaneGeometry(.313,.142),new T.MeshBasicMaterial({map:plate}),-2.363,.648,0).rotation.y=-PI/2
box(body,white,-2.361,.732,0,.016,.007,.125)
for(let s of sides)for(let x of [-1.454,1.401]){
let wheel=group(car,x,.384,s*.887);wheels.push(wheel)
rod(body,black,[x,.412,.688*s],[x,.412,.77*s],.364,72)
skin(body,black,sample(72,k=>[.741,.968].map(z=>[x+.425*cos(k*PI),.384+.425*sin(k*PI),z*s])))
for(let u of sides)box(body,black,x+u*.422,.259,.837*s,.021,.245,.161)

let tire=[[-.179,.285],[-.171,.347],[-.152,.372],[-.118,.384],[-.08,.384],[-.077,.378],[-.069,.378],[-.066,.384],[-.02,.384],[-.017,.378],[-.009,.378],[-.006,.384],[.036,.384],[.04,.378],[.048,.378],[.051,.384],[.079,.382],[.096,.374],[.109,.353],[.116,.325],[.112,.303],[.107,.281]]
skin(wheel,rubber,sample(84,t=>tire.map(([z,r])=>[r*cos(t*2*PI),r*sin(t*2*PI),s*z])))
function hub(m,r,z,l){return rod(wheel,m,[0,0,s*(z-l)],[0,0,s*z],r,84)}
hub(black,.31,.069,.201);hub(bright,.3,.108,.036)
for(let [r,d,z,m] of [[.301,.008,.114,graphite],[.287,.003,.112,alloy],[.353,.0018,.109,carbon],[.336,.002,.116,carbon],[.062,.006,.138,steel]])mesh(wheel,new T.TorusGeometry(r,d,8,84),m,0,0,z*s)
for(let i=0;i<6;i++){
let a=i*PI/3+PI/2
let pts=sample(9,t=>{let r=.041+t*.26,z=.133+.012*sin(t*PI)-.013*t,h=.042-.012*t
return [[-h,.0],[-h,.009],[-h+.009,.014],[h-.009,.014],[h,.009],[h,0],[-h,0]].map(([w,d])=>[r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),s*(z+d)])})
skin(wheel,lacquer,pts)
for(let j of [1,4])line3(graphite,pts.map(row=>row[j]),.003,12,wheel)}
hub(graphite,.074,.142,.047);hub(black,.038,.15,.014)
box(wheel,alloy,0,0,s*.151,.005,.04,.003).rotation.z=-.22
batch(wheel)
let contact=mesh(car,new T.PlaneGeometry(1.5,1.04),new T.MeshBasicMaterial({map:radial,color:0,transparent:true,opacity:3,depthWrite:false}),x,.022,s*.924);contact.rotation.x=-PI/2}
box(body,black,0,.203,0,4.24,.17,1.394)
batch(body);batch(fans);furnish()


let shade=mesh(car,new T.PlaneGeometry(8,4.6),new T.MeshBasicMaterial({map:radial,color:0x000000,transparent:true,opacity:2.5,depthWrite:false}),0,.026,0);shade.rotation.x=-PI/2
let noise=tex(512,(c,n)=>{let im=c.createImageData(n,n);for(let i=0;i<im.data.length;i+=4)for(let j=0;j<4;j++)im.data[i+j]=j===3?255:rnd()*255;c.putImageData(im,0,0)});noise.anisotropy=4
let sh=Reflector.ReflectorShader
let floor=new Reflector(new T.PlaneGeometry(1100,1100),{textureWidth:960,textureHeight:540,multisample:0,shader:{...sh,vertexShader:'varying vec2 xy;\n'+sh.vertexShader.replace('vUv =','xy=vec2(position.x,-position.y);vUv ='),fragmentShader:'uniform sampler2D grain;varying vec2 xy; uniform vec3 vehicle; uniform vec2 fwd; uniform float flame;\n'+sh.fragmentShader.replace(/vec4 base =[^;]+;\s*gl_FragColor =[^;]+;/,`
vec3 a=texture2D(grain,xy*.137).rgb-.5;
vec3 b=texture2D(grain,xy*.018).rgb-.5;
vec3 c=texture2D(grain,xy*.0017).rgb-.5;
vec2 p=xy;
float dist=length(vec3(xy.x,0.,xy.y)-cameraPosition);
float wet=smoothstep(-.26,.34,c.g+.56*b.r+.28*a.g+.36*c.b);
vec2 t=vUv.xy/vUv.w;
vec2 spread=vec2(.004,.029)*(.96-wet*.8);
vec2 uv=t+spread*(a.rg+b.rg*.48+c.rg*.29);
vec2 blur=vec2(.0004,.008+.009*(1.-wet));
vec3 refl=texture2D(tDiffuse,uv).rgb*.35;
refl+=texture2D(tDiffuse,uv+blur*.61).rgb*.21;
refl+=texture2D(tDiffuse,uv-blur*.61).rgb*.21;
refl+=texture2D(tDiffuse,uv+blur*1.9).rgb*.115;
refl+=texture2D(tDiffuse,uv-blur*1.9).rgb*.115;
float spec=.048+.285*wet;
float worn=1.+a.b*.92+.54*b.g+.36*c.r;
float z=abs(p.y);
vec2 slabs=abs(fract(p/6.+.5+.0008*a.r)-.5)*6.;
float seams=smoothstep(.0,.018+.006*dist,min(slabs.x,slabs.y));
float asphalt=smoothstep(6.8,6.91,z);
worn*=mix(.85,1.05,asphalt)*mix(1.,.66+.34*seams,asphalt);
float tires=1.-smoothstep(.12,.34,abs(z-.995+b.r*.045));
worn*=1.-tires*.31;
float rv=abs(fract(p.x/4.+.5)-.5);
float edge=abs(z-5.22);
float fixtures=exp(-edge*2.1-abs(rv)*6.);
float lanes=1.-smoothstep(.012,.034+dist*.0016,abs(z-4.83));
float edgepaint=step(.56,fract((p.x+z)*.84))*(1.-smoothstep(.31,.34,abs(z-6.38)));
vec2 v=p-vehicle.xz;
vec2 local=vec2(dot(v,fwd),dot(v,vec2(-fwd.y,fwd.x)));
float roadFade=1.-smoothstep(0.,18.,p.x);
vec3 col=vec3(.018,.025,.038)*worn+min(refl,vec3(5.))*spec;
col+=vec3(1.,.013,.004)*fixtures*.24*roadFade*worn;
col+=vec3(.24,.28,.31)*(lanes*.45+edgepaint*.3)*worn*roadFade;
float lamp=length(vec2(abs(fract((p.x-10.)/29.+.5)-.5)*29.,z-26.));
col+=vec3(.046,.079,.112)*exp(-lamp*.238)*worn;
float front=local.x-2.2;
float beam=smoothstep(.0,.58,front)*exp(-.128*front)*(1.-smoothstep(.75,1.2,abs(local.y)/max(.5,1.08+front*.24)));
float tail=exp(-length((local+vec2(2.56,0.))*vec2(1.65,.96)));
float shadow=smoothstep(.71,1.22,length(local*vec2(.415,.835)));
col*=mix(.22+.78*shadow,1.,smoothstep(.0,1.,vehicle.y));
col+=(vec3(.363,.003,.001)*tail+vec3(.236,.315,.443)*beam)*worn*exp(-max(vehicle.y,0.)*.54);
col+=flame*vec3(.24,.48,.81)*exp(-length(local)*.36-vehicle.y*.17)*worn;
gl_FragColor=vec4(mix(col,vec3(.008,.015,.027),smoothstep(90.,217.,dist)),1.);` )}})
let uniforms=floor.material.uniforms
uniforms.grain={value:noise};uniforms.vehicle={value:car.position};uniforms.fwd={value:new T.Vector2(1,0)};uniforms.flame={value:0}
floor.rotation.x=-PI/2;scene.add(floor)
const lightVec=V()
function syncLighting(){
lightVec.set(1,0,0).applyQuaternion(car.quaternion)
uniforms.fwd.value.set(lightVec.x,lightVec.z).normalize()
uniforms.flame.value=jets[0].visible?1:0
sky.material.uniforms.tick.value=time
}
let sky=mesh(scene,new T.SphereGeometry(605,64,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{n:{value:noise},tick:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform sampler2D n;uniform float tick;
float clouds(vec2 u){float f=0.;float amp=.51;for(int i=0;i<6;i++){f+=texture2D(n,u).r*amp;amp*=.51;u=mat2(1.61,1.24,-1.24,1.61)*u;}return f;}
void main(){
vec3 a=normalize(d);
vec2 u=a.xz/(max(a.y,0.)+.12)*.0042+vec2(tick*.000041,0.);
float f=clouds(u);
float key=pow(max(dot(a,normalize(vec3(.83,.24,-.59))),0.),7.);
float cl=smoothstep(.24,.81,f);
float h=max(0.,a.y);
vec3 haze=vec3(.066,.121,.171)+vec3(.081,.044,.025)*pow(.5+.5*cos(a.z*15.+3.3*a.x),3.);
vec3 col=mix(haze,vec3(.002,.005,.016),1.-exp(-h*6.2));
col+=key*vec3(.042,.082,.142)*(.4+cl);
col*=mix(1.,.31+cl*1.21,smoothstep(.016,.18,h));
col=mix(vec3(.008,.015,.027),col*.32,smoothstep(-.005,.085,a.y));
gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}))


const windows=[flat(0xb7d6ff,1.5),flat(0xffb479),flat(0x283445)];const set=group(scene),mark=flat(0xabbacf,.61),strip=flat(0xee2419,2),R=18,A=PI,L=R*A,rx=a=>R*sin(a),ry=a=>R*(1-cos(a))
let concrete=lit(0x84919f,.23,.63),road=group(scene)
let rampTex=tex(1024,(c,n)=>{c.fillStyle='#aab1bb';c.fillRect(0,0,n,n);for(let i=0;i<90000;i++){c.fillStyle='rgba(20,27,34,'+rnd()*.14+')';c.fillRect(rnd()*n,rnd()*n,rnd()*3,rnd()*6)}for(let i=0;i<10;i++){c.fillStyle='#535e6955';c.fillRect(0,i*n/10,n,3);c.fillRect(n/2,i*n/10,2,n/10)}for(let x of [15,506,992]){c.fillStyle='#fff';c.fillRect(x,0,14,n)}for(let x of [405,610])for(let i=0;i<300;i++){c.fillStyle='#16182006';c.fillRect(x+rnd()*55,rnd()*n,5,250)}})
let deck=mesh(road,new T.PlaneGeometry(9,L,1,140),lit(0xe3edff,.15,.7,{map:rampTex,color:0x8d9aa6})),pos=deck.geometry.attributes.position
for(let i=0;i<pos.count;i++){let a=(pos.getY(i)+L/2)/R;pos.setXYZ(i,rx(a),ry(a)+.017,pos.getX(i))}deck.geometry.computeVertexNormals()
for(let s of sides){
let z=4.5*s
box(road,red,-8,36,z,16,.124,.16)
box(road,steel,-8,36.29,z,16,.36,.29)
rod(road,steel,[-16,36.45,z],[21.3,38,z],.116)
rod(road,steel,[-16,36.45,z],[21.3,36.45,z],.09)
for(let k=0;k<18;k++){
let x=-16+k*2
rod(road,steel,[x,36.45,z],[x+2,36.45+(k+1)*.083,z],.062)
rod(road,steel,[x+2,36.45,z],[x+2,36.45+(k+1)*.083,z],.062)
if(x<0){rod(road,steel,[x,36.29,z],[x,36.29,-z],.1);glow(scene,x,35.96,z,0xff2812,1.5,.75,.8)}
}
if(s===1){
let roof=mesh(scene,new T.PlaneGeometry(9,16),deck.material,-8,36.017,0);roof.rotation.order='YXZ';roof.rotation.set(PI/2,PI/2,0)
box(road,steel,-8,36.16,0,16,.25,9)
box(road,mark,-15.95,36.01,0,.10,.05,9)
for(let k=0;k<6;k++)for(let side of sides)box(road,mark,-15.7+k*.38,36,side*3.45,.18,.02,1.65)
}
for(let i=0;i<32;i++){
let a=A*i/32,b=A*(i+1)/32,P=(a,r=R)=>[r*sin(a),R-r*cos(a),z*s*s]
rod(road,red,P(a),P(b),.115);rod(road,steel,P(a,R+.44),P(b,R+.44),.21)
if(i%2===0){rod(road,steel,P(a,R+.44),[21.2,ry(a),z],.097);rod(road,steel,P(a,R+.44),[21.2,ry(a+A/16),z],.079);rod(road,steel,P(a,R+.41),[...P(a,R+.41).slice(0,2),-z],.109)}
if(i%3===0)glow(scene,...P(a),0xff2111,2.6,2.6,.63)}
rod(road,steel,[21.2,0,z],[21.2,ry(A),z],.195)
for(let i=0;i<9;i++){rod(road,steel,[21.2,i*4,z],[24,(i+1)*4,z],.094);rod(road,steel,[24,i*4,z],[21.2,(i+1)*4,z],.094)}
rod(road,steel,[24,0,z],[24,38,z],.13);rod(road,steel,[24,38,z],[rx(A),ry(A),z],.15)
box(set,mark,-85,.01,z,170,.009,.098)
for(let i=0;i<=41;i++){
box(set,strip,-4*i,.044,s*5.2,.57,.041,.091)
box(set,steel,-4*i,.018,s*5.21,.77,.037,.22)
if(i%4===0){box(set,mark,-4*i,.016,s*4.08,1.65,.014,.234)
box(set,mark,-4*i,.02,s*3.78,1.65,.01,.184)}}
for(let i=-6;i<=3;i++){
let x=i*28,z=s*65
box(set,steel,x,4,z,27.95,8,18)
box(set,carbon,x,8.22,z,28,.45,19.5)
let door=flatWindow()
for(let j=-2;j<=2;j++){
box(set,carbon,x+j*4.94,3.74,s*55.97,4.87,7.43,.21)
for(let k=0;k<6;k++)box(set,steel,x+j*4.94,k+.5,s*55.8,4.78,.037,.18)
for(let k=0;k<5;k++)box(set,rnd()>.4?door:windows[2],x+j*4.94+(.913*k-1.83),5.93,s*55.8,.89,.73,.14)
}
box(set,steel,x,7.1,s*55.4,26,.28,1.52)
box(set,i%3===0?windows[1]:windows[0],x,6.949,s*54.69,20,.13,.14)
box(set,carbon,x,.36,s*44,27.96,.72,.81)
box(set,strip,x,.745,s*44,27.9,.042,.07)
for(let j=0;j<7;j++)box(set,mark,x+j*4-12,.43,s*43.562,.24,.41,.05)
if(i%2===0){
box(set,steel,x+5,9,z,5,2.2,7)
for(let a=0;a<6;a++)box(set,carbon,x+4.92,8.5+a*.22,z-3.55*s,4.68,.115,.11)
rod(set,steel,[x+6,9,z],[x+6,15,z],.068)
box(set,red,x+6,15,z,.127,.196,.127)
}}
}
function flatWindow(){return windows[rnd()<.24?2:rnd()<.7?0:1]}
for(let i=0;i<43;i++)box(set,mark,-i*4,.009,0,2.5,.01,.112)
let facades=[]
for(let k=0;k<7;k++){
let map=tex(512,(c,n)=>{
c.fillStyle='#131e2b';c.fillRect(0,0,n,n)
for(let y=0;y<32;y++){
let brightness=rnd(),warm=rnd()>.7
c.fillStyle='#060d15';c.fillRect(0,y*16,n,13)
for(let j=0;j<24;j++){
if(rnd()<.26)brightness=rnd()
c.fillStyle=brightness<.41?'#1b2734':brightness<.8?'#3f5066':warm?'#ffd8a0':'#cde7ff'
c.globalAlpha=.32+.68*rnd()
c.fillRect(j*21.33+1,16*y+2,19,rnd()>.75?4:8)
c.fillStyle='#111a23';c.fillRect(j*21.33+15,y*16,2,12)
}}
});map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;facades.push(new T.MeshBasicMaterial({map,color:new T.Color(.89,.83,.78)}))}
let beacon=flat(0xff1105,4)
for(let i=0;i<174;i++){
let a=2*PI*i/174,r=162+120*rnd(),h=8+rnd()**2*38+(sin(a*6)+1)*7
let x=cos(a)*r,z=sin(a)*r,w=9+rnd()*19
if(abs(z)<39&&x<60&&r<227)continue
let tower=box(set,facades[i%7],x,h/2,z,w,h,16)
let uv=tower.geometry.attributes.uv
for(let m=0;m<uv.count;m++){uv.setXY(m,uv.getX(m)*w/38,uv.getY(m)*h/77)}
box(set,steel,x,h,z,w+.18,.56,16.2)
if(i%2){box(set,carbon,x,h+1.34,z,w*.68,2.51,9)
if(h>36){rod(set,steel,[x,h,z],[x,h+6,z],.178);box(set,beacon,x,h+6,z,.45,.6,.45)}}
}
for(let i=0;i<9;i++){
let x=i*27-142,z=i%2?43.52:-43.52
let pole=group(set,x,0,z)
rod(pole,steel,[0,0,0],[0,12,0],.121);rod(pole,carbon,[0,0,0],[0,2,0],.266)
pole.rotation.y=(i%2?PI:0)+.41
box(pole,carbon,0,12,0,4.6,1.45,.24)
for(let j=-2;j<=2;j++)for(let k=0;k<2;k++)box(pole,white,j*.87,11.64+k*.69,.18,.73,.55,.068)
glow(scene,x,12,z,0x9ccaff,21,12,.34);glow(scene,x,12,z,0xd7ebff,32,1.1,.26)
}
// Triangulated towers and long-range navigation lights
for(let [x,z,h] of [[51,-31,26],[68,47,42],[-98,-68,35],[-170,23,26]]){
for(let s of sides){
rod(set,steel,[x+s*1.7,0,z],[x+s*.5,h,z],.103)
for(let k=0;k<10;k++)rod(set,steel,[x+s*(1.7-k*.12),h*k*.1,z],[x-s*(1.58-k*.12),h*(k+1)*.1,z],.047)}
rod(set,steel,[x,h,z],[x,h+6,z],.087)
box(set,beacon,x,h+6,z,.23,.42,.24);glow(scene,x,h+6,z,0xff3728,5,5,.6)
for(let k of [.36,.65,.9]){box(set,steel,x,k*h,z,3.55,.285,3);box(set,red,x,k*h+.17,z,3.53,.046,3.12)}
}
for(let x of [-157,65])for(let i=-20;i<=20;i++){
box(set,steel,x,.26,2*i,.2,.5,.13);box(set,flatWindow(),x,.54,2*i,.13,.076,.095)}
batch(set);batch(road)

const pad=group(scene),cyan=flat(0x31ffde,2.2)
function placePad(x,w,z){pad.position.set(x,.033,z);pad.scale.set(w,1,level?2.45:3.9);pad.visible=true}
for(let s of sides){box(pad,cyan,s,0,0,.017,.02,2);box(pad,cyan,0,0,s,2,.02,.04);for(let j=-4;j<=4;j++)box(pad,cyan,j*.21,0,s*.885,.034,.02,.13)}
box(pad,cyan,0,0,0,.012,.02,1.5)
mesh(pad,new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color:0x19ffcd,transparent:true,opacity:.12}),0,0,0).rotation.x=-PI/2
// Downsample and scatter bright HDR highlights, then tonemap the combined frame.
let portrait=false
let gl=renderer.getContext(),hdr=!!gl.getExtension('EXT_color_buffer_float'),targetType=hdr?T.HalfFloatType:T.UnsignedByteType
let rt=new T.WebGLRenderTarget(1,1,{type:targetType,samples:Math.min(4,gl.getParameter(gl.MAX_SAMPLES))})
let blooms=Array.from({length:5},()=>new T.WebGLRenderTarget(1,1,{type:targetType,depthBuffer:false}))
const fxscene=new T.Scene(),fxcam=new T.OrthographicCamera(-1,1,1,-1,0,1)
let quad=mesh(fxscene,new T.PlaneGeometry(2,2),null)
quad.frustumCulled=false
function pass(f,u){return new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 p;'+f})}
let downsample=pass(`uniform sampler2D prevMap;uniform vec2 pixel;uniform float first;
vec3 tap(float x,float y){vec3 v=texture2D(prevMap,p+vec2(x,y)*pixel).rgb;return min(v,vec3(13.));}
void main(){vec3 a=(tap(1.,1.)+tap(-1.,1.)+tap(1.,-1.)+tap(-1.,-1.))*.16+tap(0.,0.)*.36;
if(first>.5){float l=max(max(a.r,a.g),a.b);a*=smoothstep(.41,1.52,l);}
gl_FragColor=vec4(a,1.);}`,{prevMap:{value:null},pixel:{value:new T.Vector2()},first:{value:0}})
let grade=pass(`uniform sampler2D frame,m1,m2,m3,m4;uniform vec2 px;uniform float clock;
vec3 soft(sampler2D img,vec2 s){return (texture2D(img,p).rgb*2.+texture2D(img,p+vec2(s.x,0.)).rgb+texture2D(img,p-vec2(s.x,0.)).rgb+texture2D(img,p+vec2(0.,s.y)).rgb+texture2D(img,p-vec2(0.,s.y)).rgb)/6.;}
void main(){
vec2 q=p-.5;
vec3 col=texture2D(frame,p).rgb;
vec3 flare=soft(m1,px*3.)*.146+soft(m2,px*6.)*.123+soft(m3,px*12.)*.108+soft(m4,px*24.)*.142;
col+=flare*.74;
col*=1.02-.66*dot(q,q);
vec3 film=max(col-.002,vec3(0.));
vec3 mapped=(film*(2.35*film+.20))/(film*(2.23*film+.77)+.185);
mapped=mix(mapped,vec3(1.),smoothstep(1.7,9.,max(max(col.r,col.g),col.b))*.094);
mapped=clamp(mapped,0.,1.);
gl_FragColor=vec4(mapped,1.);
#include <colorspace_fragment>
float grain=fract(52.982*fract(dot(gl_FragCoord.xy+fract(clock)*35.,vec2(.06711,.00583))))-.5;
gl_FragColor.rgb+=grain*.013;
}`,{frame:{value:rt.texture},px:{value:new T.Vector2()},clock:{value:0},m1:{value:blooms[1].texture},m2:{value:blooms[2].texture},m3:{value:blooms[3].texture},m4:{value:blooms[4].texture}})
function resize(){
camera.aspect=innerWidth/innerHeight;portrait=camera.aspect<.87
let ratio=min(devicePixelRatio,1.7,1960/innerWidth,1720/innerHeight)
renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight);camera.updateProjectionMatrix()
let w=renderer.domElement.width,h=renderer.domElement.height
rt.setSize(w,h);grade.uniforms.px.value.set(1/w,1/h)
floor.getRenderTarget().setSize(Math.round(w*.66),Math.round(h*.66))
for(let pass of blooms){w=Math.ceil(w/2);h=Math.ceil(h/2);pass.setSize(w,h)}
}
resize();window.onresize=resize
function hero(t){
fans.visible=false;aura.intensity=0;pad.visible=false
let z=36,az=.646+.03*sin(t*.22),d=portrait?max(10.15,4.72/camera.aspect):max(7.45,13.4/camera.aspect)
car.position.set(-86,0,z);car.rotation.set(0,0,0)
camera.position.set(-86-d*cos(az),1.32+.064*sin(t*.27),z+d*sin(az))
camera.rotation.order='YXZ';camera.rotation.set(portrait?.142:.049,(portrait?az+.027:min(.845,.575+.152*camera.aspect)+.017*sin(t*.22))-PI/2,0)
camera.fov=portrait?62:47;camera.updateProjectionMatrix()
}
const showroom=new T.Scene()
showroom.environment=cube.texture;showroom.environmentIntensity=.25
showroom.background=new T.Color(0x0b0c10);showroom.fog=new T.FogExp2(0x0b0a11,.038)
let stage=mesh(showroom,new T.PlaneGeometry(220,220),new T.ShaderMaterial({
vertexShader:'varying vec2 xy;void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec2 xy;uniform sampler2D n;
void main(){
float r=length(xy*vec2(.75,1.12));
float key=length((xy+vec2(-.8,-.8))*vec2(.44,.7));
float fill=length((xy+vec2(2.7,2.))*vec2(.51,.81));
vec3 a=texture2D(n,xy*.063).rgb;
float shadow=smoothstep(.36,1.2,length(xy*vec2(.406,.91)));
vec3 c=vec3(.0025,.0032,.005)+vec3(.06,.061,.093)*exp(-r*.41)
+vec3(.39,.346,.31)*exp(-key*key*.44)+vec3(.082,.123,.164)*exp(-fill);
gl_FragColor=vec4(c*(.945+.11*a.r)*(.06+.94*shadow),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,uniforms:{n:{value:noise}}}));stage.rotation.x=-PI/2
at(showroom,new T.HemisphereLight(0xfff0df,0x625e72,.33))
at(showroom,new T.DirectionalLight(0xfff3df,1.9),2,4,-5)
at(showroom,new T.DirectionalLight(0xdcd6ff,.51),-3,2,3)
at(showroom,new T.DirectionalLight(0xffdfc9,.38),5,4,1)
const views=[[.827,.091,5.73],[0,.02,4.14],[PI/2,.064,5.9],[PI/2,PI/2-.0001,5.91],[PI-.71,.09,5.64],[PI,.026,4.16]]
let studioAz=0,studioEl=0,studioSpan=5,mousePoint=null
function focusView(i){[studioAz,studioEl,studioSpan]=views[i];[...$('angles').children].forEach((o,j)=>o.classList.toggle('picked',i===j))}
function inspectCar(){
screen('studio');showroom.add(car)
car.rotation.set(0,0,0);car.position.set(0,.002,0);body.position.y=0
aura.intensity=0;fans.visible=false;shade.visible=true;for(let w of wheels)w.rotation.z=0
for(let j of jets)j.visible=false
opened=false;$('doors').textContent='Open doors';focusView(0)}
$('doors').onclick=()=>{opened=!opened;$('doors').textContent=opened?'Close doors':'Open doors';if(opened)focusView(4)}
function studioCamera(){
let aim=V(0,.638+.42*aperture,0),r=13.6,span=max(studioSpan/camera.aspect,studioSpan*.46+.16)
span+=aperture*1.036;camera.position.copy(aim).addScaledVector(V(cos(studioAz)*cos(studioEl),sin(studioEl),sin(studioAz)*cos(studioEl)),r)
camera.lookAt(aim);camera.fov=360/PI*Math.atan(span/(2*r));camera.updateProjectionMatrix()
}
$('inspect').onclick=inspectCar;$('exitStudio').onclick=menu
for(let [i,b] of [...$('angles').children].entries())b.onclick=()=>focusView(i)
window.addEventListener('pointerdown',e=>{if(mode==='studio'&&!e.target.closest('button'))mousePoint=[e.clientX,e.clientY]})
window.addEventListener('pointermove',e=>{if(mode!=='studio'||!mousePoint)return;studioAz-=(e.clientX-mousePoint[0])*.007;studioEl=clamp(studioEl+(e.clientY-mousePoint[1])*.006,-.024,PI/2-.001);mousePoint=[e.clientX,e.clientY]})
window.addEventListener('pointerup',()=>mousePoint=null)
window.addEventListener('wheel',e=>{if(mode==='studio')studioSpan=clamp(studioSpan*exp(e.deltaY*.001),2,10)})


function draw(){
reveal();let current=mode==="studio"?showroom:scene;
for(let o of car.children)if(o.isSprite)o.visible=mode!=='studio';if(mode==="studio")studioCamera()
sky.position.copy(camera.position)
syncLighting()
if(!hdr){renderer.render(current,camera);return}
renderer.setRenderTarget(rt);renderer.render(current,camera)
quad.material=downsample
let src=rt
for(let next of blooms){
downsample.uniforms.prevMap.value=src.texture;downsample.uniforms.pixel.value.set(.94/src.width,.94/src.height)
downsample.uniforms.first.value=src===rt?1:0
renderer.setRenderTarget(next);renderer.render(fxscene,fxcam);src=next}
grade.uniforms.clock.value=time
quad.material=grade
renderer.setRenderTarget(null);renderer.render(fxscene,fxcam)
}

const trials=[
['First flight',29.5,0,10,0,1.45,7,17,'Hold W through the climb. Release W at the lip, then hold Space when the cue turns green.'],
['Offset',30.6,1.85,7,0,1.29,5.5,13,'Steer right to line up with the offset pad before takeoff. Hold A to roll the car upright after release.'],
['Crosswind',31.7,0,5,-.383,1.23,4.8,10,'Launch from the right side of the ramp to counter a left crosswind. Hold A to roll, then time the burn.'],
['Dead center',32.4,-1.65,3.3,0,1.18,4,7,'Line up left. Level the car manually and land within 3.3 m of center with a gentle descent.']
]
let free=false,level=0,mode='menu',keys={},s,history=[],idx=0,record,results,scores=[],time=0,acc=0,last=0
try{scores=JSON.parse(localStorage.afterburnVX||'[]')}catch{}
;[-43,-49,-57,-63].forEach((x,i)=>trials[i].splice(8,0,x))
let dt=1/120,down=k=>!!keys[k],left=()=>down('KeyA')||down('ArrowLeft'),right=()=>down('KeyD')||down('ArrowRight'),gas=()=>down('KeyW')||down('ArrowUp'),stop=()=>down('KeyS')||down('ArrowDown')
function initial(){return {phase:0,heading:0,grip:false,hold:0,roll:0,x:free?-57:-103,y:0,z:0,v:0,vz:0,vx:0,vy:0,pitch:0,spin:0,t:0,fuel:trials[level][5],burn:0,after:0,turn:0,rev:0,air:0,lead:99}}
function fail(message){s.fail=message;s.phase=3;s.impact=abs(s.vy);s.burn=0;s.vy=0}
// Free drive uses signed velocity along the road. Suction changes the available
// normal force, not the commanded speed. One integrator spans both transitions.
const g0=9.81,lip=L+15.68
const crawling=()=>!!s.slowTouch||down('ShiftLeft')||down('ShiftRight')
function freeDrive(s,dir){
  let ramp=s.phase===1,throttle=+gas()-stop(),armed=down('Space')||!!s.latched
  let u=ramp?s.dist:0,angle=min(PI,u/R)
  let curve=u>0&&u<L,load=g0*cos(angle)+(curve?s.v*s.v/(R-.53):0)
  s.grip=ramp&&armed
  if(ramp&&!armed&&load<-.001){
    releaseFree(s,angle);return
  }
  let adhesion=armed?22:0
  let grip=max(0,load+adhesion)
  let limit=min(25,grip*1.31)
  let slope=-g0*sin(angle),oldSpeed=s.v,slow=crawling()
  s.crawl=slow
  let drive=0,brake=armed&&throttle===0,turnaround=throttle*s.v<0
  if(brake){
    // Progressive braking into a static wheel lock. No residual creep.
    drive=clamp(-s.v/dt,-17,17)-slope
  }else if(throttle){
    let vmax=slow?2.25:throttle>0?30:12
    let motor=slow?(abs(s.v)>vmax?17:3.45):12.1
    let desired=throttle*vmax
    let accel=clamp((desired-s.v)/dt,-(turnaround?21:motor),turnaround?21:motor)
    if(!slow&&!turnaround)accel*=clamp((vmax-abs(s.v))*.29,.28,1)*min(1,15/max(1,abs(s.v)))
    if(armed){
      // A controlled hill start balances gravity before applying drive torque.
      drive=accel-slope*clamp(1-abs(s.v)/14,.1,1)
      if(slow)drive=accel-slope
    }else drive=accel
  }else drive=clamp(-s.v/dt-slope,-1.72,1.72)
  let accel=slope+clamp(drive,-limit,limit)
  // The lip brake acts only with adhesion and stops the rear contact patch on the deck.
  let room=lip-u
  if(ramp&&armed&&s.v>=0&&throttle>=0){
    let safe=sqrt(max(0,2*16*room))
    if(s.v+accel*dt>=safe-16*dt)accel=max(-s.v/dt,clamp((safe-s.v)/dt-16,-20,accel))
  }
  s.v+=accel*dt
  if(brake&&(abs(s.v)<.0001||oldSpeed*s.v<0))s.v=0
  let ds=.5*(oldSpeed+s.v)*dt
  s.rev+=(ds-s.v*dt)/.384
  s.compression=accel
  if(!ramp){
    let oldX=s.x,oldZ=s.z
    s.turn=mix(s.turn,dir,.09)
    s.heading+=s.turn*clamp(s.v*.22,-1,1)*1.48*dt
    s.x+=ds*cos(s.heading);s.z+=ds*sin(s.heading)
    if(abs(s.z)>41||s.x< -154||s.x>62){
      s.x=clamp(s.x,-154,62);s.z=clamp(s.z,-41,41);s.v=0
    }
    if(oldX<=0&&s.x>0&&abs(s.z)<3.46&&cos(s.heading)>.91){
      s.phase=1;s.dist=s.x;s.heading=0;s.entry=s.v;s.turn=0;s.grip=armed;s.pitch=s.x/R
    }else if(s.x>0&&s.x<25&&abs(s.z)<5.6){s.x=oldX;s.z=oldZ;s.v=0}
    return
  }
  u+=ds
  if(u<=0&&s.v<=0){
    s.phase=0;s.x=min(0,u);s.y=s.pitch=s.dist=s.hold=0;s.grip=false;s.turn=0
    return
  }
  if(armed&&u>=lip-.009&&s.v>-.2&&throttle>=0){u=lip;s.v=0;s.hold+=dt}else s.hold=0
  s.dist=u;s.pitch=min(PI,u/R)
  s.x=u>=L?L-u:rx(s.pitch);s.y=ry(s.pitch)
  if(!armed&&(u>=L||g0*cos(s.pitch)+s.v**2/(R-.53)<0))releaseFree(s,s.pitch)
}
function releaseFree(f,a){
  f.phase=2;f.grip=false;f.vx=f.v*cos(a);f.vy=f.v*sin(a)
  f.launchPitch=a;f.launchSpeed=f.v;f.blockBurn=down('Space');f.v=abs(f.vx);f.hold=0
}


function simulate(){
let q=trials[level],dir=+right()-left()
s.t+=dt;s.rev+=s.v*dt/.384
if(free&&s.phase<2){freeDrive(s,dir);return}
if(s.phase===0){
s.v=clamp(s.v+(gas()?10.8:-2.3)*dt-(stop()?17*dt:0),0,q[1])
s.turn=mix(s.turn,dir,.075);s.vz=s.turn*min(4.4,s.v*.23);s.z+=s.vz*dt;s.x+=s.v*dt
if(abs(s.z)>4.2)fail('Left the runway. Stay between the white lines.')
else if(s.x>=0){if(abs(s.z)>3.46)fail('Clipped the edge. Center the wheels on the ramp.')
else if(s.v<q[1]-.65)fail('Short of launch speed. Hold drive all the way to the ramp.')
else{s.phase=1;s.dist=s.x;s.entry=s.v;s.vz=0;s.turn=0}}}
else if(s.phase===1){
s.grip=s.pitch>1.12
let end=L+15.7
if(s.dist<L){s.v=sqrt(s.entry**2-19.62*s.y)}
else s.v=min(s.v,sqrt(18*max(0,end-s.dist)))
s.dist=clamp(s.dist+s.v*dt,0,end)
if(end-s.dist<.004&&s.v>=0){s.dist=end;s.v=0;s.hold+=dt}else s.hold=0
s.pitch=min(A,s.dist/R);s.x=s.dist>L?L-s.dist:rx(s.pitch);s.y=ry(s.pitch)
if(s.hold>=1.15&&!gas()){
s.phase=2;s.grip=false;s.vx=-[7.5,9.4,11.65,13.35][level];s.vy=0;s.spin=0;s.v=abs(s.vx);s.blockBurn=down('Space')
}}
else if(s.phase===2){
s.air+=dt
if(!down('Space'))s.blockBurn=false
s.pitch=free?mix(s.launchPitch,PI,smooth(s.air/1.06)):PI
if(!level||free)s.roll=smooth((s.air-.09)/1.38)*PI
else s.roll=clamp(s.roll-dir*dt*2.98,0,PI)
s.lock=s.roll>=PI-.001

s.lead=s.vy<0?(s.y-s.vy**2/(2*25.19))/max(1,-s.vy*1.39):99
s.burn=!s.blockBurn&&s.roll>2.5&&down('Space')&&s.fuel>0?min(1,s.fuel/dt):0
if(s.burn&&s.vy>-max(2.35,s.y*.42))s.burn=min(s.burn,.264)
s.fuel=max(0,s.fuel-dt*s.burn)
s.vy+=(35*s.burn*cos(PI-s.pitch)-9.81)*dt
if(free)s.vx+=dt*(stop()?5:gas()?-4.25:0);s.vx+=35*s.burn*sin(PI-s.pitch)*dt*.36
s.vz+=(free?-dir*6:q[4])*dt;s.z+=s.vz*dt;s.x+=s.vx*dt;s.y+=s.vy*dt
if(free&&s.vy<0&&s.x>0&&s.x<R&&s.y<=R-sqrt(R*R-s.x*s.x)&&abs(s.z)<4.1&&s.air>.18){
let a=Math.asin(clamp(s.x/R)),v=min(0,s.vx*cos(a)+s.vy*sin(a))
let old=s;s=initial();s.phase=1;s.dist=R*a;s.pitch=a;s.x=rx(a);s.y=ry(a);s.z=old.z;s.v=v;s.entry=abs(v);s.rev=old.rev;return
}
if(s.y<=0){s.y=0;s.error=abs(PI-s.roll)*180/PI;s.offset=abs(s.x-q[8]);s.side=abs(s.z-q[2]);let bad=s.error>q[7]?'Incomplete roll. Hold A until the car is level.':
abs(s.vy)>q[6]?(s.fuel<.01?'Fuel depleted. Start the burn later.':'Hard impact. Fire earlier and hold through touchdown.'):s.side>(level?1.4:2.86)?'Outside the lane. Steer '+(s.z<q[2]?'right':'left')+' before launch.':s.offset>q[3]?(s.x<q[8]?'Overshot the pad. Start the burn later.':'Short of the pad. Reach full speed and level earlier.'):''
fail(free?(abs(s.vy)>8?"Hard landing":""):bad);s.v=free?-s.vx:abs(s.vx);s.score=bad?0:Math.round(10000-3100*s.offset/q[3]-1800*s.side/(level?1.4:2.86)-2000*s.impact/q[6]-1550*s.error/q[7]+500*s.fuel)
}}
else{
s.after+=dt
if(s.air){s.v=Math.sign(s.v)*max(0,abs(s.v)-dt*(s.fail?9:5));s.x-=s.v*dt;if(free&&s.x<=-153){s.x=-153;s.v=0}s.pitch=mix(s.pitch,PI,.12);s.y=max(0,sin(s.after*16)*exp(-s.after*5)*s.impact*.028)}
if(free&&s.after>1.28){let old=s;s=initial();s.x=clamp(old.x,-152,0);s.z=clamp(old.z,-40,40);s.heading=PI;s.v=old.v}
else if(s.after>1.65)finish()}
}


// FX
const jets=[],vapor=[],sparks=[]
for(let x of [-1.38,1.38])for(let z of [-.685,.685]){
let j=group(car,x,.15,z);jets.push(j)
for(let i=0;i<3;i++)mesh(j,new T.ConeGeometry(.088+i*.046,1.6+i*.6,14,1,true),new T.MeshBasicMaterial({color:[0xe9ffff,0x3ecfff,0x538aff][i],transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:[.68,.35,.16][i]}),0,-.8-i*.3,0).rotation.z=PI
glow(j,0,-.25,0,0x73cfff,1.8,1.8,1)
}
let cloud=tex(192,(c,n)=>{
let im=c.createImageData(n,n),m=Array.from({length:65536},rnd)
function N(x,y){let i=Math.floor(x),j=Math.floor(y),v=(i,j)=>m[(i&255)+(j&255)*256];return mix(mix(v(i,j),v(i+1,j),x-i),mix(v(i,j+1),v(i+1,j+1),x-i),y-j)}
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
let k=(x+y*n)*4,u=x/n,v=y/n,a=0,r=1-4*((u-.5)**2+(v-.5)**2)
for(let i=0;i<6;i++){let f=4*2**i;a+=(N(f*u,f*v)-.5)*.57**i}
let d=clamp((r+.71*a-.12)*1.8)*clamp(r*2.6)
im.data[k]=im.data[k+1]=im.data[k+2]=clamp(.68+a*.56+v*.22)*255;im.data[k+3]=d*255}c.putImageData(im,0,0)})
for(let i=0;i<64;i++){let o=at(scene,new T.Sprite(new T.SpriteMaterial({map:cloud,transparent:true,depthWrite:false})));o.material.rotation=rnd()*6.28;vapor.push(o)}

for(let i=0;i<36;i++)sparks.push(box(scene,flat(0xff8220,4),0,0,0,.19,.022,.025))
let shadow=mesh(scene,new T.PlaneGeometry(12,6),new T.MeshBasicMaterial({map:radial,color:0x000000,transparent:true,opacity:1.4,depthWrite:false}));shadow.rotation.x=-PI/2
let spinCam=0,dragX=null,zoom=1
window.addEventListener('wheel',e=>{if(mode==='run'&&s.phase===1)zoom=clamp(zoom*Math.exp(e.deltaY*.00085),.66,2.5)})
window.addEventListener('pointerdown',e=>{if(mode==='run'&&!e.target.closest('button'))dragX=e.clientX})
window.addEventListener('pointermove',e=>{if(dragX!==null&&mode==='run'){spinCam+=(e.clientX-dragX)*.009;dragX=e.clientX}})
window.addEventListener('pointerup',()=>dragX=null)
let look=V(),eye=V(),smooth=x=>(x=clamp(x),x*x*(3-2*x))
function pose(f,play){
let {x,y,z,pitch,phase,t,air,after}=f
// Local up points into the ramp curve. The airborne car rolls to wheels-down.
fans.visible=f.grip;aura.intensity=f.grip?1.64+.4*sin(t*17):0;let roll=f.roll
car.rotation.order='YZX';car.rotation.set(roll,-f.heading-f.turn*.103,pitch)
let rise=phase===1?.061*smooth(f.dist/1.4)*smooth((L-f.dist)/1.4):0
car.position.set(x-sin(pitch)*rise,y+.012+cos(pitch)*rise,z)
body.position.y=after?-.08*exp(-6*after)*sin(after*21):0
for(let o of wheels)o.rotation.z=-f.rev
shade.visible=phase<2||phase===3
shadow.material.opacity=clamp(.77-y*.019);shadow.visible=phase===2;shadow.position.set(x,.061,z)
for(let j of jets){j.visible=f.burn>0;j.scale.y=(.9+.22*sin(t*86))*min(1,y*.5+.22)*(.6+f.burn*.43)}
for(let i=0;i<vapor.length;i++){
let o=vapor[i],a=(t*.76+i*.618034)%1,side=i%2?1:-1,land=(f.burn&&y<7)||(after&&air),trail=f.burn&&y>=7,tires=!air&&phase===0&&abs(f.v)>8&&i<20
o.visible=!!(land||trail||tires)
if(!o.visible)continue
if(tires){
let dx=-1.48-a*5.2,dz=side*(.93+a*.47)
o.position.set(x+dx*cos(f.heading)-dz*sin(f.heading),.081+a*.145,z+dx*sin(f.heading)+dz*cos(f.heading))
o.material.color.set(0xa5c0cc);o.material.opacity=.052*(1-a)*clamp((abs(f.v)-8)/18);o.scale.setScalar(.19+a*.78);continue}
let r=land?.48+2.75*a:1+a*1.8
o.scale.set(r,r*(land?.77:.95),1);o.material.rotation=i*4.61+t*.42*side
o.material.opacity=sin(PI*a)*(land?.32:.106)*clamp(1-after*.78)
o.material.color.set(land&&i%4===0?0x788997:0xa2bed4)
let dir=i*2.397
o.position.set(x+cos(dir)*(1.5+a*2.3)+a*3.9,land?.09+a*(.64+sin(i)*.24):y-2-5*a,z+sin(dir)*(.98+a*4.6))
}

for(let i=0;i<sparks.length;i++){let o=sparks[i];o.visible=!!(f.fail&&air&&after<.87);if(o.visible){o.position.set(x+after*(5+i%13),max(.08,(i%7)*after-6*after**2),z+sin(i*9)*after*6);o.rotation.z=1-after*3}}
let a=smooth((x+31)/31),b=smooth(pitch/1.8),c=smooth(air/2.2),d=smooth((18-y)/18)*c
if(phase>=1)a=1
if(air)b=1
if(phase===3&&!air)a=0
let orbit=.09+a*.95-b*.34+c*1.50+d*.39,dist=(8.8+a*3+b*3+c*1.5-d*5)*(portrait?1.38:1)
eye.set(x-dist*cos(orbit),y+2.6+a*1.5-b*7+c*9-d*4,z+dist*sin(orbit))
look.set(x+mix(3,0,a)-c*2,y+.9+1.55*a-3.6*c+2*d,z*.8)
camera.fov=portrait?65:54+abs(f.v)*.15-7*d-7*c+6*d
if(free&&phase===0){
let entry=(x<=0?smooth((x+15)/15):0)*smooth((cos(f.heading)-.68)/.23)*smooth((7-abs(z))/3.5)
eye.lerp(V(x-7.35*cos(f.heading),y+2.19,z-7.35*sin(f.heading)),1-entry)
look.lerp(V(x+3*cos(f.heading),y+.98,z+3*sin(f.heading)),1-entry)
camera.fov=mix(53+abs(f.v)*.18,camera.fov,entry)
}
let ceiling=smooth((pitch-1.94)/1.15)*(1-smooth(air/1.36))
if(ceiling){
let u=smooth((f.dist-L)/15.7),ang=.68+u*.22+.126*sin(f.hold*.62)+spinCam
let radius=(portrait?13:9.7)*zoom+3*(1-u)
eye.lerp(V(x-radius*cos(ang),y-2.04-.42*sin(f.hold*.75),z+radius*sin(ang)),ceiling)
look.lerp(V(x,y-.65,z),ceiling);camera.fov=mix(camera.fov,portrait?59:39,ceiling)
}
if(play){
if(!air){eye.set(-29,4,46);look.set(1,18,0);camera.fov=49;if(f.pitch>2.98){eye.set(x-7,32,9);look.set(x,35.4,z);camera.fov=35};if(x< -28&&phase===0){eye.set(-50,1.15,6);look.set(x,.8,z);camera.fov=32}}
else if(y>10){eye.set(x-10,y-5,z+12);look.set(x,y,z);camera.fov=36}
else{eye.set(x-6,1.2,z+10);look.set(x,y+.62,z);camera.fov=35}
}
if(after){eye.y+=.1*sin(after*71)*exp(-5*after);eye.z+=after*1.2}
camera.position.copy(eye);camera.lookAt(look);camera.updateProjectionMatrix()
}
let ctx,muted=false,bus,mixOut,field={},previous=null,noiseBed
function audioStart(){
if(muted)return
if(ctx){ctx.resume();return}
try{
ctx=new AudioContext()
bus=ctx.createGain()
let limit=ctx.createDynamicsCompressor()
limit.threshold.value=-15;limit.knee.value=12;limit.ratio.value=4;limit.attack.value=.004;limit.release.value=.19
let hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=32
mixOut=ctx.createGain();mixOut.gain.value=.8
bus.connect(hp).connect(limit).connect(mixOut).connect(ctx.destination)
let echo=ctx.createDelay(),damp=ctx.createBiquadFilter(),send=ctx.createGain()
echo.delayTime.value=.087;damp.frequency.value=860;send.gain.value=.223
bus.connect(echo).connect(damp).connect(send).connect(hp)
let sr=ctx.sampleRate
noiseBed=ctx.createBuffer(2,3*sr,sr)
for(let j=0;j<2;j++){let vals=noiseBed.getChannelData(j);for(let i=0;i<vals.length;i++)vals[i]=rnd()*2-1}
for(let [name,hz,q] of [['road',135,1.35],['air',490,.61],['vacuum',245,2.25],['turbine',870,1.7],['rocket',90,1.42],['exhaust',510,.65],['drive',155,2.85],['spray',2780,.67],['fan',132,3.1],['silence',360,.56],['hydraulic',560,4.2]]){
let f=ctx.createBiquadFilter(),n=ctx.createBufferSource(),g=ctx.createGain()
f.type='bandpass';f.frequency.value=hz;f.Q.value=q
n.buffer=noiseBed;n.loop=true;n.connect(f).connect(g).connect(bus);g.gain.value=0
n.playbackRate.value=.86+rnd()*.24;n.start(0,rnd()*2);field[name]={g:g.gain,f:f.frequency}}
for(let [name,hz] of [['rotor',55],['stator',83],['coil',160],['pump',61],['flux',275],['pump2',122]]){
let g=ctx.createGain(),osc=ctx.createOscillator();osc.frequency.value=hz;g.gain.value=0
if(name==='rotor'||name==='pump')osc.setPeriodicWave(ctx.createPeriodicWave(Float32Array.of(0,0,0,0,0,0,0,0),Float32Array.of(0,1,.31,.131,.084,.096,.045,.026)))
osc.connect(g).connect(bus);osc.start();field[name]={g:g.gain,f:osc.frequency}}
}catch(e){ctx=null}}
function transient(hz,end,len,vol,noise=false,delay=0){
if(!ctx||muted)return
let t=ctx.currentTime+delay,g=ctx.createGain(),src=noise?ctx.createBufferSource():ctx.createOscillator(),unit=src
if(noise){src.buffer=noiseBed;unit=ctx.createBiquadFilter();unit.type='bandpass';unit.Q.value=.79;src.connect(unit)}
unit.frequency.setValueAtTime(hz,t);unit.frequency.exponentialRampToValueAtTime(end,t+len*.82)
g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+.011);g.gain.exponentialRampToValueAtTime(.00001,t+len)
unit.connect(g).connect(bus);if(noise)src.start(t,rnd()*1.1);else src.start(t);src.stop(t+len+.02)}
function audio(f){
if(!ctx)return
let t=ctx.currentTime
mixOut.gain.setTargetAtTime(muted?0:.8,t,.02)
if(!f||muted){for(let k in field)field[k].g.setTargetAtTime(0,t,.032);previous=null;return}
let speed=clamp(abs(f.v)/32),contact=f.phase!==2,drive=contact?speed:0,g=+f.grip,wind=clamp(Math.hypot(f.v,f.vy)/36),jet=Math.sqrt(f.burn)
function layer(name,vol,hz,tau=.1){let u=field[name];u.g.setTargetAtTime(vol,t,tau);u.f.setTargetAtTime(hz,t,.084)}
let tick=f.t,load=contact&&f.phase<2?(abs(f.compression||0)>1?1:.45):0
let torque=(.58+load*.42),rot=clamp(drive*1.95),flutter=1+.066*sin(tick*48)+.043*sin(tick*63)
layer('silence',.017,345+56*sin(tick*.76),.3)
layer('road',drive*.62,91+speed*65)
layer('air',wind*(contact?.094:.17),245+wind*483,.16)
layer('spray',drive*.035,2200+speed*1000)
layer('drive',drive*.29,147+speed*299)
layer('rotor',rot*.058*torque,44+speed*82,.06)
layer('stator',rot*.021*torque,65+speed*123.4,.06)
layer('coil',rot*.013*torque,134+speed*247,.063)
layer('flux',drive*.006*torque,223+speed*421,.062)
layer('pump',g*.021,57+sin(f.t*3)*.38,.14)
layer('pump2',g*.0095,114.32+sin(f.t*3)*.8,.149)
layer('fan',g*(.217+.014*sin(f.t*6.1)),128+speed*62,.19)
layer('vacuum',g*(.152+.016*sin(tick*7.4)),210+9*sin(tick*2.4),.14)
layer('turbine',g*.041,657+32*sin(tick*2.2))
layer('hydraulic',g*.053,705+18*sin(tick*7.2))
layer('rocket',jet*1.68*flutter,99+9*sin(42*tick),.03)
layer('exhaust',jet*.36*flutter,390+67*sin(tick*14),.033)
if(previous){
let p=previous
if(g&&!p.grip){
transient(166,51,.52,.132);transient(1210,307,.43,.211,true)
transient(57,117,.91,.059,false,.047);transient(274,150,.29,.052,false,.103)}
if(p.grip&&!g){
transient(1540,210,1.31,.179,true);transient(518,120,1.49,.267,true,.031);transient(126,47,1.14,.104);transient(448,95,.62,.046,false,.018)}
if(!p.hold&&f.hold){
transient(142,48,.55,.116);transient(891,213,.254,.152,true)
transient(220,97,.22,.049,false,.074);transient(1610,402,.27,.073,true,.085)}
if(!p.burn&&f.burn){transient(102,38,.84,.234);transient(198,815,.68,.385,true)}
if(f.phase===3&&p.phase!==3){
let impact=clamp(f.impact/18,.47,1)
transient(125,41,1.15,.44*impact);transient(456,91,.89,.85*impact,true)
transient(131,49,.65,.217*impact,false,.101);transient(1620,360,.56,.168*impact,true,.103)
transient(2110,414,1.95,.143*impact,true,.026)}
}
previous={grip:g,hold:f.hold,burn:f.burn,phase:f.phase}
}

function screen(m){
$('studio').hidden=m!=='studio';if(m!=='studio'&&car.parent!==scene)scene.add(car)
mode=m;keys={};acc=0
for(let [id,show] of Object.entries({menu:m==='menu',hud:m==='run',panel:['help','paused','result'].includes(m),pause:m==='run',replay:m==='replay'}))$(id).hidden=!show
document.body.classList.toggle('run',['run','replay','studio'].includes(m));$('brand').textContent=m==='studio'?'Design studio':['menu','help'].includes(m)?'Flight division':free?'Free play':trials[level][0]
$('flash').style.opacity=0
if(m!=='run'&&m!=='replay')audio(null)}
function menu(){free=false;screen('menu');$('num').innerHTML='<em>Trial 0'+(level+1)+'</em>　/　04';$('trial').textContent=trials[level][0];$('ticks').innerHTML=trials.map((q,i)=>'<i class="'+(i===level?'on':'')+'"></i>').join('');$('best').textContent=scores[level]?scores[level].toLocaleString()+' pts':'— — — —'
for(let o of [...vapor,...jets,...sparks,shadow])o.visible=false;shade.visible=true;body.position.y=0;for(let o of wheels)o.rotation.z=0}
function panel(tag,title,html,actions){
$('panel').scrollTop=0
$('panel').innerHTML='<div class=kicker>'+tag+'</div><h2>'+title+'</h2>'+html+'<div id=actions class=row style="flex-wrap:wrap;margin-top:16px"></div>'
actions.forEach(([name,fn],i)=>{let o=document.createElement('button');o.className=i?'secondary':'primary';o.textContent=name;o.onclick=fn;$('actions').append(o)})}
function help(){screen('help');panel('Trial 0'+(level+1),trials[level][0],'<p>'+trials[level][9]+'</p>'+[['Throttle / brake','W / S'],['Steer on approach','A / D'],['Hang at the lip in trials','Hold W'],['Free play suction','Hold Space / Toggle E'],['Free play crawl','Shift + W / S'],['Trial roll left / right','A / D'],['Hold landing jets','Space'],['Restart / pause','R / Esc']].map(([a,b])=>'<div class=line>'+a+'<kbd>'+b+'</kbd></div>').join('')+'<p>Arrow keys also work. Land on the turquoise pad. Score depends on accuracy, impact speed, angle and fuel left.</p>',[['Start run',start],['Back',menu]])}
function start(){
audioStart();transient(104,48,.42,.11);screen('run');s=initial();spinCam=0;zoom=1;history=[];record=null;placePad(trials[level][8],trials[level][3],trials[level][2])
$('instruments').innerHTML=['Speed','Altitude','Descent','Fuel'].map((name,i)=>'<div><label>'+name+'</label><b id=v'+i+'></b><small>'+['km/h','m','m/s','%'][i]+'</small>'+(i===3?'<div class=bar><div id=fuel></div></div>':'')+'</div>').join('')
if(free)pad.visible=false;pose(s,false);hud()}
$('free').onclick=()=>{free=true;start()}
function pause(){if(mode!=='run')return;if(free&&(s.grip||down('Space')&&s.phase===0))s.latched=true;screen('paused');panel('Flight suspended','Paused','<p>'+(free?'Hold Space or tap E to toggle suction. W and S move along the ceiling. Pausing with suction engaged locks it on. Tap E to release, then use Space to land.':trials[level][9])+'</p>',[['Resume',()=>screen('run')],['Retry',start],['Menu',menu]])}
function finish(){
record=s.score>(scores[level]||0)
if(record){scores[level]=s.score;try{localStorage.afterburnVX=JSON.stringify(scores)}catch{}}

result()}
function result(){screen('result');let q=trials[level]
pose(s,false)
let details=s.air?[['Impact speed',s.impact.toFixed(1)+' / '+q[6]+' m/s'],['Roll error',s.error.toFixed(1)+'° / '+q[7]+'°'],['Distance from center',s.offset.toFixed(1)+' / '+q[3]+' m'],['Lateral error',s.side.toFixed(1)+' / '+(level?1.4:2.86)+' m']].map(([a,b])=>'<div class=line>'+a+'<b>'+b+'</b></div>').join(''):''
let actions=[['Retry',start],['Replay',replay],['Menu',menu]]
if(!s.fail&&level<3)actions.unshift(['Next trial',()=>{level++;start()}])
panel(record?'New personal best':s.fail?'Flight report':q[0],s.fail?'Missed':s.score.toLocaleString()+' pts','<p>'+(s.fail||(level===3?'Final trial cleared. Replay your landing or chase a higher score.':'Clean landing. '+trials[level+1][0]+' is up next.'))+'</p>'+details,actions)}
function replay(){screen('replay');idx=0}
$('crawl').onclick=()=>{s.slowTouch=!s.slowTouch}
function hud(){
$('crawl').hidden=!free||s.phase>=2;$('crawl').classList.toggle('active',!!s.slowTouch)
document.querySelector('[data-key=Space]').classList.toggle('active',!!s.latched&&s.phase<2)

document.querySelector('[data-key=Space]').textContent=free&&s.phase<2?'Grip':'Burn'
let q=trials[level],air=s.phase===2,green=air&&s.lead<=(level?.108:.14),fire=s.burn>0,angle=Math.round((PI-s.pitch)*180/PI)
let cue=s.phase===0?(gas()?'Approach':'Hold W to launch'):s.phase===1?'Climbing':s.phase===3?(s.fail?'Missed':'Touchdown'):s.fuel<=0?'Fuel empty':fire?'Hold burn':green?'Burn now':level&&!s.lock?'Hold A to level':s.vy>0?'In flight':'Prepare to burn'
let hint=s.phase===0?['Keep centered　•　A / D steer','Steer right　•　Target +1.85 m','Steer right　•　Target +2.6 m','Steer left　•　Target −1.65 m'][level]+(level?'　/　'+s.z.toFixed(1)+' m':''):s.phase===1?(level?'At launch hold A':'Auto level enabled'):s.phase===3?'R　/　Retry':fire||green?'Hold SPACE through touchdown':level&&!s.lock?angle+'° to level　•　A / D':s.vy>0?'Wait for descent':'SPACE on green'
if(free&&s.phase===0){cue=down('Space')||s.latched?'Suction armed':'Free drive';hint=s.crawl?'Shift crawl　•　W / S move　•　E grip':'W / S drive　•　Shift crawl　•　E grip'}
if(s.phase===1){
if(free){
cue=s.grip?(s.hold?'Suction locked':s.pitch>=PI?'Inverted':'Suction on'):'Hold SPACE'
hint=s.grip?(s.latched?'E to release':'Release SPACE to drop')+'　•　W / S move　•　Drag to orbit':'Engage suction before vertical'
}else if(s.hold){cue='Suction locked';hint=gas()?'Release W to drop':'Releasing…'}
else if(s.grip){cue='Suction engaged';hint='Keep W down to hang at the lip'}
}
if(air&&!s.lock){cue=level&&!free?'Hold A to roll':'Rolling';hint=Math.round((PI-s.roll)*180/PI)+'° to level'}
if(free&&air&&s.lock&&!green&&!fire)hint='W / S thrust　•　A / D drift　•　SPACE on green'
if(free&&s.phase===1&&s.grip&&!s.hold){cue=abs(s.v)<.02?'Grip locked':s.crawl?'Crawl':s.pitch>=PI?'Inverted':'Suction on';hint=(s.latched?'E to disengage':'Release SPACE to disengage')+'　•　W / S move　•　Shift crawl'}
if(free&&s.phase===1&&!s.grip)hint='E or SPACE for grip　•　Shift crawl'
if(free&&s.phase===3){cue=s.fail||'Touchdown';hint='Free drive resumes　•　R to reset'}
if(matchMedia('(pointer:coarse)').matches){cue=cue.replace('Hold W','Hold drive').replace('Hold A','Hold ◀');hint=hint.replace('Shift crawl','Crawl').replace('W / S','Drive / brake').replace('Release W','Release drive').replace('W down','Drive down').replace('E or SPACE','Tap Grip').replace('E grip','Tap Grip').replace('E to release','Tap Grip to release').replace('E to disengage','Tap Grip to disengage').replace('SPACE','Burn').replace('A / D','◀ / ▶').replace('hold A','hold ◀')}$('prompt').textContent=cue;$('prompt').style.color=fire||green?'#56ffcf':'white';$('hint').textContent=hint
let f=clamp(s.fuel/q[5])*100;[Math.round((s.phase===2?Math.hypot(s.vx,s.vy):abs(s.v))*3.6),s.y.toFixed(1),max(0,-s.vy).toFixed(1),Math.round(f)].forEach((n,i)=>$('v'+i).textContent=n);$('fuel').style.width=f+'%'
$('flash').style.opacity=s.fail?exp(-s.after*4):0
}
$('prev').onclick=()=>{level=(level+3)%4;menu()};$('next').onclick=()=>{level=(level+1)%4;menu()}
$('guide').onclick=help;$('start').onclick=start;$('pause').onclick=pause;$('exit').onclick=result
$('sound').onclick=()=>{muted=!muted;$('wave').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q6 7 0 14');if(ctx)audio(null);if(!muted){audioStart();transient(131,66,.27,.09)}}
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
window.addEventListener('keydown',e=>{
let k=e.code;if(e.repeat){if(e.code==='Space')e.preventDefault();return}
if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault()
if(k==='Escape'||k==='KeyP'){if(mode==='run')pause();else if(mode==='paused')screen('run');else if(mode==='replay')result();else menu();return}
if(k==='KeyR'&&!['help','menu'].includes(mode)){start();return}
if(mode==='menu'&&k.startsWith('Arrow')){if(k==='ArrowLeft')$('prev').click();if(k==='ArrowRight')$('next').click()}
if(k==='Enter'&&document.activeElement.tagName!=='BUTTON'){if(mode==='menu'||mode==='help'||mode==='result')start();else if(mode==='paused')screen('run');else if(mode==='replay')result()}
if(mode==='run'){
if(free&&s.phase<2&&k==='KeyE')s.latched=!s.latched
if(free&&k==='Space')s.latched=false
keys[k]=true}})
window.addEventListener('keyup',e=>keys[e.code]=false)
window.addEventListener('blur',()=>{keys={};pause()})
for(let o of document.querySelectorAll('[data-key]')){o.onpointerdown=e=>{o.setPointerCapture(e.pointerId);if(free&&o.dataset.key==='Space'&&s.phase<2){s.latched=!s.latched;return}keys[o.dataset.key]=true};o.onlostpointercapture=o.onpointercancel=o.onpointerup=()=>keys[o.dataset.key]=false}
window.addEventListener('contextmenu',e=>e.preventDefault())
function frame(now){
let elapsed=min(.075,(now-last)/1000);last=now;time+=elapsed
if(mode==='menu'||mode==='help')hero(time)
if(mode==='run'){
let slow=s.phase===2&&s.lead<.36&&s.lead>-.08&&!s.burn&&!s.used
acc+=elapsed*(slow?.255:1)
while(acc>=dt&&mode==='run'){
let prev=s.phase;simulate();if(s.burn)s.used=true

if(!free&&s.phase===0&&!s.v&&history.length>120&&!history[history.length-120].v)history.splice(-120,100)
// Limit idle footage at the lip, but always keep the drop and landing.
if(!free&&(s.phase!==1||s.hold<2.2))history.push({...s})
acc-=dt}
if(mode==='run'){pose(s,false);hud();audio(s)}}
else if(mode==='replay'){
let f=history[Math.floor(idx)];if(!f)result();else{pose(f,true);audio(f);idx+=elapsed*(f.phase===2?.66:1.1)/dt}}
draw();requestAnimationFrame(frame)}
menu();requestAnimationFrame(frame)






