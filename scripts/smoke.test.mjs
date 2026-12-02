import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {app}=require('../dist/app.js');
test('HTTP validation and authentication contracts',async()=>{
 const server=app.listen(0);
 await new Promise(resolve=>server.once('listening',resolve));
 const url=`http://127.0.0.1:${server.address().port}`;
 try {
 const cases=[['/api/v1/bookings','GET',undefined,401],['/api/v1/events','POST',{},401],['/api/v1/events/not-an-id','GET',undefined,400],['/api/v1/auth/signup','POST',{},400],['/api/v1/auth/login','POST',{email:'bad'},400],['/missing','GET',undefined,404]];
 for(const [path,method,body,status] of cases){
 const res=await fetch(url+path,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 assert.equal(res.status,status,path); assert.equal((await res.json()).success,false);
 }
 const malformed=await fetch(url+'/api/v1/auth/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
 assert.equal(malformed.status,400);
 } finally { await new Promise(resolve=>server.close(resolve)); }
});
