import crypto from 'crypto';
import {promises as fs} from 'fs';
import path from 'path';
import {cookies} from 'next/headers';

/* Admin auth.
   Env: ADMIN_EMAIL, ADMIN_PASSWORD_HASH (format scrypt:<saltHex>:<hashHex>),
        SESSION_SECRET (long random string, REQUIRED in production).
   TODO (DB step): move admin user + reset tokens to MySQL. */
export const ADMIN_EMAIL=(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
const SECRET=process.env.SESSION_SECRET||'';
export const COOKIE='tpc_admin';
const DATA=path.join(process.cwd(),'data');
const ADMIN_FILE=path.join(DATA,'admin.json');
const RESET_FILE=path.join(DATA,'reset.json');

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
async function writeJson(file,data){
  await fs.mkdir(DATA,{recursive:true});
  await fs.writeFile(file,JSON.stringify(data,null,2));
}
/* Current password hash: reset-saved hash wins, then env. No fallback. */
export async function currentHash(){
  const saved=await readJson(ADMIN_FILE,null);
  return saved?.passwordHash||process.env.ADMIN_PASSWORD_HASH||'';
}
export async function checkLogin(email,password){
  const hash=await currentHash();
  const emailOk=!!ADMIN_EMAIL&&String(email||'').trim().toLowerCase()===ADMIN_EMAIL;
  /* Always run scrypt (against a dummy hash when config/email is wrong)
     so response timing does not reveal which part failed. */
  const pwOk=verifyPassword(password,hash||DUMMY_HASH);
  return !!SECRET&&emailOk&&!!hash&&pwOk;
}
const DUMMY_HASH='scrypt:00000000000000000000000000000000:'+'00'.repeat(64);
function sign(payload){
  if(!SECRET) throw new Error('SESSION_SECRET is not configured');
  const body=Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig=crypto.createHmac('sha256',SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}
export function makeSession(){
  return sign({email:ADMIN_EMAIL,exp:Date.now()+7*24*3600*1000});
}
export function verifySession(token){
  if(!SECRET) return null;
  try{
    const [body,sig]=String(token||'').split('.');
    if(!body||!sig) return null;
    const expect=crypto.createHmac('sha256',SECRET).update(body).digest('base64url');
    const sigBuf=Buffer.from(sig),expBuf=Buffer.from(expect);
    if(sigBuf.length!==expBuf.length||!crypto.timingSafeEqual(sigBuf,expBuf)) return null;
    const payload=JSON.parse(Buffer.from(body,'base64url').toString());
    if(!payload.exp||payload.exp<Date.now()) return null;
    if(!ADMIN_EMAIL||payload.email!==ADMIN_EMAIL) return null;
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
/* --- Forgot / reset password --- */
export async function createResetToken(email){
  if(!ADMIN_EMAIL||String(email||'').trim().toLowerCase()!==ADMIN_EMAIL) return null;
  const token=crypto.randomBytes(32).toString('hex');
  const tokenHash=crypto.createHash('sha256').update(token).digest('hex');
  await writeJson(RESET_FILE,{tokenHash,exp:Date.now()+60*60*1000}); // 1 hour
  return token;
}
export async function resetPassword(token,newPassword){
  const saved=await readJson(RESET_FILE,null);
  if(!saved?.tokenHash||!saved.exp||saved.exp<Date.now()) return false;
  const tokenHash=crypto.createHash('sha256').update(String(token||'')).digest('hex');
  const a=Buffer.from(tokenHash),b=Buffer.from(String(saved.tokenHash));
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) return false;
  await writeJson(ADMIN_FILE,{email:ADMIN_EMAIL,passwordHash:hashPassword(newPassword),updatedAt:new Date().toISOString()});
  await writeJson(RESET_FILE,{});
  return true;
}
