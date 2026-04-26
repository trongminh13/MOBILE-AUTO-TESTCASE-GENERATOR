const express = require('express');
const WorkflowController = require('../controllers/WorkflowController');

const router = express.Router();

// Workflow execution routes
router.post('/extract-flows', WorkflowController.extractFlows.bind(WorkflowController));
router.post('/resolve-unknowns', WorkflowController.resolveUnknowns.bind(WorkflowController));
router.post('/generate-testcases', WorkflowController.generateTestcases.bind(WorkflowController));
router.post('/generate-automation', WorkflowController.generateAutomation.bind(WorkflowController));

// Task status routes
router.get('/status/:task_id', WorkflowController.streamStatus.bind(WorkflowController));
router.get('/tasks', WorkflowController.listTasks.bind(WorkflowController));
router.get('/tasks/:task_id', WorkflowController.getTaskStatus.bind(WorkflowController));
router.delete('/tasks/:task_id', WorkflowController.deleteTask.bind(WorkflowController));

// Auto-load route
router.get('/latest/:documentId', WorkflowController.getLatestTask.bind(WorkflowController));

module.exports = router;
