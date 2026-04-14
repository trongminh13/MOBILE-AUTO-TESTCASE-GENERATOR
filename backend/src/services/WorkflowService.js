const { v4: uuidv4 } = require('uuid');
const { Task, Document, Testcase } = require('../models');
const AgentService = require('./AgentService');
const DocumentService = require('./DocumentService');
// parseAgent1Output is deprecated - kept for backward compatibility only
// const { parseAgent1Output } = require('../utils/agentParser');

class WorkflowService {
  /**
   * Create and start a flow extraction task (Agent 1)
   * @param {Object} data
   * @param {string[]} data.documentIds - Array of document IDs to process
   * @param {string} data.promptProfile - Prompt profile to use
   * @returns {Promise<Object>} Task record
   */
  async extractFlows({ documentIds, promptProfile }) {
    const task = await Task.create({
      id: uuidv4(),
      documentId: documentIds[0], // Store first doc for reference
      documentIds: documentIds, // Store all docs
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
   * Get the latest completed task for a document
   * @param {string} documentId
   * @returns {Promise<Object|null>} Latest completed task
   */
  async getLatestCompletedTask(documentId) {
    return Task.findLatestByDocument(documentId, 'completed');
  }

  /**
   * Internal: Run Agent 1 extraction
   * @private
   */
  async _runAgent1Extraction(task) {
    const documentIds = task.documentIds || [task.documentId];
    
    // Download and concatenate all documents
    let rawText = '';
    try {
      const docPromises = documentIds.map(async (docId, i) => {
        const document = await Document.findById(docId);
        if (!document) {
          throw new Error(`Document not found: ${docId}`);
        }
        const content = await DocumentService.getContent(docId);
        return { document, content, index: i };
      });
      
      const results = await Promise.all(docPromises);
      // Ensure absolute ordering as provided in documentIds
      results.sort((a, b) => a.index - b.index);
      
      for (const res of results) {
        if (documentIds.length > 1) {
          // Add separator for multi-doc
          rawText += `\n\n--- DOCUMENT ${res.index + 1}: ${res.document.fileName} ---\n\n${res.content}`;
        } else {
          rawText = res.content;
        }
      }
    } catch (error) {
      await Task.update(task.id, {
        status: 'failed',
        error: `Failed to read document content: ${error.message}`,
      });
      return;
    }

    await Task.update(task.id, { status: 'processing' });

    try {
      const response = await AgentService.runAgent({
        sessionId: task.id,
        nodeTarget: 'agent_1_extraction',
        context: {
          raw_text: rawText,
          prompt_profile: task.promptProfile || '',
        },
      });

      // Collect stream response - parse SSE events
      let result = '';
      let buffer = '';
      let completedData = null;

      response.data.on('data', (chunk) => {
        buffer += chunk.toString();

        // Parse SSE events from buffer
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        let currentEvent = null;

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim();
            // DEBUG: Log event type
            console.log('[WorkflowService] SSE event received:', currentEvent);
          } else if (line.startsWith('data: ') && currentEvent) {
            try {
              const data = JSON.parse(line.slice(6));

              if (currentEvent === 'progress' && data.token) {
                // Accumulate tokens for Agent 1 markdown output
                result += data.token;
              } else if (currentEvent === 'completed') {
                // DEBUG: Log completed data keys
                console.log('[WorkflowService] SSE completed event keys:', Object.keys(data));
                // Agent completed - capture structured data
                completedData = data;
              } else if (currentEvent === 'error') {
                throw new Error(data.message || 'Agent execution error');
              }
            } catch (parseError) {
              // Skip malformed JSON
            }
          } else if (line === '' && currentEvent) {
            // Empty line marks end of event
            currentEvent = null;
          }
        }
      });

      response.data.on('end', async () => {
        try {
          // DEBUG: Log raw completed event
          console.log('[WorkflowService] Raw completedData:', JSON.stringify(completedData, null, 2));
          console.log('[WorkflowService] Accumulated result length:', result.length);
          
          // Use completed data from agent (already structured)
          if (completedData) {
            console.log('[WorkflowService] Agent 1 completed with structured data:', {
              flowsCount: completedData.flows?.length || 0,
              hasRawMarkdown: !!completedData.raw_markdown,
              featureCount: completedData.feature_count || 0,
              firstFlow: completedData.flows?.[0] || null,
            });

            // Map agent flow format (name, source, steps) to frontend format (flowName, source, steps)
            const mappedFlows = (completedData.flows || []).map(flow => ({
              flowName: flow.name || flow.flowName || 'Unknown',
              source: flow.source || '',
              steps: flow.steps || [],
            }));

            await Task.update(task.id, {
              result: {
                flows: mappedFlows,
                rawMarkdown: completedData.raw_markdown || result,
                featureCount: completedData.feature_count || 0,
              },
              status: 'completed',
            });
          } else if (result && result.trim().length > 0) {
            // Fallback: use accumulated markdown
            console.log('[WorkflowService] No completed event, using accumulated markdown');
            await Task.update(task.id, {
              result: {
                flows: [],
                rawMarkdown: result,
              },
              status: 'completed',
            });
          } else {
            throw new Error('Agent returned empty result');
          }
        } catch (parseError) {
          console.error('[WorkflowService] Error saving agent response:', parseError);
          await Task.update(task.id, {
            error: `Failed to save agent response: ${parseError.message}`,
            status: 'failed',
          });
        }
      });

      response.data.on('error', async (error) => {
        await Task.update(task.id, {
          status: 'failed',
          error: `Stream error: ${error.message}`,
        });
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
          feature_name: sourceTask.result?.feature_name || 'Extracted Feature',
        },
      });

      // Collect stream response - parse SSE events
      let result = '';
      let buffer = '';
      let completedData = null;

      response.data.on('data', (chunk) => {
        buffer += chunk.toString();
        
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; 
        
        let currentEvent = null;
        
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim();
          } else if (line.startsWith('data: ') && currentEvent) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (currentEvent === 'progress' && data.token) {
                result += data.token;
              } else if (currentEvent === 'completed') {
                completedData = data;
              } else if (currentEvent === 'error') {
                throw new Error(data.message || 'Agent execution error');
              }
            } catch (parseError) {
              // Skip malformed JSON
            }
          } else if (line === '' && currentEvent) {
            currentEvent = null;
          }
        }
      });

      response.data.on('end', async () => {
        try {
          if (!completedData && (!result || result.trim().length === 0)) {
            throw new Error('Agent returned empty result');
          }
          
          const finalScenarios = completedData?.scenarios || [];
          const featureName = completedData?.feature_name || sourceTask.result?.feature_name || 'Unknown';
          const markdown = completedData?.markdown || result;

          await Task.update(task.id, {
            result: { 
                scenarios: finalScenarios,
                feature_name: featureName,
                markdown: markdown
            },
            status: 'completed',
          });

          // Save testcases to database via bulk insert to solve N+1 problem
          if (finalScenarios.length > 0) {
            const testcasesToCreate = finalScenarios.map(scenario => ({
              id: uuidv4(),
              taskId: task.id,
              featureName: featureName,
              flowName: scenario.name || 'Unnamed Scenario',
              scenarioData: scenario, // Store the whole structured scenario
            }));
            await Testcase.bulkCreate(testcasesToCreate);
          }
        } catch (parseError) {
          console.error('[WorkflowService] Agent 2 Save Error:', parseError);
          await Task.update(task.id, {
            error: `Failed to parse agent response: ${parseError.message}`,
            status: 'failed',
          });
        }
      });

      response.data.on('error', async (error) => {
        await Task.update(task.id, {
          status: 'failed',
          error: `Stream error: ${error.message}`,
        });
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
          feature_name: sourceTask.result?.feature_name,
          scenarios: sourceTask.result?.scenarios || [],
          ui_description: sourceTask.ui_description || '', // If task has it
          framework: 'appium',
        },
      });

      // Collect stream response - parse SSE events
      let result = '';
      let buffer = '';
      let completedData = null;

      response.data.on('data', (chunk) => {
        buffer += chunk.toString();
        
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; 
        
        let currentEvent = null;
        
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim();
          } else if (line.startsWith('data: ') && currentEvent) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (currentEvent === 'progress' && data.token) {
                result += data.token;
              } else if (currentEvent === 'completed') {
                completedData = data;
              } else if (currentEvent === 'error') {
                throw new Error(data.message || 'Agent execution error');
              }
            } catch (parseError) {
              // Skip malformed JSON
            }
          } else if (line === '' && currentEvent) {
            currentEvent = null;
          }
        }
      });

      response.data.on('end', async () => {
        try {
          // Agent 3 should return JSON with yaml_files list
          const yamlFiles = completedData?.yaml_files || this._parseYamlResponse(result);
          
          await Task.update(task.id, {
            result: { yaml_files: yamlFiles, summary: completedData?.summary || '' },
            status: 'completed',
          });

          // Save automation files to DB via bulk insert
          if (yamlFiles && yamlFiles.length > 0) {
            const automationsToCreate = yamlFiles.map(yamlFile => ({
              id: uuidv4(),
              taskId: task.id,
              featureName: yamlFile.filename.replace('.yaml', ''),
              flowName: 'automation',
              automationYaml: yamlFile.content,
              yamlFilename: yamlFile.filename,
            }));
            await Testcase.bulkCreate(automationsToCreate);
          }
        } catch (parseError) {
          await Task.update(task.id, {
            error: `Failed to parse agent response: ${parseError.message}`,
            status: 'failed',
          });
        }
      });

      response.data.on('error', async (error) => {
        await Task.update(task.id, {
          status: 'failed',
          error: `Stream error: ${error.message}`,
        });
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
