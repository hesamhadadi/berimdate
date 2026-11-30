import { z } from 'zod';
export const giftSchema = z.object({
 type: z.enum(['drive','paris','train','letters','bunny','kitty','proposal']),
 lang: z.enum(['en','fa']), to: z.string().trim().min(1).max(60), from: z.string().trim().min(1).max(60),
 fromCity:z.string().max(80), toCity:z.string().max(80),
 moments: z.array(z.object({title:z.string().trim().min(1).max(100),body:z.string().trim().min(1).max(2000)})).min(1).max(10),
 question:z.string().trim().min(1).max(200), theme:z.enum(['rose','midnight','sage']),
 song:z.string().max(1000).refine(s=>!s||/^https:\/\//.test(s),'Use an HTTPS link'),
 photo:z.string().max(600000).refine(s=>!s||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s),'Invalid photo'),
 skin:z.string().regex(/^#[0-9a-fA-F]{6}$/),hair:z.string().regex(/^#[0-9a-fA-F]{6}$/),
 openAt:z.number().int().min(0).max(4102444800000),
});
export type Gift = z.infer<typeof giftSchema>;
export const kinds = ['drive','paris','train','letters','bunny','kitty','proposal'] as const;
export type Kind = typeof kinds[number];
export async function digest(token:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)))).map(n=>n.toString(16).padStart(2,'0')).join('');}
export function token(){return crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');}
