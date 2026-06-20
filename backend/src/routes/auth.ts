import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../db/pool.js';
import {type Response, type Request} from 'express';
import jwt from 'jsonwebtoken';
import {config} from 'dotenv';
import {DatabaseError} from 'pg';

config();

const router = express.Router();
const secret = process.env.JWT_SECRET!;


router.post('/login', async (req: Request, res: Response) => {
    try {
        console.log('Received login request');
        const result = await pool.query("SELECT * FROM users WHERE username = $1", [req.body.username]);
        if(result.rows.length == 0){
            res.status(400).send("User does not exist");
        }
        else{
            const passwordsMatch  = await bcrypt.compare(req.body.password, (result.rows[0]).password);
            if (passwordsMatch){
                const token = jwt.sign({user_id: (result.rows[0]).id, perm: (result.rows[0]).perm}, secret, {expiresIn: "1h"});
                res.status(200).json(token);

            }
            else{
                res.status(401).send("Passwords do not match");
            }
        }
        
    }
    catch(err){
        res.status(500).send("Something went wrong");
    }

});
router.post('/register', async(req: Request, res: Response) => {
    console.log('Received registration request: ');
    try {
        const hashedPassword:string = await bcrypt.hash(req.body.password, 10);
        
        const result = await pool.query(
            "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *",
            [req.body.username, hashedPassword]
        );
        const token = jwt.sign({user_id: (result.rows[0]).id, perm: 'user'}, secret, {expiresIn: "1h"});

        res.status(201).json(token);

    }
    catch(err: unknown){
        if (err instanceof DatabaseError){
            console.log(err.message);
            if (err.code == '23505'){
                return res.status(409).send('Username is already taken');
            }
            else if (err.code == '23501'){
                return res.status(400).send('All fields must be filled in');
            }
            else{
                return res.status(400).send('Database Error');
            }
        }
        res.status(500).send('Something went wrong');
    }
});

router.post('/verifyToken', (req: Request, res: Response) => {
    try{
        if (!req.headers.authorization){
            res.status(400).send('ur token was shit');
        }
        else{
            const tokenHeader = req.headers.authorization;
            if (tokenHeader.length < 7){
                return res.status(400).send('ur token is too short bru');
            }
            const tokenJWT = tokenHeader.slice(7, tokenHeader.length);
            const payload = jwt.verify(tokenJWT, secret);
            console.log('JWT Token verified');
            res.status(200).json(payload);
        }
    }
    catch (err){
        console.log('JWT Token verification failed');
        res.status(401).send('not authenicated');
    }
})

export default router;