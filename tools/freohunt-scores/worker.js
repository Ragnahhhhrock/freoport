/* hunt.freoport.com: serves the game's files and its high scores, kept in the D1 database freohunt-scores.
   GET  /api/scores              the top ten
   POST /api/start               a token for one game, taken as the game begins
   POST /api/scores              {token, name, score, found}: checks the token, the time taken and the arithmetic, then saves the score
   The game runs in the visitor's browser, so a determined cheat could still send a made-up score: these checks stop the easy ways. To remove one, delete its row from the scores table in Cloudflare.
   No address is kept with a score. Sessions hold a scrambled address for a day, to limit how often one visitor can post. */
const SITES=['https://hunt.freoport.com','https://freoport.com','https://www.freoport.com'],TOP=10,FINDS=5,QUICKEST=4; // seconds: nobody can finish a find, camera flights included, faster than this
const RUDE=/(fuck|shit|cunt|nigg|fagg|rape|nazi|hitler|wank|bitch|slut|whore|penis|vagina)/i;
const HOUR=36e5,DAY=864e5;
let ready=null;
const setup=db=>ready||(ready=db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS scores (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, score INTEGER NOT NULL, found INTEGER NOT NULL, created INTEGER NOT NULL)'),
  db.prepare('CREATE INDEX IF NOT EXISTS idx_scores ON scores(score DESC, created ASC)'),
  db.prepare('CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, started INTEGER NOT NULL, who TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0)'),
  db.prepare('CREATE INDEX IF NOT EXISTS idx_sessions ON sessions(who, started)'),
  db.prepare('CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)'),
  db.prepare("INSERT OR IGNORE INTO settings (k, v) VALUES ('salt', ?)").bind(crypto.randomUUID()+crypto.randomUUID())]).catch(e=>{ready=null;throw e;}));
async function visitor(req,db){const salt=(await db.prepare("SELECT v FROM settings WHERE k = 'salt'").first()).v,h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+(req.headers.get('cf-connecting-ip')||'unknown')));return[...new Uint8Array(h)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');}
function tidy(name){if(typeof name!=='string')return null;const n=name.normalize('NFKC').replace(/[^\p{L}\p{N} _.'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,12).trim();return!n||RUDE.test(n.replace(/[ _.'-]/g,''))?null:n;}
const top=async db=>(await db.prepare('SELECT id, name, score, found FROM scores ORDER BY score DESC, created ASC LIMIT ?').bind(TOP).all()).results;

export default{async fetch(req,env){
  const url=new URL(req.url),from=req.headers.get('origin'),ours=!!from&&(SITES.includes(from)||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from));
  const cors=ours?{'access-control-allow-origin':from,'vary':'origin','access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'content-type','access-control-max-age':'86400'}:{};
  const say=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff',...cors}});
  if(!url.pathname.startsWith('/api/')&&env.ASSETS)return env.ASSETS.fetch(req); // the site itself: site/, gathered by assemble.js
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(url.pathname!=='/api/scores'&&url.pathname!=='/api/start')return say({error:'Not found'},404);
  const db=env.DB,now=Date.now();
  try{await setup(db);
    if(req.method==='GET'&&url.pathname==='/api/scores')return say({scores:(await top(db)).map(({id,...s})=>s)});
    if(req.method!=='POST')return say({error:'Method not allowed'},405);
    if(!ours)return say({error:'Forbidden'},403);
    const who=await visitor(req,db);
    if(url.pathname==='/api/start'){
      if((await db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE who = ? AND started > ?').bind(who,now-HOUR).first()).n>=120)return say({error:'Too many games. Try again later.'},429);
      const token=crypto.randomUUID();await db.batch([db.prepare('INSERT INTO sessions (id, started, who) VALUES (?, ?, ?)').bind(token,now,who),db.prepare('DELETE FROM sessions WHERE started < ?').bind(now-DAY)]);return say({token});}
    let b=null;try{const t=await req.text();if(t.length<1000)b=JSON.parse(t);}catch(e){}
    if(!b||typeof b!=='object'||typeof b.token!=='string')return say({error:'Bad request'},400);
    const{score,found}=b,name=tidy(b.name);
    if(!Number.isInteger(found)||found<1||found>FINDS||!Number.isInteger(score)||score<found*100||score>found*200)return say({error:'Bad request'},400);
    if(!name)return say({error:'Please try a different name.'},400);
    if((await db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE who = ? AND started > ? AND used = 1').bind(who,now-HOUR).first()).n>=30)return say({error:'Too many scores. Try again later.'},429);
    const s=await db.prepare('SELECT started, used FROM sessions WHERE id = ?').bind(b.token).first();
    if(!s||s.used)return say({error:'This score has already been saved, or the game has expired.'},409);
    if(now-s.started<FINDS*QUICKEST*1000*(found/FINDS))return say({error:'Score not accepted.'},422);
    if(!(await db.prepare('UPDATE sessions SET used = 1 WHERE id = ? AND used = 0').bind(b.token).run()).meta.changes)return say({error:'This score has already been saved.'},409);
    const id=(await db.prepare('INSERT INTO scores (name, score, found, created) VALUES (?, ?, ?, ?)').bind(name,score,found,now).run()).meta.last_row_id;
    const rank=(await db.prepare('SELECT COUNT(*) AS n FROM scores WHERE score >= ? AND id <> ?').bind(score,id).first()).n+1;
    return say({ok:true,name,rank,scores:(await top(db)).map(({id:i,...r})=>i===id?{...r,you:true}:r)});
  }catch(e){return say({error:'High scores are unavailable just now.'},503);}
}};
