import 'dotenv/config';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
const require=createRequire(import.meta.url);
const {app}=require('../dist/app.js');
const {pool}=require('../dist/config/db.js');
const users=[];
const server=app.listen(0);
await new Promise(r=>server.once('listening',r));
const base=`http://127.0.0.1:${server.address().port}/api/v1`;
let checks=0;
async function call(method,path,body,token,status=200){
 const res=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
 const json=await res.json(); assert.equal(res.status,status,`${method} ${path}: ${JSON.stringify(json)}`); checks++;return json.data;
}
try {
 const suffix=randomUUID();
 async function account(role){
 const body={name:'Integration test',email:`${role}-${suffix}@example.com`,password:'Test-only-password-123',role};
 const user=await call('POST','/auth/signup',body,undefined,201);users.push(user.id);assert.equal(user.password,undefined);
 await call('POST','/auth/signup',body,undefined,409);
 return (await call('POST','/auth/login',body)).token;
 }
 const owner=await account('organizer');const attendee=await account('attendee');
 const event=await call('POST','/events',{title:`Test ${suffix}`,description:'Integration fixture',category:'tech',date:new Date(Date.now()+86400000).toISOString(),location:'Test venue',total_seats:3,price:12.25},`Bearer ${owner}`,201);
 const id=event.id;assert.equal(event.price,'12.25');
 await call('POST','/bookings',{event_id:id,tickets_booked:1},owner,403);
 await call('PATCH',`/events/${id}`,{title:'Forbidden'},attendee,403);
 assert.equal((await call('GET',`/events/${id}`)).organizer.id,users[0]);
 assert.ok((await call('GET',`/events?search=${suffix}`)).some(e=>e.id===id));
 const results=await Promise.all([1,2].map(()=>fetch(base+'/bookings',{method:'POST',headers:{'Content-Type':'application/json',Authorization:attendee},body:JSON.stringify({event_id:id,tickets_booked:2})})));
 assert.deepEqual(results.map(r=>r.status).sort(),[201,400]);checks++;
 const booking=(await results.find(r=>r.status===201).json()).data;
 assert.equal(booking.total_price,'24.50');
 assert.equal((await call('GET',`/events/${id}`)).available_seats,1);
 await call('PATCH',`/events/${id}`,{total_seats:1},owner,400);
 await call('DELETE',`/events/${id}`,undefined,owner,400);
 const updated=await call('PATCH',`/events/${id}`,{total_seats:5,price:20},owner);assert.equal(updated.available_seats,3);
 const history=await call('GET','/bookings',undefined,attendee);assert.equal(history.find(b=>b.id===booking.id).total_price,'24.50');
 await call('PATCH',`/bookings/${booking.id}/cancel`,undefined,owner,403);
 const cancellations=await Promise.all([1,2].map(()=>fetch(base+`/bookings/${booking.id}/cancel`,{method:'PATCH',headers:{Authorization:attendee}})));
 assert.deepEqual(cancellations.map(r=>r.status).sort(),[200,409]);checks++;
 assert.equal((await call('GET',`/events/${id}`)).available_seats,5);
 assert.equal(await call('DELETE',`/events/${id}`,undefined,owner),null);
 await call('GET',`/events/${id}`,undefined,undefined,404);
 await call('PATCH',`/events/${id}`,{title:'Missing'},attendee,404);
 assert.equal((await call('GET','/bookings',undefined,attendee)).length,0);
 console.log(`Passed ${checks} integration checks, including concurrent booking and cancellation.`);
} finally {
 try {
  if(users.length){
   await pool.query('DELETE FROM bookings WHERE attendee_id=ANY($1::int[]) OR event_id IN (SELECT id FROM events WHERE organizer_id=ANY($1::int[]))',[users]);
   await pool.query('DELETE FROM events WHERE organizer_id=ANY($1::int[])',[users]);
   await pool.query('DELETE FROM users WHERE id=ANY($1::int[])',[users]);
  }
 } finally {await new Promise(r=>server.close(r));await pool.end();}
}
