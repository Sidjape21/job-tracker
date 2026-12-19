const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const requireAuth = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/applications', requireAuth, require('./routes/applications'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
