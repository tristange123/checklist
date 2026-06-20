import express from 'express';
import {type Request, type Response} from 'express'
import pool from '../db/pool.js';
import verifyToken from '../middleware/verifyToken.js'
const router = express.Router();

router.use (verifyToken);

router.get('/:user_id', async (req: Request, res: Response) => {
    try{
        console.log("User full checklist request received");

        const user_id = req.params.user_id;
        if (user_id != req.user_id){
            return res.status(403).send('Valid token but accessing another users info');
        }
        const result = await pool.query(
            "SELECT * FROM checklist_items WHERE user_id = $1 ORDER BY position ASC",
            [user_id]
            );
        
        res.status(200).json(result.rows);

    }
    catch(err){
        console.log(err);
        res.status(500).send('Something went wrong with the server');
    }
});

router.post('/:checklist_id/toggle', async (req: Request, res: Response) => {
    try{
        console.log("Toggle item request received");

        const result = await pool.query(
            "SELECT * FROM checklist_items WHERE id = $1",
            [req.params.checklist_id]
            );
        
        if (result.rows.length == 0){
            return res.status(404).send('Checklist item doesnt exist');
        }
        if ((result.rows[0]).user_id != req.user_id){
            return res.status(403).send('Trying to change someone elses list');
        }

       const updated = await pool.query(
        "UPDATE checklist_items SET completed = NOT completed WHERE id = $1",
        [req.params.checklist_id]
       )
        
        res.status(201).json(updated);

    }
    catch(err){
        console.log(err);
        res.status(500).send('Something went wrong with the server');
    }
});

router.post('/:checklist_id/delete', async (req: Request, res: Response) => {
    try{
        console.log("Delete item request received");
        const result = await pool.query(
            "SELECT * FROM checklist_items WHERE id = $1",
            [req.params.checklist_id]
            );
        
        if (result.rows.length == 0){
            return res.status(404).send('Checklist item doesnt exist');
        }
        if ((result.rows[0]).user_id != req.user_id){
            return res.status(403).send('Trying to change someone elses list');
        }

       const updated = await pool.query(
        "DELETE FROM checklist_items WHERE id = $1",
        [req.params.checklist_id]
       )

       const pushDown = await pool.query(
        "UPDATE checklist_items SET position = position - 1 WHERE position > $1 AND user_id = $2",
        [(result.rows[0].position), (result.rows[0].user_id)]
       );
        
        res.status(204).json(updated);

    }
    catch(err){
        console.log(err);
        res.status(500).send('Something went wrong with the server');
    }
});

router.post('/:user_id/add', async (req: Request, res: Response) => {
    try{
        console.log("Add checklist item request received");
        
        const user_id = req.params.user_id;

        if (user_id != req.user_id){
            return res.status(403).send('Wrong user bru');
        }
        
        if (req.body.task_name == null || !req.body.position == null){
            return res.status(400).send('Missing taskname or position');
        }
        const pushUp = await pool.query(
            "UPDATE checklist_items SET position = position + 1 WHERE position >= $1 and user_id = $2",
            [req.body.position, user_id]
        )
        const updated = await pool.query(
            "INSERT INTO checklist_items (task_name, user_id, position) VALUES ($1, $2, $3)",
            [req.body.task_name, req.params.user_id, req.body.position]
        )
        
        res.status(201).json(updated);

    }
    catch(err){
        console.log(err);
        res.status(500).send('Something went wrong with the server');
    }
});

export default router;