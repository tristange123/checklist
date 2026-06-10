import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../db/pool.js';

const router = express.Router();



router.post('/', async (req, res) => {
    try {
        const hashedPassword: string = await bcrypt.hash(req.body.password, 10);

    }
    catch(err){
        res.status(400).send("Something went wrong");
    }

});

export default router;