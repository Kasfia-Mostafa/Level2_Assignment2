import { Router } from 'express';
import * as controller from './auth.controller.js';
export const authRouter = Router().post('/signup',controller.signup).post('/login',controller.login);
