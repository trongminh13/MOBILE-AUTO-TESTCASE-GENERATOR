const express = require('express');
const documentRoutes = require('./documents');
const projectRoutes = require('./projects');
const folderRoutes = require('./folders');
const treeRoutes = require('./tree');
const workflowRoutes = require('./workflows');
const sessionRoutes = require('./sessions');

const router = express.Router();

// Mount routes under /api/v1
router.use('/documents', documentRoutes);
router.use('/projects', projectRoutes);
router.use('/folders', folderRoutes);
router.use('/tree', treeRoutes);
router.use('/workflows', workflowRoutes);
router.use('/sessions', sessionRoutes);

module.exports = router;
