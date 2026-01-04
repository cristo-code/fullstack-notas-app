import { createMiddleware } from 'hono/factory';
import { adminAuth } from '../config/firebase.js';

type AuthEnv = {
    Variables: {
        userId: string;
    }
};

export const authMiddleware = createMiddleware<AuthEnv>(async (c, next) => {

    const authHeader = c.req.header('Authorization');
    
   
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return c.json({ error: 'Unauthorized: No token provided' }, 401);
    }

    const token = authHeader.split('Bearer ')[1];

    try {
        const decodedToken = await adminAuth.verifyIdToken(token);
        
        const userId = decodedToken.uid;
    
        c.set('userId', userId);

        await next(); 
    } catch (error) {
        console.error('Error verifying Firebase token:', error);
        return c.json({ error: 'Unauthorized: Invalid or expired token' }, 401);
    }
});