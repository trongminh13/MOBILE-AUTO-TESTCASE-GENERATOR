const express = require('express');
const documentRoutes = require('./documents');
const workflowRoutes = require('./workflows');
const sessionRoutes = require('./sessions');

const router = express.Router();

// Mount routes under /api/v1
router.use('/documents', documentRoutes);
router.use('/workflows', workflowRoutes);
router.use('/sessions', sessionRoutes);

module.exports = router;
