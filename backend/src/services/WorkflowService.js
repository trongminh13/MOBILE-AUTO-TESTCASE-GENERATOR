const { v4: uuidv4 } = require('uuid');
const { Task, Document, Testcase } = require('../models');
const AgentService = require('./AgentService');

class WorkflowService {
  /**
   * Create and start a flow extraction task (Agent 1)
   * @param {Object} data
   * @param {string} data.documentId - Document to process
   * @param {string} data.promptProfile - Prompt profile to use
   * @returns {Promise<Object>} Task record
   */
  async extractFlows({ documentId, promptProfile }) {
    const task = await Task.create({
      id: uuidv4(),
      documentId,
      type: 'extract-flows',
      status: 'pending',
      promptProfile,
    });

    // Trigger agent asynchronously (don't await)
    this._runAgent1Extraction(task).catch((error) => {
      console.error('[WorkflowService] Agent 1 extraction failed:', error);
    });

    return task;
  }

  /**
   * Resolve unknowns from a previous extraction task
   * @param {Object} data
   * @param {string} data.taskId - Original task ID
   * @param {Array} data.resolutions - Array of {unknown_text, user_feedback}
   * @returns {Promise<Object>} Updated task
   */
  async resolveUnknowns({ taskId, resolutions }) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    await Task.update(taskId, { status: 'processing' });

