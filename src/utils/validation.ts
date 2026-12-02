import { z } from 'zod';
export const id = z.coerce.number().int().positive().max(2147483647);
export const eventSchema = z.object({title:z.string().trim().min(1),description:z.string().trim().min(1),category:z.string().trim().min(1),date:z.iso.datetime({offset:true}),location:z.string().trim().min(1),total_seats:z.number().int().positive().max(2147483647),price:z.number().nonnegative().max(9999999999.99).refine(n=>Math.abs(n*100-Math.round(n*100))<0.0001,'Use at most two decimal places')});
