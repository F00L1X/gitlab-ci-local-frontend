import corsLib from 'cors';
import { config } from '../config.js';

export const corsMiddleware = corsLib({
  origin: config.frontendOrigin,
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
