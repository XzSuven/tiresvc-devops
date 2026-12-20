const express = require('express');
const { pool } = require('./db');
const { calcWaitMinutes, validate } = require('./rules');
const { log } = require('./log');
const metrics = require('./metrics');

const app = express();
app.use(express.json());


app.use((req, res, next) => {
  const end = metrics.httpDuration.startTimer();

  res.on('finish', () => {
    const labels = {
      method: req.method,
      route: req.route?.path || req.path,
      status: res.statusCode,
    };

    metrics.httpRequests.inc(labels);
    end(labels);
  });

  next();
});

app.get('/', (req, res) => {
  res.type('text/plain').send('ШиноМастер — DevOps Final Project');
});

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'up' });
  } catch {
    res.status(503).json({ status: 'error', db: 'down' });
  }
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', metrics.register.contentType);
  res.end(await metrics.register.metrics());
});

app.get('/api/tire-jobs', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM tire_jobs ORDER BY id'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

app.get('/api/tire-jobs/:id', async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'id должен быть числом' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT * FROM tire_jobs WHERE id = $1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'запись не найдена' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

app.post('/api/tire-jobs', async (req, res, next) => {
  const body = req.body || {};
  const errors = validate(body);

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const wait_minutes = calcWaitMinutes(body.queue);

  try {
    const { rows } = await pool.query(
      `INSERT INTO tire_jobs (client, item, wheels, queue, wait_minutes)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [body.client, body.item, body.wheels, body.queue, wait_minutes]
    );

    metrics.created.inc({ queue: body.queue });
    log('info', 'запись создана', {
      id: rows[0].id,
      queue: body.queue,
    });

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/tire-jobs/:id', async (req, res, next) => {
  const id = Number(req.params.id);

  try {
    const result = await pool.query(
      'DELETE FROM tire_jobs WHERE id = $1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'запись не найдена' });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});


app.use((err, req, res, _next) => {
  log('error', err.message);
  res.status(500).json({ error: 'внутренняя ошибка сервера' });
});

module.exports = app;
