import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET(_:Request, {params}:{params:Promise<{id:string}>}) {
  if (!await getCurrentUser()) return new Response(null,{status:401});
  const id=Number((await params).id);
  if (!Number.isInteger(id) || id<1 || id>2147483647) return new Response(null,{status:404});
  const photo=await prisma.corralEvidence.findUnique({where:{id},select:{jpeg:true}});
  if (!photo) return new Response(null,{status:404});
  return new Response(new Uint8Array(photo.jpeg),{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
