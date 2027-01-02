import crypto from 'crypto';
import {promises as fs} from 'fs';
import path from 'path';
import {cookies} from 'next/headers';
import {dbQuery} from '@/lib/db';

/* Admin auth.
   Two ways to configure the single admin account:
   1. Env vars: ADMIN_EMAIL, ADMIN_PASSWORD_HASH
      (format scrypt:<saltHex>:<hashHex>), SESSION_SECRET.
   2. One-time setup page (/admin/setup?token=SETUP_TOKEN): the owner
      sets email + password in the browser; the scrypt hash and a
      server-generated session secret are saved to data/admin.json.
   Resolution: env vars win when set, otherwise the saved config is
   used. A password reset always writes a new saved hash (marked with
   passwordResetAt) which then wins, so "forgot password" also works
   for env-configured accounts. With neither configured, admin login
   fails closed — there is no default/demo login.
   TODO (DB step): move admin user + reset tokens to MySQL. */
export const COOKIE='tpc_admin';
const DATA=path.join(process.cwd(),'data');
const ADMIN_FILE=path.join(DATA,'admin.json');
const RESET_FILE=path.join(DATA,'reset.json');

const envEmail=()=>(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
const envHash=()=>process.env.ADMIN_PASSWORD_HASH||'';
const envSecret=()=>process.env.SESSION_SECRET||'';

export function hashPassword(pw){
  const salt=crypto.randomBytes(16).toString('hex');
  return `scrypt:${salt}:${crypto.scryptSync(String(pw),salt,64).toString('hex')}`;
}
export function verifyPassword(pw,stored){
  try{
    const [kind,salt,hash]=String(stored||'').split(':');
    if(kind!=='scrypt'||!salt||!hash) return false;
    const calc=crypto.scryptSync(String(pw),salt,64);
    return crypto.timingSafeEqual(calc,Buffer.from(hash,'hex'));
  }catch{return false;}
}
async function readJson(file,fallback){
  try{return JSON.parse(await fs.readFile(file,'utf8'));}catch{return fallback;}
}
/* Atomic write (tmp file + rename), owner-only permissions: admin.json
   holds the password hash and session secret. */
async function writeJson(file,data){
  await fs.mkdir(DATA,{recursive:true});
  const tmp=`${file}.tmp-${crypto.randomBytes(6).toString('hex')}`;
  await fs.writeFile(tmp,JSON.stringify(data,null,2),{mode:0o600});
  await fs.rename(tmp,file);
}
async function savedConfig(){
  try{
    const rows=await dbQuery('SELECT data FROM admin WHERE id=1');
    if(rows&&rows.length){
      const d=typeof rows[0].data==='string'?JSON.parse(rows[0].data):rows[0].data;
      if(d&&typeof d==='object'&&d.passwordHash)return d;
    }
  }catch(e){console.error('admin db read failed',e?.message);}
  const saved=await readJson(ADMIN_FILE,null);
  return (saved&&typeof saved==='object')?saved:null;
}
async function saveAdminConfig(record){
  const r=await dbQuery('INSERT INTO admin (id,data) VALUES (1,?) ON DUPLICATE KEY UPDATE data=VALUES(data)',[JSON.stringify(record)]);
  if(r===null)await writeJson(ADMIN_FILE,record);
}
async function saveResetRecord(rec){
  const r=await dbQuery("INSERT INTO settings (k,v) VALUES ('passwordReset',?) ON DUPLICATE KEY UPDATE v=VALUES(v)",[JSON.stringify(rec)]);
  if(r===null)await writeJson(RESET_FILE,rec);
}
async function readResetRecord(){
  try{
    const rows=await dbQuery("SELECT v FROM settings WHERE k='passwordReset'");
    if(rows&&rows.length)return typeof rows[0].v==='string'?JSON.parse(rows[0].v):rows[0].v;
  }catch{}
  return readJson(RESET_FILE,null);
}
/* Resolved admin config. `configured` means login can work at all. */
export async function adminConfig(){
  const saved=await savedConfig();
  const email=envEmail()||String(saved?.email||'').trim().toLowerCase();
  const passwordHash=(saved?.passwordResetAt&&saved?.passwordHash)
    ?saved.passwordHash:(envHash()||saved?.passwordHash||'');
  const sessionSecret=envSecret()||saved?.sessionSecret||'';
  return {email,passwordHash,sessionSecret,
    configured:!!(email&&passwordHash&&sessionSecret),
    hasSaved:!!saved?.passwordHash};
}
export async function currentHash(){
  return (await adminConfig()).passwordHash;
}
const DUMMY_HASH='scrypt:00000000000000000000000000000000:'+'00'.repeat(64);
export async function checkLogin(email,password){
  const cfg=await adminConfig();
  const emailOk=!!cfg.email&&String(email||'').trim().toLowerCase()===cfg.email;
  /* Always run scrypt (against a dummy hash when config/email is wrong)
     so response timing does not reveal which part failed. */
  const pwOk=verifyPassword(password,cfg.passwordHash||DUMMY_HASH);
  return cfg.configured&&emailOk&&pwOk;
}
function sign(payload,secret){
  const body=Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig=crypto.createHmac('sha256',secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}
export async function makeSession(){
  const cfg=await adminConfig();
  if(!cfg.sessionSecret) throw new Error('Admin session secret is not configured');
  return sign({email:cfg.email,exp:Date.now()+7*24*3600*1000},cfg.sessionSecret);
}
export async function verifySession(token){
  const cfg=await adminConfig();
  if(!cfg.sessionSecret||!cfg.email) return null;
  try{
    const [body,sig]=String(token||'').split('.');
    if(!body||!sig) return null;
    const expect=crypto.createHmac('sha256',cfg.sessionSecret).update(body).digest('base64url');
    const sigBuf=Buffer.from(sig),expBuf=Buffer.from(expect);
    if(sigBuf.length!==expBuf.length||!crypto.timingSafeEqual(sigBuf,expBuf)) return null;
    const payload=JSON.parse(Buffer.from(body,'base64url').toString());
    if(!payload.exp||payload.exp<Date.now()) return null;
    if(payload.email!==cfg.email) return null;
    return payload;
  }catch{return null;}
}
export async function getAdmin(){
  const jar=await cookies();
  return verifySession(jar.get(COOKIE)?.value);
}
export async function requireAdmin(){
  const admin=await getAdmin();
  if(!admin) throw Object.assign(new Error('Unauthorized'),{status:401});
  return admin;
}

/* --- One-time setup --- */
function setupTokenOk(token){
  const expected=process.env.SETUP_TOKEN||'';
  if(expected.length<32||!token) return false;
  const a=crypto.createHash('sha256').update(String(token)).digest();
  const b=crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a,b);
}
/* Public status for the setup page: booleans only, no secrets. */
export async function setupStatus(){
  const cfg=await adminConfig();
  const already=!!envHash()||cfg.hasSaved;
  return {configured:already,
    setupEnabled:!already&&(process.env.SETUP_TOKEN||'').length>=32};
}
/* Create the admin account exactly once. Returns {ok} or {ok:false,
   status,error}. The password is only ever handled as a scrypt hash;
   neither it nor the setup token is logged. */
export async function performSetup({email,password,token}){
  const cfg=await adminConfig();
  if(envHash()||cfg.hasSaved)
    return {ok:false,status:403,error:'Admin setup has already been completed.'};
  if(!setupTokenOk(token))
    return {ok:false,status:403,error:'This setup link is invalid or has expired.'};
  const cleanEmail=String(email||'').trim().toLowerCase();
  if(cleanEmail.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))
    return {ok:false,status:400,error:'Enter a valid email address.'};
  if(!password||String(password).length<12||String(password).length>256)
    return {ok:false,status:400,error:'Password must be at least 12 characters.'};
  const record={
    email:cleanEmail,
    passwordHash:hashPassword(password),
    sessionSecret:crypto.randomBytes(48).toString('base64url'),
    createdAt:new Date().toISOString(),
  };
  const existing=await savedConfig();
  if(existing?.passwordHash)
    return {ok:false,status:403,error:'Admin setup has already been completed.'};
  await saveAdminConfig(record);
  return {ok:true};
}

