import express from 'express';
import {type Request, type Response} from 'express';
import {config} from 'dotenv';
import pool from '../db/pool.js';
import verifyToken from '../middleware/verifyToken.js';

config();
const router = express.Router();

router.use(verifyToken);

router.get('/:user_id', async (req: Request, res: Response) => {
    console.log('Recieved user data request');
    
    try{
        const user_id = req.params.user_id;
        if (user_id != req.user_id){
            return res.status(400).send('Good token but wrong user');
        }
        const result = await pool.query(
            "SELECT * FROM users WHERE id = $1",
            [user_id]
        )
        if (result.rows.length == 0){
            return res.status(400).send('No user found');
        }
        res.json(result.rows[0]);

    }
    catch(err){
        console.log(err);
        res.status(500).send('Something went wrong');
    }
});



export default router;