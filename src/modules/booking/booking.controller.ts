import { RequestHandler } from 'express';
import * as service from './booking.service.js';
import { id } from '../../utils/validation.js';
export const create:RequestHandler=async(req,res)=>{res.status(201).json({success:true,message:'Tickets booked successfully',data:await service.create(req.body,req.user!.id)});};
export const list:RequestHandler=async(req,res)=>{res.json({success:true,message:'Bookings retrieved successfully',data:await service.list(req.user!.id)});};
export const cancel:RequestHandler=async(req,res)=>{res.json({success:true,message:'Booking cancelled successfully',data:await service.cancel(id.parse(req.params.id),req.user!.id)});};
