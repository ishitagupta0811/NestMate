// app.js: builds the Express app (but does NOT start it).
// Kept separate from server.js so tests can import the app without opening a port.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { clientUrl, nodeEnv } = require('./config/env');
const routes = require('./routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// When deployed behind a hosting proxy (e.g. Render), trust its "real client IP" header.
// Without this, every user would share the proxy's IP and one rate limit (Code0 security finding).
if (nodeEnv === 'production') app.set('trust proxy', 1);

// 1. Common middleware (runs for every request, in this order)
app.use(helmet()); // secure HTTP headers
// CORS tells the BROWSER which websites may read our responses. Only our React app is allowed.
// Note: tools like Postman or curl ignore CORS, so this is not a replacement for login checks.
app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: '100kb' })); // parse JSON bodies (max 100 KB)
if (nodeEnv === 'development') app.use(morgan('dev')); // log each request in the terminal

// 2. All API routes live under /api
app.use('/api', routes);

// 3. No route matched -> 404, then every error -> one JSON format
app.use(notFound);
app.use(errorHandler);

module.exports = app;
