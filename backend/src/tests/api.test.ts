import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import db from '../db/pool_test.js';
import {readFile} from 'fs/promises';
import {config} from 'dotenv';
import jwt from 'jsonwebtoken';


config();

async function runQuery (filename: string) {
    const sql = await readFile(filename, 'utf8');
    await db.query(sql);
}



describe('Users API', () => {
  let token = "";
  let username =  "";
  let password = "";
  let user_id = "";
  beforeAll(async () => {
    await runQuery('../db/migrations/001_createusers.sql');
    await runQuery('../db/migrations/002_createchecklist_items.sql');

    // const port = process.env.PORT || 3000;
    // app.listen(port, () => {console.log(`Backend started on port ${port}`)});
  });

  afterAll(async () => {
    await runQuery('../db/migrations/001_rollback.sql');
    await runQuery('../db/migrations/002_rollback.sql');
  });


  afterEach(async () => {
    // Clean slate between tests — adjust table name as needed
    await db.query('DELETE FROM items WHERE id = $1', [createdId]).catch(() => {});
  });

  // ---------- CREATE ----------
  describe('Registration Process', () => {
    it('should create a new item', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({ username: 'tris123', password: '$Pizza2122' });

      expect(res.body).toHaveProperty('token');
      token = res.body.token;

      const verifyRes = await request(app)
        .post('/auth/verifyToken')
        .set('Authorization', `Bearer ${token}`);
      expect (verifyRes.body).toHaveProperty('user_id');
      user_id = verifyRes.body.user_id;

      const userRes = await request(app)
        .post(`/users/${user_id}`)
        .set('Authorization', `Bearer ${token}`);
      expect (userRes.body.username).toBe(username);
    
    });

    it('should return 400 for null parameters', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({ username: "",  password: "poop"}); 

      expect(res.statusCode).toBe(400);
    });
    it('should return 400 for invalid params', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({ username: "432423"}); 

      expect(res.statusCode).toBe(400);
    });
  });

  // ---------- READ ----------
  describe('GET /users/${}', () => {
    it('should return a list of items', async () => {
      const res = await request(app).get('/api/items');

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('GET /api/items/:id', () => {
    it('should return a single item', async () => {
      const createRes = await request(app)
        .post('/api/items')
        .send({ name: 'Lookup Me', price: 5 });
      createdId = createRes.body.id;

      const res = await request(app).get(`/api/items/${createdId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(createdId);
    });

    it('should return 404 for a non-existent item', async () => {
      const res = await request(app).get('/api/items/999999');

      expect(res.statusCode).toBe(404);
    });
  });

  // ---------- UPDATE ----------
  describe('PUT /api/items/:id', () => {
    test('should update an existing item', async () => {
      const createRes = await request(app)
        .post('/api/items')
        .send({ name: 'Before Update', price: 1 });
      createdId = createRes.body.id;

      const res = await request(app)
        .put(`/api/items/${createdId}`)
        .send({ name: 'Updated Widget', price: 12.99 });

      expect(res.statusCode).toBe(200);
      expect(res.body.name).toBe('Updated Widget');
    });

    it('should return 404 when updating a non-existent item', async () => {
      const res = await request(app)
        .put('/api/items/999999')
        .send({ name: 'Nope' });

      expect(res.statusCode).toBe(404);
    });
  });

  // ---------- DELETE ----------
  describe('DELETE /api/items/:id', () => {
    it('should delete an existing item', async () => {
      const createRes = await request(app)
        .post('/api/items')
        .send({ name: 'To Delete', price: 1 });
      const idToDelete = createRes.body.id;

      const res = await request(app).delete(`/api/items/${idToDelete}`);

      expect(res.statusCode).toBe(204);
    });

    it('should return 404 when deleting a non-existent item', async () => {
      const res = await request(app).delete('/api/items/999999');

      expect(res.statusCode).toBe(404);
    });
  });
});