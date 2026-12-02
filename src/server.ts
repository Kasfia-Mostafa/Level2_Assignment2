import 'dotenv/config';
import { app } from './app.js';
import { pool } from './config/db.js';
for(const key of ['DATABASE_URL','JWT_SECRET']) if(!process.env[key]) throw new Error(`${key} is required`);
const server=app.listen(Number(process.env.PORT)||3000,()=>console.log('EventHive API started'));
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>{void pool.end();}));
