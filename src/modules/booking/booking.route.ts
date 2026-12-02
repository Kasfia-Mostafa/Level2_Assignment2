import { Router } from 'express';
import { auth } from '../../middleware/auth.middleware.js';
import * as c from './booking.controller.js';
export const bookingRouter=Router().use(auth).post('/',c.create).get('/',c.list).patch('/:id/cancel',c.cancel);
