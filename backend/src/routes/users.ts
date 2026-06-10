import express from 'express';
import {type Request, type Response} from 'express';
import {config} from 'dotenv';
import bcrypt from 'bcrypt';
import pool from '../db/pool.js';
import {DatabaseError} from 'pg';

config();
const router = express.Router();

// class databaseError extends Error {
//     code: string;
//     constructor(message: string, code: string){
//         super(message);
//         this.code = code;
//     }
// }



// router.get('/:user_id', (req, res) => {

// });

router.post('/', async(req: Request, res: Response) => {
    console.log('Received registration request: ');
    try {
        const hashedPassword:string = await bcrypt.hash(req.body.password, 10);
        
        const result = await pool.query(
            "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *",
            [req.body.username, hashedPassword]
        );
        res.send('Successfully created a user');

    }
    catch(err: unknown){
        if (err instanceof DatabaseError){
            console.log(err.message);
            if (err.code == '23505'){
                res.status(500).send('Username is already taken');
            }
            else if (err.code == '23501'){
                res.status(500).send('All fields must be filled in');
            }
            else{
                res.status(500).send('Database Error');
            }
        }
        res.status(500).send('Something went wrong');
    }
});

export default router;