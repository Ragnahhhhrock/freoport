/* Painted markings on car parks, hardstand, wharves and narrow service lanes (every wider road has its lines from roadmarks.js), in model metres. Built by tools/markings/build-markings.py; do not edit by hand.
   The road and car park outlines they are fitted to are from OpenStreetMap (c) OpenStreetMap contributors, ODbL. Bays are laid out by rule, not traced.
   rows: [kind, x, y of a corner, heading, bays, side the open end is on (-1, 1, or 0 for both)]. lines: [colour, width, 0 solid / 1 broken / 2 holding line, points]. arrows: [x, y, heading]. pave: kerbs inside car parks that are paved over. */
const PAVEMARKS=(()=>{
  const KIND={car:[2.5,5.2,0],par:[6.2,2.3,0],truck:[4.6,15.2,.5],truckL:[4.6,15.2,-.5],slot:[2.9,12.5,0],cargo:[10,8,0],store:[2.7,5.2,0],lane:[3,5.2,0],yard:[2.5,5.2,0]}; // width of a bay, depth, slant
  const rows=__ROWS__,
    lines=__LINES__,
    arrows=__ARROWS__,
    pave=__PAVE__;
  /* every stripe as [x0, y0, x1, y1, width, colour], solid or already cut into dashes */
  function stripes(){const o=[],bar=(a,b,w,c)=>o.push([a[0],a[1],b[0],b[1],w,c]);
    for(const[k,x,y,a,n,side]of rows){const[p,D,s]=KIND[k],c=Math.cos(a),q=Math.sin(a),P=(u,v)=>[x+(u+s*v)*c-v*q,y+(u+s*v)*q+v*c],w=k==='slot'||k==='store'||k==='car'||k==='yard'||k==='par'||k==='lane'?.1:.15,col=k==='cargo'?'y':'w';
      for(let i=0;i<=n;i++)bar(P(i*p,0),P(i*p,D),w,col);
      if(k==='slot'||k==='cargo'){bar(P(0,0),P(n*p,0),w,col);bar(P(0,D),P(n*p,D),w,col);}
      else if(side&&k!=='par'){const v=side<0?D:0;bar(P(0,v),P(n*p,v),w,col);}
      else if(k==='par')for(let i=0;i<=n;i++)for(const v of[0,D])bar(P(Math.max(0,i*p-.6),v),P(Math.min(n*p,i*p+.6),v),w,col);}
    for(const[c,w,d,f]of lines){if(!d){for(let i=0;i+3<f.length;i+=2)bar([f[i],f[i+1]],[f[i+2],f[i+3]],w,c);continue;}
      const on=d===1?3:.6,gap=d===1?6:.6;let t=0;for(let i=0;i+3<f.length;i+=2){const dx=f[i+2]-f[i],dy=f[i+3]-f[i+1],L=Math.hypot(dx,dy);if(L<.01)continue;for(let s=-(t%(on+gap));s<L;s+=on+gap){const u=Math.max(0,s)/L,v=Math.min(L,s+on)/L;if(v>u)bar([f[i]+dx*u,f[i+1]+dy*u],[f[i]+dx*v,f[i+1]+dy*v],w,c);}t+=L;}}
    for(const[x,y,a]of arrows){const c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[x+u*c-v*s,y+u*s+v*c];bar(P(-1.6,0),P(1,0),.16,'w');for(const e of[-1,1])bar(P(1.6,0),P(.6,e*.5),.2,'w');}
    return o;}
  /* the middle of every car bay in the car parks: x, y, heading */
  function bays(){const o=[];for(const[k,x,y,a,n]of rows){if(k!=='car'&&k!=='par')continue;const[p,D]=KIND[k],c=Math.cos(a),s=Math.sin(a);for(let i=0;i<n;i++){const u=(i+.5)*p,v=D/2;o.push([x+u*c-v*s,y+u*s+v*c,k==='car'?a+Math.PI/2:a]);}}return o;}
  return{KIND,rows,lines,arrows,pave,stripes,bays};
})();
