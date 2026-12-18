// tests/auth.test.js: INTEGRATION tests: real Express app + in-memory MongoDB.
// supertest sends HTTP requests to the app without opening a real port.
const { app, request, createUser } = require('./helpers');

const newUser = {
  name: 'Priya Sharma',
  email: 'priya@test.dev',
  password: 'Secret123',
  phone: '9876543210',
};

describe('POST /api/auth/register', () => {
  test('creates an account and returns a token (no password hash)', async () => {
    const res = await request(app).post('/api/auth/register').send(newUser);

    expect(res.status).toBe(201);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user.email).toBe('priya@test.dev');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('stores the email in lower case', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...newUser, email: 'PRIYA@Test.dev' });
    expect(res.body.data.user.email).toBe('priya@test.dev');
  });

  test('the same email twice -> 409 EMAIL_TAKEN', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const res = await request(app).post('/api/auth/register').send(newUser);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  test('invalid fields -> 400 with a message per field', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'P', email: 'not-an-email', password: 'short', phone: '12345' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password', 'phone']));
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(newUser);
  });

  test('correct email + password -> 200 with a token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: newUser.password });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
  });

  test('wrong password and unknown email give the SAME 401 answer', async () => {
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: 'Wrong1234' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.dev', password: 'Wrong1234' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    // Same message, so nobody can find out which emails are registered
    expect(wrongPassword.body.error).toEqual(unknownEmail.body.error);
  });
});

describe('GET /api/auth/me', () => {
  test('with a valid token -> the logged-in user', async () => {
    const { token } = await createUser({ name: 'Rahul' });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.name).toBe('Rahul');
  });

  test('without a token -> 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('with a tampered token -> 401', async () => {
    const { token } = await createUser();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}x`);
    expect(res.status).toBe(401);
  });
});
