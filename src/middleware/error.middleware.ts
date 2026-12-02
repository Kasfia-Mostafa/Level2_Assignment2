import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) { res.status(400).json({success:false,message:'Validation Error',errors:error.issues.map(i=>({field:i.path.join('.'),message:i.message}))}); return; }
  if (error instanceof AppError) { res.status(error.status).json({success:false,message:error.message}); return; }
  if (error.code === '23505') { res.status(409).json({success:false,message:'Email already registered'}); return; }
  if (error.type === 'entity.parse.failed') { res.status(400).json({success:false,message:'Invalid JSON body'}); return; }
  console.error('Request failed:', error.message);
  res.status(500).json({success:false,message:'Internal server error'});
};
