import { z } from 'zod';
import { pool, transaction } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
export async function create(body:unknown,userId:number) {
 const d=z.object({event_id:z.number().int().positive().max(2147483647),tickets_booked:z.number().int().positive().max(2147483647)}).parse(body);
 return transaction(async c=>{
 const e=(await c.query('SELECT * FROM events WHERE id=$1 FOR UPDATE',[d.event_id])).rows[0];
 if(!e) throw new AppError(404,'Event not found');
 if(e.organizer_id===userId) throw new AppError(403,'Organizers cannot book their own events');
 if(new Date(e.date).getTime()<=Date.now()) throw new AppError(400,'Event has already started');
 if(e.available_seats<d.tickets_booked) throw new AppError(400,'Insufficient available seats for this event');
 await c.query('UPDATE events SET available_seats=available_seats-$1,updated_at=clock_timestamp() WHERE id=$2',[d.tickets_booked,e.id]);
 return (await c.query('INSERT INTO bookings(event_id,attendee_id,tickets_booked,total_price) VALUES($1,$2,$3,$3::integer*$4::numeric) RETURNING *',[e.id,userId,d.tickets_booked,e.price])).rows[0];
 });
}
export async function list(userId:number) {
 return (await pool.query("SELECT b.id,json_build_object('id',e.id,'title',e.title,'date',e.date,'location',e.location) AS event,b.tickets_booked,b.total_price,b.status,b.created_at FROM bookings b JOIN events e ON b.event_id=e.id WHERE b.attendee_id=$1 ORDER BY b.created_at DESC,b.id DESC",[userId])).rows;
}
export async function cancel(id:number,userId:number) {
 return transaction(async c=>{
 const initial=(await c.query('SELECT * FROM bookings WHERE id=$1',[id])).rows[0];
 if(!initial) throw new AppError(404,'Booking not found');
 if(initial.attendee_id!==userId) throw new AppError(403,'Booking belongs to another user');
 const e=(await c.query('SELECT * FROM events WHERE id=$1 FOR UPDATE',[initial.event_id])).rows[0];
 const b=(await c.query('SELECT * FROM bookings WHERE id=$1 FOR UPDATE',[id])).rows[0];
 if(!b) throw new AppError(404,'Booking not found');
 if(b.status==='cancelled') throw new AppError(409,'Booking already cancelled');
 if(new Date(e.date).getTime()<=Date.now()) throw new AppError(400,'Event has already started');
 await c.query('UPDATE events SET available_seats=available_seats+$1,updated_at=clock_timestamp() WHERE id=$2',[b.tickets_booked,e.id]);
 return (await c.query("UPDATE bookings SET status='cancelled',updated_at=clock_timestamp() WHERE id=$1 RETURNING *",[id])).rows[0];
 });
}

