import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../db/pool.js';
import {type Response, type Request} from 'express';

const router = express.Router();



router.post('/', async (req: Request, res: Response) => {
    try {
        console.log('Received login request');
        const result = await pool.query("SELECT * FROM users WHERE username = $1", [req.body.username]);
        if(result.rows.length == 0){
            res.status(500).send("User does not exist");
        }
        else{
            const passwordsMatch  = await bcrypt.compare(req.body.password, (result.rows[0]).password);
            if (passwordsMatch){
                res.send("Login successful");

            }
            else{
                res.status(500).send("Passwords do not match");
            }
        }
        
    }
    catch(err){
        res.status(500).send("Something went wrong");
    }

});

export default router;