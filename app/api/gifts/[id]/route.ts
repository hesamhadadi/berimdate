import {getDb} from '@/db'; import {gifts} from '@/db/schema'; import {eq} from 'drizzle-orm';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params; const [gift]=await getDb().select().from(gifts).where(eq(gifts.id,id)).limit(1);
 if(!gift)return Response.json({error:'Gift not found'},{status:404});
 if(gift.openAt>Date.now())return Response.json({locked:true,openAt:gift.openAt,to:JSON.parse(gift.data).to},{headers:{'Cache-Control':'no-store'}});
 if(!gift.openedAt)await getDb().update(gifts).set({openedAt:Date.now()}).where(eq(gifts.id,id));
 return Response.json({gift:JSON.parse(gift.data),replied:!!gift.reply},{headers:{'Cache-Control':'no-store'}});
}
