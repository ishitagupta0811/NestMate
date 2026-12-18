// tests/uploads.test.js: POST /api/uploads/images with the FAKE Cloudinary service.
const { uploadToCloudinary } = require('../src/services/image.service'); // the fake from setup.db.js
const { app, request, createUser } = require('./helpers');

// A few bytes are enough: Multer checks the declared type, and the fake never looks at the image
const fakePng = Buffer.from('fake image bytes');

describe('POST /api/uploads/images', () => {
  test('not logged in -> 401 (strangers cannot fill our Cloudinary account)', async () => {
    const res = await request(app).post('/api/uploads/images').attach('images', fakePng, 'room.png');
    expect(res.status).toBe(401);
  });

  test('two images -> 201 with a URL + publicId for each', async () => {
    const { token, user } = await createUser();
    const res = await request(app)
      .post('/api/uploads/images')
      .set('Authorization', `Bearer ${token}`)
      .attach('images', fakePng, 'room1.png')
      .attach('images', fakePng, 'room2.png');

    expect(res.status).toBe(201);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0]).toEqual({ url: expect.any(String), publicId: 'nestmate/test' });
    expect(uploadToCloudinary).toHaveBeenCalledTimes(2);
    // Each photo goes into the uploader's own folder (nestmate/<userId>)
    expect(uploadToCloudinary.mock.calls[0][1].toString()).toBe(user._id);
  });

  test('a PDF -> 400 INVALID_FILE_TYPE, nothing uploaded', async () => {
    const { token } = await createUser();
    const res = await request(app)
      .post('/api/uploads/images')
      .set('Authorization', `Bearer ${token}`)
      .attach('images', fakePng, { filename: 'doc.pdf', contentType: 'application/pdf' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_FILE_TYPE');
    expect(uploadToCloudinary).not.toHaveBeenCalled();
  });

  test('no files -> 400 NO_FILES', async () => {
    const { token } = await createUser();
    const res = await request(app).post('/api/uploads/images').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('NO_FILES');
  });

  test('if Cloudinary fails -> 502 UPLOAD_FAILED', async () => {
    const { token } = await createUser();
    uploadToCloudinary.mockRejectedValueOnce(new Error('Cloudinary is down'));
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {}); // keep test output clean

    const res = await request(app)
      .post('/api/uploads/images')
      .set('Authorization', `Bearer ${token}`)
      .attach('images', fakePng, 'room.png');

    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe('UPLOAD_FAILED');
    spy.mockRestore();
  });
});
