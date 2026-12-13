import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET environment variable is required');
    }
    return secret;
};

export const isAdminEmail = (email?: string): boolean => {
    if (!email) return false;
    const adminEmails = (process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || '')
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
    return adminEmails.includes(email.trim().toLowerCase());
};

// extend req.user
declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

export const protect = async (req: Request, res: Response, next: NextFunction) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.token) {
        token = req.cookies.token;
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    try {
        const decoded: any = jwt.verify(token, getJwtSecret());

        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'Not authorized, user not found' });
        }

        req.user = user;
        next();
    } catch {
        res.status(401).json({ message: 'Not authorized, token failed' });
    }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (!isAdminEmail(req.user?.email)) {
        return res.status(403).json({
            status: {
                code: 403,
                error: 'Forbidden: administrator access required'
            },
            message: 'Forbidden: administrator access required'
        });
    }
    next();
};
