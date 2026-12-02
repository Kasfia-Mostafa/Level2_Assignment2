import { RequestHandler } from 'express';
import * as service from './auth.service.js';
export const signup: RequestHandler = async(req,res)=>{res.status(201).json({success:true,message:'User registered successfully',data:await service.signup(req.body)});};
export const login: RequestHandler = async(req,res)=>{res.json({success:true,message:'Login successful',data:await service.login(req.body)});};
