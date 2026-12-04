const fs=require('fs');const REPO=require('path').resolve(__dirname,'../..');
let src=fs.readFileSync(REPO+'/geo.js','utf8');
const key='"bld":[';const s=src.indexOf(key);if(s<0)throw 'no bld';
let i=s+key.length-1,depth=0,inStr=false;
for(;i<src.length;i++){const ch=src[i];if(inStr){if(ch==='\\')i++;else if(ch==='"')inStr=false;continue;}if(ch==='"')inStr=true;else if(ch==='[')depth++;else if(ch===']'){depth--;if(depth===0)break;}}
const nb=JSON.parse(fs.readFileSync('bld-new.json','utf8'));
const txt='"bld":'+JSON.stringify(nb);
src=src.slice(0,s)+txt+src.slice(i+1);
src=src.replace('Roads are clipped so none run through building footprints.','Roads are clipped so none run through building footprints, and building footprints are clipped so none overlap a road, rail line, water or open sea.');
fs.writeFileSync(REPO+'/geo.js',src);
const G=new Function(src+';return GEO;')();console.log('bld',G.bld.length);
