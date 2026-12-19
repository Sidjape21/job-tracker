require('./setup');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
let token;
let otherToken;

const sample = { company: 'Frigga Cloud', role: 'Software Developer Intern', status: 'applied' };
const auth = (t = token) => ({ Authorization: `Bearer ${t}` });

async function register(email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'password123' });
  return res.body.token;
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  token = await register('a@example.com');
  otherToken = await register('b@example.com');
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('auth', () => {
  test('rejects duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'a@example.com', password: 'password123' });
    expect(res.status).toBe(409);
  });

  test('rejects short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'new@example.com', password: 'short' });
    expect(res.status).toBe(400);
  });

  test('rejects login for an unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'missing@example.com', password: 'password123' });
    expect(res.status).toBe(401);
  });

  test('login works and wrong password fails', async () => {
    const ok = await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: 'password123' });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();
    const bad = await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: 'nope-nope' });
    expect(bad.status).toBe(401);
  });

  test('protected routes need a token', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });
});

describe('applications', () => {
  let id;

  test('creates an application', async () => {
    const res = await request(app).post('/api/applications').set(auth()).send(sample);
    expect(res.status).toBe(201);
    expect(res.body.company).toBe('Frigga Cloud');
    id = res.body._id;
  });

  test('rejects missing company and bad status and bad link', async () => {
    const a = await request(app).post('/api/applications').set(auth()).send({ role: 'Dev' });
    expect(a.status).toBe(400);
    const b = await request(app).post('/api/applications').set(auth()).send({ ...sample, status: 'ghosted' });
    expect(b.status).toBe(400);
    const c = await request(app).post('/api/applications').set(auth()).send({ ...sample, jobUrl: 'ftp://x' });
    expect(c.status).toBe(400);
  });

  test('updates status', async () => {
    const res = await request(app).patch(`/api/applications/${id}`).set(auth()).send({ status: 'interview' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('interview');
  });

  test('empty update is rejected', async () => {
    const res = await request(app).patch(`/api/applications/${id}`).set(auth()).send({});
    expect(res.status).toBe(400);
  });

  test('another user cannot see, edit or delete it', async () => {
    const get = await request(app).get(`/api/applications/${id}`).set(auth(otherToken));
    expect(get.status).toBe(404);
    const patch = await request(app).patch(`/api/applications/${id}`).set(auth(otherToken)).send({ status: 'offer' });
    expect(patch.status).toBe(404);
    const del = await request(app).delete(`/api/applications/${id}`).set(auth(otherToken));
    expect(del.status).toBe(404);
  });

  test('invalid id returns 400', async () => {
    const res = await request(app).get('/api/applications/not-an-id').set(auth());
    expect(res.status).toBe(400);
  });

  test('filters by status and searches by text', async () => {
    await request(app).post('/api/applications').set(auth()).send({ company: 'Acme', role: 'Backend Intern', status: 'wishlist' });
    const byStatus = await request(app).get('/api/applications?status=wishlist').set(auth());
    expect(byStatus.body.total).toBe(1);
    const search = await request(app).get('/api/applications?q=frigga').set(auth());
    expect(search.body.total).toBe(1);
    expect(search.body.data[0].company).toBe('Frigga Cloud');
  });

  test('stats reflect the data', async () => {
    const res = await request(app).get('/api/applications/stats').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.byStatus.interview).toBe(1);
    expect(res.body.byStatus.wishlist).toBe(1);
  });

  test('follow-ups list only active items that are due', async () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    await request(app).patch(`/api/applications/${id}`).set(auth()).send({ followUpDate: yesterday });
    const res = await request(app).get('/api/applications/follow-ups').set(auth());
    expect(res.body.data).toHaveLength(1);
    // once rejected it no longer needs a follow-up
    await request(app).patch(`/api/applications/${id}`).set(auth()).send({ status: 'rejected' });
    const after = await request(app).get('/api/applications/follow-ups').set(auth());
    expect(after.body.data).toHaveLength(0);
  });

  test('deletes an application', async () => {
    const del = await request(app).delete(`/api/applications/${id}`).set(auth());
    expect(del.status).toBe(204);
    const get = await request(app).get(`/api/applications/${id}`).set(auth());
    expect(get.status).toBe(404);
  });
});
