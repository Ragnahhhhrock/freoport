/* Keeps the 3D port small enough for phones, which close a page that uses too much memory.
   - textures(): a picture drawn on a canvas is held twice, on the canvas and on the graphics chip. Once it is on the chip the canvas is emptied.
   - pack(): surface directions and colours are stored in a third to two thirds of the space, before anything reaches the graphics chip.
   - release(): the page's own copy of a shape goes once the chip has it. Only for things that never change shape. `keep` leaves them, for the tools that measure the model.
   With those copies gone the port cannot be redrawn if the browser takes the graphics chip away, so the page loads again when it is given back. */
export function makeSlim({THREE,K,R,keep}){
  const DROP=()=>new Float32Array(0),done=new Set(),geos=new Set();let packed=0;
  function textures(){for(const t of K.drawn.splice(0)){R.initTexture(t);const c=t.image;c.width=c.height=0;}}
  const each=(scene,skip,fn)=>{const no=new Set();for(const o of skip)o.traverse(m=>m.geometry&&no.add(m.geometry));const seen=new Set();scene.traverse(o=>{const g=o.geometry;if(!o.isMesh||!g||no.has(g)||seen.has(g))return;seen.add(g);fn(g);});};
  const still=a=>a&&a.isBufferAttribute&&!a.isInstancedBufferAttribute&&a.usage===THREE.StaticDrawUsage&&a.array instanceof Float32Array;
  function pack(scene,skip){const got=new Map();
    each(scene,skip,g=>{if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingSphere)g.computeBoundingSphere();geos.add(g);
      for(const[k,T,max]of[['normal',Int8Array,127],['color',Uint16Array,65535]]){const a=g.attributes[k];if(!still(a)||a.itemSize!==3)continue;let b=got.get(a);
        if(b===undefined){const s=a.array,q=new T(a.count*4);b=null;let ok=true;for(let i=0,j=0;i<s.length;i+=3,j+=4)for(let c=0;c<3;c++){const v=s[i+c];if(!(v<=1.001&&v>=(k==='color'?0:-1.001))){ok=false;i=s.length;break;}q[j+c]=Math.round(Math.max(-1,Math.min(1,v))*max);}
          if(ok){b=new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(q,4),3,0,true);packed+=s.byteLength-q.byteLength;}got.set(a,b);}
        if(b)g.setAttribute(k,b);}});}
  // `up` marks what the graphics chip already has; the rest goes the moment it gets there
  const mark=b=>{if(b&&!done.has(b)){done.add(b);b.onUpload(function(){this.up=true;if(this.go)this.array=DROP();});}},drop=b=>{if(!b)return;b.go=true;if(b.up)b.array=DROP();};
  const parts=g=>[g.index,...['position','normal','color','uv'].map(k=>g.attributes[k])].map(a=>a&&(a.isInterleavedBufferAttribute?a.data:a)).filter(b=>b&&!b.isInstancedBufferAttribute&&b.usage===THREE.StaticDrawUsage);
  function ready(){if(!keep)for(const g of geos)parts(g).forEach(mark);}
  function release(){if(!keep)for(const g of geos)parts(g).forEach(drop);geos.clear();}
  R.domElement.addEventListener('webglcontextrestored',()=>location.reload());
  return{textures,pack,ready,release,get packed(){return packed;}};
}
