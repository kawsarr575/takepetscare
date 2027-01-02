/* MySQL pool (cPanel). Credentials come only from server .env
   (DB_HOST/DB_NAME/DB_USER/DB_PASSWORD) — never committed.
   Returns null when env is missing (local build) so callers fall
   back to the JSON seed files. */
let pool=null,tried=false;
export async function getDb(){
  if(pool)return pool;
  if(tried)return null;
  tried=true;
  const {DB_HOST,DB_NAME,DB_USER,DB_PASSWORD}=process.env;
  if(!DB_HOST||!DB_NAME||!DB_USER||!DB_PASSWORD)return null;
  try{
    const mysql=(await import('mysql2/promise')).default;
    pool=mysql.createPool({host:DB_HOST,port:Number(process.env.DB_PORT)||3306,database:DB_NAME,user:DB_USER,
      password:DB_PASSWORD,waitForConnections:true,connectionLimit:5,
      connectTimeout:5000});
    return pool;
  }catch(e){console.error('db pool failed',e?.message);return null;}
}
export async function dbQuery(sql,params=[]){
  const db=await getDb();
  if(!db)return null;
  const [rows]=await db.query(sql,params);
  return rows;
}
