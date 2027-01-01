/* Gathers the files of hunt.freoport.com into site/, run by wrangler before every deploy (wrangler.toml). Only what the game needs is copied: no blog, map or tools. */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..'),out=path.join(__dirname,'site');
for(const f of fs.existsSync(out)?fs.readdirSync(out):[])if(f!=='.gitkeep')fs.rmSync(path.join(out,f),{recursive:true});
const put=(a,b)=>{const to=path.join(out,b);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(a,to);};
for(const d of['','3d','3d/data','3d/vendor','audio'])for(const f of fs.readdirSync(path.join(root,d)))if(/\.(js|json|bin|css|mp3)$/.test(f))put(path.join(root,d,f),path.join(d,f));
for(const f of fs.readdirSync(path.join(__dirname,'static')))put(path.join(__dirname,'static',f),f);
for(const f of['how-to-play.mp4','how-to-play.jpg'])put(path.join(root,'blog/img/freo-hunt',f),f);
put(path.join(__dirname,'home.html'),'index.html');
console.log('site/ ready');
