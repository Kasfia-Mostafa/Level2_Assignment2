import { Router } from 'express';
import { auth } from '../../middleware/auth.middleware.js';
import * as c from './event.controller.js';
export const eventRouter=Router().get('/',c.list).get('/:id',c.get).post('/',auth,c.create).patch('/:id',auth,c.update).delete('/:id',auth,c.remove);
