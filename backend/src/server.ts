import {config} from 'dotenv';
import app from '../app.ts';

config();

const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`Backend started on port ${port}`)
})