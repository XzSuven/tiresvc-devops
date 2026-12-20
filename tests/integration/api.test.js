const request = require('supertest');
const app = require('../../src/app');
const { pool, init } = require('../../src/db');

beforeAll(async () => {
  await init();
  await pool.query('TRUNCATE tire_jobs RESTART IDENTITY');
});

afterAll(async () => {
  await pool.end();
});

test('GET /health — база доступна', async () => {
  const res = await request(app).get('/health');

  expect(res.status).toBe(200);
  expect(res.body.db).toBe('up');
});

test('POST создаёт запись и считает wait_minutes', async () => {
  const res = await request(app)
    .post('/api/tire-jobs')
    .send({
      client: 'Сулейманова Патимат',
      item: 'Toyota Camry',
      wheels: 2,
      queue: 'priority',
    });

  expect(res.status).toBe(201);
  expect(res.body.wait_minutes).toBe(40);
});

test('GET возвращает созданную запись', async () => {
  const res = await request(app).get('/api/tire-jobs');

  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(1);
});

test('POST с ошибками возвращает 400', async () => {
  const res = await request(app)
    .post('/api/tire-jobs')
    .send({});

  expect(res.status).toBe(400);
});

test('/metrics содержит счётчик запросов', async () => {
  const res = await request(app).get('/metrics');

  expect(res.status).toBe(200);
  expect(res.text).toContain('http_requests_total');
});
