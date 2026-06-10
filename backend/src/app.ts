import express from 'express';
import cors from "cors";
import usersRoute from './routes/users.js'
import checklistRoute from './routes/checklist.js'
import authRoute from './routes/checklist.js'


const app = express();

app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(cors());

app.use('/users', usersRoute);
app.use('/checklist', checklistRoute);
app.use('/auth', authRoute);

export default app;