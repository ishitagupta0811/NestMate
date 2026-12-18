// tests/app.test.js: things every request goes through: health check, 404s and the error handler.
const { app, request, createUser } = require('./helpers');

test('GET /api/health -> ok and database connected', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.data).toMatchObject({ status: 'ok', db: 'connected' });
});

test('an unknown URL -> 404 in our JSON error format', async () => {
  const res = await request(app).get('/api/does-not-exist');
  expect(res.status).toBe(404);
  expect(res.body).toEqual({ success: false, error: expect.objectContaining({ code: 'ROUTE_NOT_FOUND' }) });
});

test('broken JSON -> 400 INVALID_JSON (not a crash)', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{"email": "a@b.c",'); // missing the end
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('INVALID_JSON');
});

test('a body over 100 KB -> 413 PAYLOAD_TOO_LARGE', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'a@b.c', password: 'x'.repeat(200 * 1024) });
  expect(res.status).toBe(413);
  expect(res.body.error.code).toBe('PAYLOAD_TOO_LARGE');
});

test('security headers from helmet are set', async () => {
  const res = await request(app).get('/api/health');
  expect(res.headers['x-content-type-options']).toBe('nosniff');
  expect(res.headers['x-powered-by']).toBeUndefined(); // hides that we use Express
});

test('a token for a user that was deleted -> 401', async () => {
  const User = require('../src/models/User');
  const { token, user } = await createUser();
  await User.deleteOne({ _id: user._id });

  const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(401);
});
