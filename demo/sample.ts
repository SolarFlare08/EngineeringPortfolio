import * as T from 'three'
export function sample(){
 const group=new T.Group()
 const steel=new T.MeshStandardMaterial({color:0xbac2cc,metalness:1,roughness:.27})
 const black=new T.MeshStandardMaterial({color:0x252a34,metalness:.75,roughness:.32})
 const blue=new T.MeshStandardMaterial({color:0x1561ec,metalness:.35,roughness:.29})
 function add(g,m,x=0,y=0,z=0){
 const obj=new T.Mesh(g,m);obj.position.set(x,y,z);group.add(obj);return obj}
 function ring(x,w,r,h,m=steel,b=.025){
 const profile=[[h,b],[h+b,0],[r-b,0],[r,b],[r,w-b],[r-b,w],[h+b,w],[h,w-b],[h,b]]
 add(new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u,v)),128),m,x).rotation.z=-Math.PI/2}
 ring(-3.5,7,.59,.28,steel,.055)
 ring(-2.12,3.9,.78,.57)
 ring(-1.95,.53,1.98,.76,steel,.065)
 ring(-1.46,.25,1.14,.75)
 ring(-1.22,.12,1,.76,black)
 for(let i=0;i<8;i++){
 const a=i*Math.PI/4,y=1.55*Math.sin(a),z=1.55*Math.cos(a)
 add(new T.CylinderGeometry(.246,.246,.075,48),black,-1.391,y,z).rotation.z=Math.PI/2
 add(new T.CylinderGeometry(.215,.215,.185,6),steel,-1.27,y,z).rotation.z=Math.PI/2
 add(new T.CylinderGeometry(.107,.107,.01,6),black,-1.175,y,z).rotation.z=Math.PI/2
 }
 ring(-.62,1.04,1.59,1.32,steel,.05)
 ring(-.62,1.04,1.04,.77)
 ring(-.58,.96,1.34,1.02,black)
 ring(.374,.047,1.32,1.055,blue,.009)
 ring(.41,.02,1.24,1.21,blue,.005)
 ring(.7,.61,1.03,.77,black,.05)
 ring(.79,.43,1.04,.99,blue)
 ring(1.32,.18,.9,.76)
 for(let i=0;i<5;i++)ring(3+i*.075,.039,.594,.56,black,.006)
 return group
}