    try {
      const response = await AgentService.resolveUnknowns({
        sessionId: taskId,
        resolutions,
      });

      return Task.update(taskId, {
        status: 'completed',
        result: response,
      });
    } catch (error) {
      await Task.update(taskId, {
        status: 'failed',
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Generate test scenarios from extraction results (Agent 2)
   * @param {Object} data
   * @param {string} data.taskId - Original extraction task ID
   * @returns {Promise<Object>} New task for scenario generation
   */
  async generateTestcases({ taskId }) {
    const sourceTask = await Task.findById(taskId);
    if (!sourceTask) {
      throw new Error('Source task not found');
    }

    if (sourceTask.type !== 'extract-flows') {
      throw new Error('Source task must be an extract-flows task');
    }

    const task = await Task.create({
      id: uuidv4(),
      documentId: sourceTask.documentId,
      type: 'generate-testcases',
      status: 'pending',
    });

    // Trigger agent asynchronously
    this._runAgent2Generation(task, sourceTask).catch((error) => {
      console.error('[WorkflowService] Agent 2 generation failed:', error);
    });

    return task;
  }

  /**
   * Generate automation code from testcases (Agent 3)
   * @param {Object} data
   * @param {string} data.taskId - Testcase generation task ID
   * @returns {Promise<Object>} New task for automation generation
   */
  async generateAutomation({ taskId }) {
    const sourceTask = await Task.findById(taskId);
    if (!sourceTask) {
      throw new Error('Source task not found');
    }

    if (sourceTask.type !== 'generate-testcases') {
      throw new Error('Source task must be a generate-testcases task');
    }

    const task = await Task.create({
      id: uuidv4(),
      documentId: sourceTask.documentId,
      type: 'generate-automation',
      status: 'pending',
    });

    // Trigger agent asynchronously
    this._runAgent3Automation(task, sourceTask).catch((error) => {
      console.error('[WorkflowService] Agent 3 automation failed:', error);
    });

    return task;
  }

  /**
   * Get task status by ID (with document and testcases)
   * @param {string} taskId
   * @returns {Promise<Object|null>} Task record with relations
   */
  async getTaskStatus(taskId) {
    const task = await Task.findByIdWithDocument(taskId);
    if (!task) return null;

    // Fetch related testcases
    const testcases = await Testcase.findByTaskId(taskId);
    task.testcases = testcases;

    return task;
  }

  /**
   * Internal: Run Agent 1 extraction
   * @private
   */
  async _runAgent1Extraction(task) {
    const document = await Document.findById(task.documentId);
    if (!document) {
      await Task.update(task.id, {
        status: 'failed',
        error: 'Document not found for task',
      });
      return;
    }

    await Task.update(task.id, { status: 'processing' });

    try {
      const response = await AgentService.runAgent({
        sessionId: task.id,
        nodeTarget: 'agent_1_extraction',
        context: {
          raw_text: document.filePath, // In real implementation, fetch content from Supabase Storage
          prompt_profile: task.promptProfile,
        },
      });

      // Collect stream response
      let result = '';
      response.data.on('data', (chunk) => {
        result += chunk.toString();
      });

      response.data.on('end', async () => {
        try {
          const parsed = JSON.parse(result);
          await Task.update(task.id, {
            result: parsed,
            status: 'completed',
          });
        } catch (parseError) {
          await Task.update(task.id, {
            error: 'Failed to parse agent response',
            status: 'failed',
          });
        }
      });
    } catch (error) {
      await Task.update(task.id, {
        status: 'failed',
        error: error.message,
      });
    }
  }

  /**
   * Internal: Run Agent 2 scenario generation
   * @private
   */
  async _runAgent2Generation(task, sourceTask) {
    await Task.update(task.id, { status: 'processing' });

    try {
      const response = await AgentService.runAgent({
        sessionId: task.id,
        nodeTarget: 'agent_2_scenarios',
        context: {
          flows: sourceTask.result?.flows || [],
          feature_name: sourceTask.result?.feature_name,
        },
      });

      let result = '';
      response.data.on('data', (chunk) => {
        result += chunk.toString();
      });

      response.data.on('end', async () => {
        try {
          await Task.update(task.id, {
            result: { markdown: result },
            status: 'completed',
          });

          // Save testcases
          if (sourceTask.result?.flows) {
            for (const flow of sourceTask.result.flows) {
              await Testcase.create({
                id: uuidv4(),
                taskId: task.id,
                featureName: sourceTask.result.feature_name || 'Unknown',
                flowName: flow.name || 'Unnamed Flow',
                scenarioData: flow.scenarios || [],
              });
            }
          }
        } catch (parseError) {
          await Task.update(task.id, {
            error: 'Failed to parse agent response',
            status: 'failed',
          });
        }
      });
    } catch (error) {
      await Task.update(task.id, {
        status: 'failed',
        error: error.message,
      });
    }
  }

  /**
   * Internal: Run Agent 3 automation code generation
   * @private
   */
  async _runAgent3Automation(task, sourceTask) {
    await Task.update(task.id, { status: 'processing' });

    try {
      const response = await AgentService.runAgent({
        sessionId: task.id,
        nodeTarget: 'agent_3_automation',
        context: {
          testcases: sourceTask.result,
        },
      });

      let result = '';
      response.data.on('data', (chunk) => {
        result += chunk.toString();
      });

      response.data.on('end', async () => {
        try {
          const yamlFiles = this._parseYamlResponse(result);
          await Task.update(task.id, {
            result: { yaml_files: yamlFiles },
            status: 'completed',
          });

          // Save automation files
          for (const yamlFile of yamlFiles) {
            await Testcase.create({
              id: uuidv4(),
              taskId: task.id,
              featureName: yamlFile.filename.replace('.yaml', ''),
              flowName: 'automation',
              automationYaml: yamlFile.content,
              yamlFilename: yamlFile.filename,
            });
          }
        } catch (parseError) {
          await Task.update(task.id, {
            error: 'Failed to parse agent response',
            status: 'failed',
          });
        }
      });
    } catch (error) {
      await Task.update(task.id, {
        status: 'failed',
        error: error.message,
      });
    }
  }

  /**
   * Parse YAML response from agent
   * @private
   */
  _parseYamlResponse(response) {
    try {
      const parsed = JSON.parse(response);
      return parsed.yaml_files || [];
    } catch {
      // If not JSON, treat as single YAML file
      return [{ filename: 'testcase.yaml', content: response }];
    }
  }
}

module.exports = new WorkflowService();
