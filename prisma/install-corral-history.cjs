// Migración aditiva: exclusivamente producción de Nueva Joya. Sin datos de prueba.
const {PrismaClient}=require('@prisma/client');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
async function install(db){
  await db.$transaction(async tx=>{
    const [target]=await tx.$queryRaw`SELECT EXISTS (SELECT 1 FROM corrals WHERE ranch='Nueva Joya') AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname='luis_agent') AS ok`;
    if(!target.ok) throw Error('No se reconoció la base de Nueva Joya');
    const sql=readFileSync(join(__dirname,'neon-corral-evaluations.sql'),'utf8');
    for (const cmd of sql.split(';').map(s=>s.trim())) {
      if (cmd && cmd!=='BEGIN' && cmd!=='COMMIT') await tx.$executeRawUnsafe(cmd);
    }
    await tx.corralEvaluation.count();
    await tx.corralEvidence.count();
  },{timeout:30000});
}
module.exports=install;
if(require.main===module && process.env.VERCEL_ENV==='production') {
  const url=new URL(process.env.DATABASE_URL);
  if(/^ep-spring-brook-aqtuah6d(-pooler)?\..*\.neon\.tech$/.test(url.hostname) && url.pathname==='/neondb') {
    const db=new PrismaClient();
    install(db).catch(e=>{console.error('Migración de corrales falló',e.code);process.exitCode=1}).finally(()=>db.$disconnect());
  }
}
