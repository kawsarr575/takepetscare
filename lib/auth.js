import crypto from 'crypto';
import {promises as fs} from 'fs';
import path from 'path';
import {cookies} from 'next/headers';

/* Admin auth (demo).
   Env: ADMIN_EMAIL, ADMIN_PASSWORD_HASH (format scrypt:<saltHex>:<hashHex>),
        SESSION_SECRET (long random string, REQUIRED in production).
   Demo default (local only): admin@takepetscare.com / admin123
   TODO (DB step): move admin user + reset tokens to MySQL. */
export const ADMIN_EMAIL=(process.env.ADMIN_EMAIL||'admin@takepetscare.com').toLowerCase();
const DEMO_HASH='scrypt:2f02e8d4606259893bcd1b02e0fb1d73:3f3b31a5fb95339a6d040f048fb359be4cea92f011fa0ad698a167d69150e421f8f4d89b62f289fa3cb5c80fd4f709c030edfb53a4911f3a88cc7fb0c83daf6f';
const SECRET=process.env.SESSION_SECRET||'dev-only-secret-change-me';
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
/* Current password hash: reset-saved hash wins, then env, then demo. */
export async function currentHash(){
  const saved=await readJson(ADMIN_FILE,null);
  return saved?.passwordHash||process.env.ADMIN_PASSWORD_HASH||DEMO_HASH;
}
export async function checkLogin(email,password){
  if(String(email||'').trim().toLowerCase()!==ADMIN_EMAIL) return false;
  return verifyPassword(password,await currentHash());
}
function sign(payload){
  const body=Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig=crypto.createHmac('sha256',SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}
export function makeSession(){
  return sign({email:ADMIN_EMAIL,exp:Date.now()+7*24*3600*1000});
}
export function verifySession(token){
  try{
    const [body,sig]=String(token||'').split('.');
    if(!body||!sig) return null;
    const expect=crypto.createHmac('sha256',SECRET).update(body).digest('base64url');
    if(!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(expect))) return null;
    const payload=JSON.parse(Buffer.from(body,'base64url').toString());
    if(!payload.exp||payload.exp<Date.now()) return null;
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
  if(String(email||'').trim().toLowerCase()!==ADMIN_EMAIL) return null;
  const token=crypto.randomBytes(32).toString('hex');
  const tokenHash=crypto.createHash('sha256').update(token).digest('hex');
  await writeJson(RESET_FILE,{tokenHash,exp:Date.now()+60*60*1000}); // 1 hour
  return token;
}
export async function resetPassword(token,newPassword){
  const saved=await readJson(RESET_FILE,null);
  if(!saved?.tokenHash||!saved.exp||saved.exp<Date.now()) return false;
  const tokenHash=crypto.createHash('sha256').update(String(token||'')).digest('hex');
  if(!crypto.timingSafeEqual(Buffer.from(tokenHash),Buffer.from(saved.tokenHash))) return false;
  await writeJson(ADMIN_FILE,{email:ADMIN_EMAIL,passwordHash:hashPassword(newPassword),updatedAt:new Date().toISOString()});
  await writeJson(RESET_FILE,{});
  return true;
}
