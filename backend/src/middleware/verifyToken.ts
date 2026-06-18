import {type Request, type Response, type NextFunction} from 'express';
import jwt from 'jsonwebtoken';
import {type JwtPayload} from 'jsonwebtoken';

interface TokenPayload extends JwtPayload{
    user_id: string,
    perm: string
}

export default async function verifyToken(req: Request, res: Response, next: NextFunction) {
    try{
        if (!req.headers.authorization){
            return res.status(500).send('ur token was shit');
        }
        else{
            const tokenHeader = req.headers.authorization;
            if (tokenHeader.length < 7){
                return res.status(500).send('ur token is too short bru');
            }
            const tokenJWT = tokenHeader.slice(7, tokenHeader.length);
            const secret = process.env.JWT_SECRET!;
            const payload = jwt.verify(tokenJWT, secret) as TokenPayload;
            req.user_id = payload.user_id;
            req.perm = payload.perm;
            next();
        }
    }
    catch (err){
        console.log('JWT Token verification failed');
        res.status(401).send('ur token was shit');
    }
}