import { RequestHandler } from 'express';
import * as service from './event.service.js';
import { id } from '../../utils/validation.js';
export const create:RequestHandler=async(req,res)=>{res.status(201).json({success:true,message:'Event created successfully',data:await service.create(req.body,req.user!)});};
export const list:RequestHandler=async(req,res)=>{res.json({success:true,message:'Events retrieved successfully',data:await service.list(req.query.search)});};
export const get:RequestHandler=async(req,res)=>{res.json({success:true,message:'Event retrieved successfully',data:await service.get(id.parse(req.params.id))});};
export const update:RequestHandler=async(req,res)=>{res.json({success:true,message:'Event updated successfully',data:await service.change(id.parse(req.params.id),req.user!,req.body)});};
export const remove:RequestHandler=async(req,res)=>{res.json({success:true,message:'Event deleted successfully',data:await service.change(id.parse(req.params.id),req.user!,undefined,true)});};
