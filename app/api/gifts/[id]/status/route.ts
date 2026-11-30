import {getDb} from '@/db'; import {gifts} from '@/db/schema'; import {eq} from 'drizzle-orm'; import {digest} from '@/lib/gifts';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params; const auth=req.headers.get('authorization')?.replace(/^Bearer /,'')||'';
 if(!auth)return Response.json({error:'Owner key required'},{status:401});
 const [gift]=await getDb().select().from(gifts).where(eq(gifts.id,id)).limit(1);
 if(!gift||await digest(auth)!==gift.ownerTokenHash)return Response.json({error:'Not authorized'},{status:403});
 return Response.json({openedAt:gift.openedAt,reply:gift.reply,repliedAt:gift.repliedAt},{headers:{'Cache-Control':'no-store'}});
}