/* --- Forgot / reset password --- */
export async function createResetToken(email){
  const cfg=await adminConfig();
  if(!cfg.email||String(email||'').trim().toLowerCase()!==cfg.email) return null;
  const token=crypto.randomBytes(32).toString('hex');
  const tokenHash=crypto.createHash('sha256').update(token).digest('hex');
  await saveResetRecord({tokenHash,exp:Date.now()+60*60*1000}); // 1 hour
  return token;
}
export async function resetPassword(token,newPassword){
  const saved=await readResetRecord();
  if(!saved?.tokenHash||!saved.exp||saved.exp<Date.now()) return false;
  const tokenHash=crypto.createHash('sha256').update(String(token||'')).digest('hex');
  const a=Buffer.from(tokenHash),b=Buffer.from(String(saved.tokenHash));
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) return false;
  /* Preserve email/sessionSecret/createdAt from setup; the new hash is
     marked passwordResetAt so it wins over any env hash. */
  const cfg=await adminConfig();
  const prev=(await savedConfig())||{};
  await saveAdminConfig({
    ...prev,
    email:cfg.email,
    passwordHash:hashPassword(newPassword),
    ...(prev.sessionSecret?{}:{sessionSecret:crypto.randomBytes(48).toString('base64url')}),
    passwordResetAt:new Date().toISOString(),
  });
  await saveResetRecord({});
  return true;
}
