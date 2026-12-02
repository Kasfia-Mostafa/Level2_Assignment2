import { pool, transaction } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { eventSchema } from '../../utils/validation.js';
import { z } from 'zod';
type User = {id:number;role:string};
export async function create(body:unknown,user:User) {
 if(user.role!=='organizer') throw new AppError(403,'Organizer access required');
 const d=eventSchema.parse(body);
 return (await pool.query('INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id) VALUES($1,$2,$3,$4,$5,$6,$6,$7,$8) RETURNING *',[d.title,d.description,d.category,d.date,d.location,d.total_seats,d.price,user.id])).rows[0];
}
export async function list(search:unknown) {
 const term=z.string().optional().parse(search);
 return (await pool.query('SELECT * FROM events WHERE ($1::text IS NULL OR title ILIKE $1 OR description ILIKE $1) ORDER BY created_at DESC,id DESC',[term===undefined?null:`%${term}%`])).rows;
}
export async function get(id:number) {
 const result=(await pool.query("SELECT e.*,json_build_object('id',u.id,'name',u.name,'email',u.email) AS organizer FROM events e JOIN users u ON u.id=e.organizer_id WHERE e.id=$1",[id])).rows[0];
 if(!result) throw new AppError(404,'Event not found'); return result;
}
export async function change(id:number,user:User,body:unknown,remove=false) {
 return transaction(async c=>{
 const event=(await c.query('SELECT * FROM events WHERE id=$1 FOR UPDATE',[id])).rows[0];
 if(!event) throw new AppError(404,'Event not found');
 if(user.role!=='organizer'||event.organizer_id!==user.id) throw new AppError(403,'Event belongs to another organizer');
 const sold=Number((await c.query("SELECT COALESCE(SUM(tickets_booked),0) AS sold FROM bookings WHERE event_id=$1 AND status='confirmed'",[id])).rows[0].sold);
 if(remove){if(sold>0) throw new AppError(400,'Event has confirmed bookings'); await c.query('DELETE FROM events WHERE id=$1',[id]);return null;}
 const d=eventSchema.partial().refine(v=>Object.keys(v).length>0,'At least one updatable field is required').parse(body);
 if(d.total_seats!==undefined && d.total_seats<sold) throw new AppError(400,'Total seats cannot be below tickets sold');
 const entries:ObjectEntries=Object.entries(d);
 if(d.total_seats!==undefined) entries.push(['available_seats',d.total_seats-sold]);
 const values:unknown[]=entries.map(([,v])=>v); values.push(id);
 return (await c.query(`UPDATE events SET ${entries.map(([k],i)=>`${k}=$${i+1}`).join(',')},updated_at=clock_timestamp() WHERE id=$${values.length} RETURNING *`,values)).rows[0];
 });
}
type ObjectEntries=[string,unknown][];
