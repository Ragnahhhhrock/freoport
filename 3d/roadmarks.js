/* Paints the lane markings worked out in /roadmarks.js: flat white lines, one mesh on the ground (laid over the hills with everything else) and one on the bridge decks, which are already at their true height. */
export function makeRoadMarksMesh({THREE,K,GY,scene}){
  const W=.075; // half the width of a line, metres
  const build=(L,fixed)=>{const pos=[],idx=[];for(const l of L){const b=pos.length/3;l.forEach((p,i)=>{const a=l[Math.max(0,i-1)],c=l[Math.min(l.length-1,i+1)],d=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/d*W,ny=(c[0]-a[0])/d*W,y=fixed?GY+p[2]-.035:GY+.236;pos.push(p[0]+nx,y,p[1]+ny,p[0]-nx,y,p[1]-ny);if(i){const q=b+i*2;idx.push(q-2,q,q-1,q-1,q,q+1);}});}
    if(!idx.length)return;const g=new THREE.BufferGeometry(),n=new Float32Array(pos.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setIndex(idx);
    const m=new THREE.Mesh(g,K.portLit(K.M('#e9e9e2',{roughness:.7,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36})));m.receiveShadow=true;m.renderOrder=9;m.userData.fixed=fixed;m.name='roadmarks'+(fixed?'-deck':'');scene.add(m);};
  const all=[...MARKS.solid,...MARKS.broken];build(all.filter(l=>l[0].length<3),false);build(all.filter(l=>l[0].length>2),true);
}
