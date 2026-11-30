import { getDb } from '@/db';
import { gifts } from '@/db/schema';
import { giftSchema, digest, token } from '@/lib/gifts';
export async function POST(req:Request){
 if(req.headers.get('origin') && req.headers.get('origin')!==new URL(req.url).origin)return Response.json({error:'Invalid origin'},{status:403});
 if(Number(req.headers.get('content-length'))>650000)return Response.json({error:'Gift is too large'},{status:413});
 try{
 const text=await req.text(); if(text.length>650000)return Response.json({error:'Gift is too large'},{status:413});
 const parsed=giftSchema.safeParse(JSON.parse(text)); if(!parsed.success)return Response.json({error:'Please complete all fields and use a smaller photo.'},{status:400});
 const id=token().slice(0,32), ownerToken=token();
 await getDb().insert(gifts).values({id,ownerTokenHash:await digest(ownerToken),data:JSON.stringify(parsed.data),createdAt:Date.now(),openAt:parsed.data.openAt});
 return Response.json({id,ownerToken},{status:201,headers:{'Cache-Control':'no-store'}});
 }catch(e){console.error('Gift creation failed',e instanceof Error?e.message:'Unknown error');return Response.json({error:'Could not save your gift. Please try again.'},{status:500});}
}
