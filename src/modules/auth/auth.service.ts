import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
const credentials = z.object({email:z.email(),password:z.string().min(1).refine(v=>Buffer.byteLength(v)<=72,'Password must be at most 72 bytes')});
export async function signup(body: unknown) {
  const data = credentials.extend({name:z.string().trim().min(1),role:z.enum(['attendee','organizer']).default('attendee')}).parse(body);
  const password = await bcrypt.hash(data.password,10);
  return (await pool.query('INSERT INTO users(name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role,created_at,updated_at',[data.name,data.email,password,data.role])).rows[0];
}
export async function login(body: unknown) {
  const data = credentials.parse(body);
  const user = (await pool.query('SELECT * FROM users WHERE email=$1',[data.email])).rows[0];
  if (!user || !(await bcrypt.compare(data.password,user.password))) throw new AppError(401,'Invalid email or password');
  return {token:jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET!,{algorithm:'HS256',expiresIn:(process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn']}),user:{id:user.id,name:user.name,email:user.email,role:user.role}};
}
