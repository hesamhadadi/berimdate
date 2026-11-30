import {getDb} from '@/db'; import {gifts} from '@/db/schema'; import {eq,and,isNull} from 'drizzle-orm';
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){
 if(req.headers.get('origin') && req.headers.get('origin')!==new URL(req.url).origin)return Response.json({error:'Invalid origin'},{status:403});
 const {id}=await params;
 const [gift]=await getDb().select().from(gifts).where(eq(gifts.id,id)).limit(1);
 if(!gift||gift.openAt>Date.now())return Response.json({error:'Gift unavailable'},{status:404});
 let body;try{const raw=await req.text();if(raw.length>2400)throw Error();body=JSON.parse(raw);}catch{return Response.json({error:'Invalid reply'},{status:400});}
 if(typeof body.reply!=='string'||!body.reply.trim()||body.reply.length>2000)return Response.json({error:'Please write a reply (up to 2000 characters)'},{status:400});
 const result=await getDb().update(gifts).set({reply:body.reply.trim(),repliedAt:Date.now()}).where(and(eq(gifts.id,id),isNull(gifts.reply))).returning({id:gifts.id});
 if(!result.length)return Response.json({error:'Your reply has already been saved'},{status:409});
 return Response.json({ok:true});
}
