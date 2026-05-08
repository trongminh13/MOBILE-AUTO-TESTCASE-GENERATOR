const { v4: uuidv4 } = require("uuid");
const crypto = require("crypto");
const { Task, Document, Testcase } = require("../models");
const AgentService = require("./AgentService");
const DocumentService = require("./DocumentService");
const MembershipService = require("./MembershipService");
const QuotaService = require("./QuotaService");
const { ApiError } = require("../middleware/errorHandler");

/** Compute a stable SHA256 hex digest of any JSON-serializable value. */
function contentHash(value) {
  const json = typeof value === "string" ? value : JSON.stringify(value);
  return crypto.createHash("sha256").update(json, "utf8").digest("hex");
}
// parseAgent1Output is deprecated - kept for backward compatibility only
// const { parseAgent1Output } = require('../utils/agentParser');

/**
 * Normalize scenario payload for Agent 3 schema compatibility.
 * Some historical rows store numeric IDs, while agent schema expects strings.
 */
const normalizeScenarioForAgent3 = (scenario) => {
  if (!scenario || typeof scenario !== "object") return scenario;

  const normalized = { ...scenario };

  if (normalized.id !== undefined && normalized.id !== null) {
    normalized.id = String(normalized.id);
  }

  if (Array.isArray(normalized.steps)) {
    normalized.steps = normalized.steps.map((step) => {
      if (!step || typeof step !== "object") return step;
      if (step.id === undefined || step.id === null) return { ...step };
      return { ...step, id: String(step.id) };
    });
  }

  return normalized;
};

class WorkflowService {
  /**
   * Create and start a flow extraction task (Agent 1)
   * @param {Object} data
   * @param {string[]} data.documentIds - Array of document IDs to process
   * @param {string} data.promptProfile - Prompt profile to use
   * @returns {Promise<Object>} Task record
   */
  async extractFlows({ projectId, documentIds, promptProfile, feedbackPrompt = '', user }) {
    if (user) {
      await MembershipService.requireProjectRole(user.id, projectId, ['owner', 'admin', 'editor']);
      for (const documentId of documentIds || []) {
        const document = await Document.findById(documentId);
        if (!document) throw new ApiError(404, `Document not found: ${documentId}`);
        if (document.projectId !== projectId) {
          throw new ApiError(400, 'document_ids must belong to project_id');
        }
      }
    }

    // Hash the input so downstream agents can detect staleness
    const inputHash = contentHash({ documentIds: [...documentIds].sort(), promptProfile: promptProfile || "" });

    const task = await Task.create({
      id: uuidv4(),
      projectId,
      type: "extract-flows",
      status: "pending",
      promptProfile,
      inputContentHash: inputHash,
      versionStatus: "draft",
    });

    // Trigger agent asynchronously (don't await)
    this._runAgent1Extraction(task, documentIds, feedbackPrompt, user?.id).catch((error) => {
      console.error("[WorkflowService] Agent 1 extraction failed:", error);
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
  async resolveUnknowns({ taskId, resolutions, user }) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error("Task not found");
    }
    if (user) await MembershipService.requireProjectRole(user.id, task.projectId, ['owner', 'admin', 'editor']);

    await Task.update(taskId, { status: "processing" });

    try {
      const response = await AgentService.resolveUnknowns({
        sessionId: taskId,
        resolutions,
      });

      return Task.update(taskId, {
        status: "completed",
        result: response,
      });
    } catch (error) {
      await Task.update(taskId, {
        status: "failed",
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
  async generateTestcases({ taskId, feedbackPrompt = '', selectedFlowNames = [], previousTaskId = '', user }) {
    const sourceTask = await Task.findById(taskId);
    if (!sourceTask) {
      throw new Error("Source task not found");
    }
    if (user) await MembershipService.requireProjectRole(user.id, sourceTask.projectId, ['owner', 'admin', 'editor']);

    if (sourceTask.type !== "extract-flows") {
      throw new Error("Source task must be an extract-flows task");
    }

    // Input hash = hash of Agent 1's output (for staleness detection on Agent 3 side)
    const inputHash = sourceTask.outputContentHash || contentHash(sourceTask.result?.flows || []);

    const task = await Task.create({
      id: uuidv4(),
      projectId: sourceTask.projectId,
      type: "generate-testcases",
      status: "pending",
      inputContentHash: inputHash,
      sourceRunId: sourceTask.id,
      versionStatus: "draft",
    });

    // Trigger agent asynchronously
    this._runAgent2Generation(task, sourceTask, feedbackPrompt, selectedFlowNames, previousTaskId, user?.id).catch((error) => {
      console.error("[WorkflowService] Agent 2 generation failed:", error);
    });

    return task;
  }

  /**
   * Generate automation code from testcases (Agent 3)
   * @param {Object} data
   * @param {string} data.taskId - Testcase generation task ID
   * @returns {Promise<Object>} New task for automation generation
   */
  async generateAutomation({ taskId, framework = "Mobile Auto Platform", feedbackPrompt = '', selectedScenarioIds = [], previousTaskId = '', user }) {
    const sourceTask = await Task.findById(taskId);
    if (!sourceTask) {
      throw new Error("Source task not found");
    }
    if (user) await MembershipService.requireProjectRole(user.id, sourceTask.projectId, ['owner', 'admin', 'editor']);

    if (sourceTask.type !== "generate-testcases") {
      throw new Error("Source task must be a generate-testcases task");
    }

    // Input hash = hash of Agent 2's output (for staleness detection)
    const inputHash = sourceTask.outputContentHash || contentHash(sourceTask.result?.scenarios || []);

    const task = await Task.create({
      id: uuidv4(),
      projectId: sourceTask.projectId,
      type: "generate-automation",
      status: "pending",
      inputContentHash: inputHash,
      sourceRunId: sourceTask.id,
      versionStatus: "draft",
    });

    // Trigger agent asynchronously
    this._runAgent3Automation(task, sourceTask, framework, feedbackPrompt, selectedScenarioIds, previousTaskId, user?.id).catch((error) => {
      console.error("[WorkflowService] Agent 3 automation failed:", error);
    });

    return task;
  }

  /**
   * Get task status by ID (with document and testcases)
   * @param {string} taskId
   * @returns {Promise<Object|null>} Task record with relations
   */
  async getTaskStatus(taskId, user) {
    const task = await Task.findByIdWithDocument(taskId);
    if (!task) return null;
    if (user) {
      await MembershipService.requireProjectRole(user.id, task.projectId, ['owner', 'admin', 'editor', 'viewer']);
    }

    // Fetch related testcases
    const testcases = await Testcase.findByTaskId(taskId);
    task.testcases = testcases;

    return task;
  }

  async getTaskPartialTestcases(taskId, offset = 0, user) {
    if (user) {
      const task = await Task.findById(taskId);
      if (!task) throw new ApiError(404, 'Task not found');
      await MembershipService.requireProjectRole(user.id, task.projectId, ['owner', 'admin', 'editor', 'viewer']);
    }
    const allTestcases = await Testcase.findByTaskId(taskId);
    return {
      testcases: allTestcases.slice(offset),
      nextOffset: allTestcases.length,
    };
  }

  /**
   * Delete a task and all associated testcases
   * @param {string} taskId
   */
  async deleteTask(taskId, user) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');
    if (user) await MembershipService.requireProjectRole(user.id, task.projectId, ['owner', 'admin', 'editor']);

    // Delete testcases first to satisfy the FK constraint.
    // Once migration 006 (ON DELETE CASCADE) is applied this step becomes a no-op,
    // but keeping it here ensures the code works before and after the migration.
    await Testcase.deleteByTaskId(taskId);
    await Task.deleteById(taskId);
  }

  /**
   * List workflow tasks with optional filters
   * @param {Object} filters
   * @param {string=} filters.type
   * @param {string=} filters.status
   * @param {string=} filters.documentId
   * @param {number=} filters.limit
   * @returns {Promise<Object[]>}
   */
  async listTasks(filters = {}) {
    const enrichedFilters = { ...filters };

    if (filters.user) {
      const sub = await QuotaService.getOrProvisionSubscription(filters.user.id);
      const { Plan } = require('../models');
      const plan = await Plan.findById(sub.planId);
      if (plan?.taskHistoryDays) {
        const since = new Date();
        since.setDate(since.getDate() - plan.taskHistoryDays);
        enrichedFilters.sinceDate = since.toISOString();
      }
    }

    if (!enrichedFilters.user) return Task.list(enrichedFilters);
    if (enrichedFilters.projectId) {
      await MembershipService.requireProjectRole(enrichedFilters.user.id, enrichedFilters.projectId, ['owner', 'admin', 'editor', 'viewer']);
      return Task.list(enrichedFilters);
    }

    const projectIds = await MembershipService.listAccessibleProjectIds(enrichedFilters.user.id);
    const rows = (await Promise.all(
      projectIds.map((projectId) => Task.list({ ...enrichedFilters, projectId })),
    )).flat();
    return rows
      .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
      .slice(0, enrichedFilters.limit || 50);
  }

  /**
   * Get the latest completed task for the project that owns a document.
   * Auto-propagation only sees committed tasks — draft tasks are invisible to downstream.
   * @param {string} documentId
   * @returns {Promise<Object|null>} Latest completed committed task
   */
  async getLatestCompletedTask(documentId, type, user) {
    const document = await Document.findById(documentId);
    if (!document) throw new ApiError(404, 'Document not found');
    if (user) {
      await MembershipService.requireProjectRole(user.id, document.projectId, ['owner', 'admin', 'editor', 'viewer']);
    }
    // First try committed, fall back to any completed (legacy rows have no version_status)
    const committed = await Task.findLatestByProject(document.projectId, type, "completed", "committed");
    if (committed) return committed;
    return Task.findLatestByProject(document.projectId, type, "completed");
  }

  /**
   * Commit a draft task, making it the active version for downstream agents.
   * @param {string} taskId
   * @param {Object} user
   */
  async commitTask(taskId, user) {
    const task = await Task.findById(taskId);
    if (!task) throw new ApiError(404, 'Task not found');
    if (user) await MembershipService.requireProjectRole(user.id, task.projectId, ['owner', 'admin', 'editor']);
    if (task.status !== 'completed') throw new ApiError(400, 'Only completed tasks can be committed');
    if (task.versionStatus === 'committed') return task; // idempotent
    const updated = await Task.commitTask(taskId);
    console.log(`[WorkflowService] Task committed: id=${taskId}, type=${task.type}`);
    return updated;
  }

  /**
   * Check staleness for each agent stage in a project.
   * Returns an object with staleness info for Agent 1, 2, and 3.
   * @param {string} projectId
   * @param {Object} user
   */
  async checkStaleness(projectId, user) {
    if (user) {
      await MembershipService.requireProjectRole(user.id, projectId, ['owner', 'admin', 'editor', 'viewer']);
    }

    // Latest completed task per stage (any version_status — we need to compare hashes)
    const [agent1Latest, agent2Latest, agent3Latest] = await Promise.all([
      Task.findLatestByProject(projectId, 'extract-flows', 'completed'),
      Task.findLatestByProject(projectId, 'generate-testcases', 'completed'),
      Task.findLatestByProject(projectId, 'generate-automation', 'completed'),
    ]);

    // Latest COMMITTED task per stage (what downstream agents should use)
    const [agent1Committed, agent2Committed] = await Promise.all([
      Task.findLatestByProject(projectId, 'extract-flows', 'completed', 'committed'),
      Task.findLatestByProject(projectId, 'generate-testcases', 'completed', 'committed'),
    ]);

    const result = {
      agent1: agent1Latest ? {
        taskId: agent1Latest.id,
        versionStatus: agent1Latest.versionStatus,
        outputContentHash: agent1Latest.outputContentHash,
        isDraft: agent1Latest.versionStatus === 'draft',
      } : null,
      agent2: null,
      agent3: null,
    };

    if (agent2Latest) {
      // Agent 2 is stale if its input_hash != active committed Agent 1's output_hash
      const activeA1OutputHash = agent1Committed?.outputContentHash || agent1Latest?.outputContentHash;
      const isStale = !!(activeA1OutputHash && agent2Latest.inputContentHash &&
        agent2Latest.inputContentHash !== activeA1OutputHash);
      result.agent2 = {
        taskId: agent2Latest.id,
        versionStatus: agent2Latest.versionStatus,
        outputContentHash: agent2Latest.outputContentHash,
        isDraft: agent2Latest.versionStatus === 'draft',
        isStale,
        upstreamHash: activeA1OutputHash || null,
      };
    }

    if (agent3Latest) {
      const activeA2OutputHash = agent2Committed?.outputContentHash || agent2Latest?.outputContentHash;
      const isStale = !!(activeA2OutputHash && agent3Latest.inputContentHash &&
        agent3Latest.inputContentHash !== activeA2OutputHash);
      result.agent3 = {
        taskId: agent3Latest.id,
        versionStatus: agent3Latest.versionStatus,
        outputContentHash: agent3Latest.outputContentHash,
        isDraft: agent3Latest.versionStatus === 'draft',
        isStale,
        upstreamHash: activeA2OutputHash || null,
      };
    }

    return result;
  }

  /**
   * Internal: Run Agent 1 extraction
   * @private
   */
  async _runAgent1Extraction(task, documentIds, feedbackPrompt = '', userId = null) {

    // Download and concatenate all documents
    let rawText = "";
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
        status: "failed",
        error: `Failed to read document content: ${error.message}`,
      });
      return;
    }

    await Task.update(task.id, { status: "processing" });

    console.log(
      `[WorkflowService._runAgent1Extraction] raw_text length=${rawText.length}, preview:\n${rawText.slice(0, 500)}`,
    );

    try {
      const response = await AgentService.runAgent({
        sessionId: task.id,
        nodeTarget: "agent_1_extraction",
        context: {
          raw_text: rawText,
          prompt_profile: task.promptProfile || "",
          feedback_prompt: feedbackPrompt,
        },
      });

      // Collect stream response - parse SSE events
      let result = "";
      let buffer = "";
      let completedData = null;
      let agentError = null;

      response.data.on("data", (chunk) => {
        buffer += chunk.toString();

        // Parse SSE events from buffer
        const lines = buffer.split("\n");
        buffer = lines.pop() || ""; // Keep incomplete line in buffer

        let currentEvent = null;

        for (const line of lines) {
          if (line.startsWith("event: ")) {
            currentEvent = line.slice(7).trim();
            // DEBUG: Log event type
            console.log("[WorkflowService] SSE event received:", currentEvent);
          } else if (line.startsWith("data: ") && currentEvent) {
            if (currentEvent === "error") {
              // Handle error event outside try-catch so it's not swallowed
              let errorMsg = "Agent execution error";
              try {
                errorMsg = JSON.parse(line.slice(6)).message || errorMsg;
              } catch (_) {}
              console.error(
                "[WorkflowService] Agent returned error:",
                errorMsg,
              );
              agentError = errorMsg;
            } else {
              try {
                const data = JSON.parse(line.slice(6));

                if (currentEvent === "progress" && data.token) {
                  // Accumulate tokens for Agent 1 markdown output
                  result += data.token;
                } else if (currentEvent === "completed") {
                  // DEBUG: Log completed data keys
                  console.log(
                    "[WorkflowService] SSE completed event keys:",
                    Object.keys(data),
                  );
                  // Agent completed - capture structured data
                  completedData = data;
                }
              } catch (parseError) {
                // Skip malformed JSON
              }
            }
          } else if (line === "" && currentEvent) {
            // Empty line marks end of event
            currentEvent = null;
          }
        }
      });

      response.data.on("end", async () => {
        try {
          // DEBUG: Log raw completed event
          console.log(
            "[WorkflowService] Raw completedData:",
            JSON.stringify(completedData, null, 2),
          );
          console.log(
            "[WorkflowService] Accumulated result length:",
            result.length,
          );

          if (agentError) {
            if (userId) QuotaService.recordFailedUsage({ userId, projectId: task.projectId, taskId: task.id, agentType: 'agent_1' }).catch(() => {});
            throw new Error(`Agent error: ${agentError}`);
          }

          // Use completed data from agent (already structured)
          if (completedData) {
            console.log(
              "[WorkflowService] Agent 1 completed with structured data:",
              {
                flowsCount: completedData.flows?.length || 0,
                hasRawMarkdown: !!completedData.raw_markdown,
                featureCount: completedData.feature_count || 0,
                firstFlow: completedData.flows?.[0] || null,
              },
            );

            // Map agent flow format (name, source, steps) to frontend format (flowName, source, steps)
            const mappedFlows = (completedData.flows || []).map((flow) => ({
              flowName: flow.name || flow.flowName || "Unknown",
              source: flow.source || "",
              steps: flow.steps || [],
            }));

            const outputHash = contentHash(mappedFlows);
            await Task.update(task.id, {
              result: {
                flows: mappedFlows,
                rawMarkdown: completedData.raw_markdown || result,
                featureCount: completedData.feature_count || 0,
                ...(feedbackPrompt ? { feedback_prompt: feedbackPrompt } : {}),
              },
              status: "completed",
              output_content_hash: outputHash,
            });
            const t1In = completedData.token_usage?.input || 0;
            const t1Out = completedData.token_usage?.output || 0;
            console.log(`[Agent1] token_usage — input: ${t1In}, output: ${t1Out}, total: ${t1In + t1Out} (task=${task.id})`);
            if (userId) QuotaService.recordUsage({ userId, projectId: task.projectId, taskId: task.id, agentType: 'agent_1', tokenInput: t1In, tokenOutput: t1Out }).catch(() => {});
          } else if (result && result.trim().length > 0) {
            // Fallback: use accumulated markdown
            console.log(
              "[WorkflowService] No completed event, using accumulated markdown",
            );
            await Task.update(task.id, {
              result: {
                flows: [],
                rawMarkdown: result,
              },
              status: "completed",
            });
          } else {
            throw new Error("Agent returned empty result");
          }
        } catch (parseError) {
          console.error(
            "[WorkflowService] Error saving agent response:",
            parseError,
          );
          await Task.update(task.id, {
            error: `Failed to save agent response: ${parseError.message}`,
            status: "failed",
          });
        }
      });

      response.data.on("error", async (error) => {
        await Task.update(task.id, {
          status: "failed",
          error: `Stream error: ${error.message}`,
        });
      });
    } catch (error) {
      await Task.update(task.id, {
        status: "failed",
        error: error.message,
      });
    }
  }

  /**
   * Internal: Run Agent 2 scenario generation
   * @private
   */
  async _runAgent2Generation(task, sourceTask, feedbackPrompt = '', selectedFlowNames = [], previousTaskId = '', userId = null) {
    await Task.update(task.id, { status: "processing" });

    let flows = (sourceTask.result?.flows || []).map((f) => ({
      name: f.flowName || f.name || "Unknown",
      source: f.source || "",
      steps: f.steps || [],
    }));

    // Partial re-run: only process selected flows
    if (selectedFlowNames.length > 0) {
      flows = flows.filter(f => selectedFlowNames.includes(f.name));
    }

    console.log(`[Agent2] Starting task=${task.id}, flows=${flows.length}/${(sourceTask.result?.flows || []).length} (partial=${selectedFlowNames.length > 0}), feedbackPrompt="${feedbackPrompt}"`);
    flows.forEach((f, i) =>
      console.log(
        `[Agent2]   flow[${i}]: "${f.name}" (${f.steps.length} steps)`,
      ),
    );

    try {
      const response = await AgentService.runAgent({
        sessionId: task.id,
        nodeTarget: "agent_2_scenarios",
        context: {
          flows,
          feature_name: sourceTask.result?.feature_name || "Extracted Feature",
          feedback_prompt: feedbackPrompt,
        },
      });

      console.log(`[Agent2] SSE stream opened for task=${task.id}`);

      // Collect stream response - parse SSE events
      let result = "";
      let buffer = "";
      let completedData = null;
      let agentError = null;

      let chunkCount = 0;
      response.data.on("data", (chunk) => {
        chunkCount++;
        buffer += chunk.toString();

        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        let currentEvent = null;

        for (const line of lines) {
          if (line.startsWith("event: ")) {
            currentEvent = line.slice(7).trim();
            if (currentEvent !== "progress") {
              console.log(
                `[Agent2] SSE event="${currentEvent}" (chunk #${chunkCount})`,
              );
            }
          } else if (line.startsWith("data: ") && currentEvent) {
            if (currentEvent === "error") {
              let errorMsg = "Agent 2 execution error";
              try {
                errorMsg = JSON.parse(line.slice(6)).message || errorMsg;
              } catch (_) {}
              console.error(`[Agent2] ERROR from agent: ${errorMsg}`);
              agentError = errorMsg;
            } else {
              try {
                const data = JSON.parse(line.slice(6));
                if (currentEvent === "progress") {
                  // Log meaningful progress messages (not raw tokens)
                  const msg = data.status || data.step || data.log || "";
                  if (msg && !data.token)
                    console.log(`[Agent2] progress: ${msg}`);
                  if (data.token) result += data.token;
                  // Partial save: persist scenarios for each completed flow immediately
                  if (data.new_scenarios?.length > 0) {
                    const partialTcs = data.new_scenarios.map((s) => ({
                      id: uuidv4(),
                      taskId: task.id,
                      projectId: task.projectId,
                      featureName: s.feature_name || "Unknown",
                      flowName: s.flow_name || "Unknown",
                      scenarioData: s,
                    }));
                    Testcase.bulkCreate(partialTcs)
                      .then((saved) =>
                        console.log(
                          `[Agent2] Partial save: +${saved.length} (flow="${data.new_scenarios[0]?.flow_name}")`,
                        ),
                      )
                      .catch((err) =>
                        console.warn(
                          "[Agent2] Partial save failed:",
                          err.message,
                        ),
                      );
                  }
                } else if (currentEvent === "completed") {
                  console.log(
                    `[Agent2] completed — scenarios=${data.scenarios?.length ?? 0}, feature="${data.feature_name}"`,
                  );
                  completedData = data;
                }
              } catch (parseError) {
                // Skip malformed JSON
              }
            }
          } else if (line === "" && currentEvent) {
            currentEvent = null;
          }
        }
      });

      response.data.on("end", async () => {
        console.log(
          `[Agent2] Stream ended — chunks=${chunkCount}, agentError=${agentError}, hasCompleted=${!!completedData}`,
        );
        try {
          if (agentError) {
            if (userId) QuotaService.recordFailedUsage({ userId, projectId: task.projectId, taskId: task.id, agentType: 'agent_2' }).catch(() => {});
            throw new Error(`Agent error: ${agentError}`);
          }
          if (!completedData && (!result || result.trim().length === 0)) {
            throw new Error("Agent returned empty result");
          }

          const finalScenarios = completedData?.scenarios || [];
          const featureName =
            completedData?.feature_name ||
            sourceTask.result?.feature_name ||
            "Unknown";
          const markdown = completedData?.markdown || result;

          console.log(
            `[Agent2] Saving ${finalScenarios.length} scenarios to task=${task.id}`,
          );

          // Dedup: query existing rows first, only insert what's missing.
          // Handles partial saves from streaming and safe retries.
          // Also saves BEFORE marking completed to prevent race condition on frontend fetch.
          const alreadySaved = await Testcase.findByTaskId(task.id);
          const remainingScenarios = finalScenarios.slice(alreadySaved.length);
          if (remainingScenarios.length > 0) {
            const testcasesToCreate = remainingScenarios.map(scenario => ({
              id: uuidv4(),
              taskId: task.id,
              projectId: task.projectId,
              featureName: scenario.feature_name || featureName,
              flowName: scenario.flow_name || scenario.name || 'Unnamed Scenario',
              scenarioData: scenario,
            }));
            await Testcase.bulkCreate(testcasesToCreate);
            console.log(`[Agent2] Saved ${remainingScenarios.length} remaining testcases (${alreadySaved.length} already saved) for task=${task.id}`);
          } else if (alreadySaved.length > 0) {
            console.log(`[Agent2] All ${alreadySaved.length} testcases already saved for task=${task.id}`);
          } else {
            console.warn(
              `[Agent2] No scenarios returned — task=${task.id}, completedData keys: ${Object.keys(completedData || {}).join(", ")}`,
            );
          }

          // Partial re-run: copy kept flows from previous task
          if (previousTaskId && selectedFlowNames.length > 0) {
            const prevTestcases = await Testcase.findByTaskId(previousTaskId);
            const kept = prevTestcases.filter(tc => !selectedFlowNames.includes(tc.flowName));
            if (kept.length > 0) {
              const toCreate = kept.map(tc => ({
                id: uuidv4(),
                taskId: task.id,
                projectId: task.projectId,
                featureName: tc.featureName,
                flowName: tc.flowName,
                scenarioData: tc.scenarioData,
              }));
              await Testcase.bulkCreate(toCreate);
              console.log(`[Agent2] Merged ${kept.length} kept testcases from previousTask=${previousTaskId}`);
            }
          }

          const outputHash = contentHash(finalScenarios);
          // Mark completed AFTER testcases are persisted
          await Task.update(task.id, {
            result: {
              scenarios: finalScenarios,
              feature_name: featureName,
              markdown,
              ...(feedbackPrompt ? { feedback_prompt: feedbackPrompt } : {}),
            },
            status: "completed",
            output_content_hash: outputHash,
          });
          const t2In = completedData?.token_usage?.input || 0;
          const t2Out = completedData?.token_usage?.output || 0;
          console.log(`[Agent2] token_usage — input: ${t2In}, output: ${t2Out}, total: ${t2In + t2Out} (task=${task.id})`);
          if (userId) QuotaService.recordUsage({ userId, projectId: task.projectId, taskId: task.id, agentType: 'agent_2', tokenInput: t2In, tokenOutput: t2Out }).catch(() => {});
        } catch (parseError) {
          console.error(
            `[Agent2] Save error for task=${task.id}:`,
            parseError.message,
          );
          await Task.update(task.id, {
            error: `Failed to save agent response: ${parseError.message}`,
            status: "failed",
          });
        }
      });

      response.data.on("error", async (error) => {
        console.error(
          `[Agent2] Stream error for task=${task.id}:`,
          error.message,
        );
        await Task.update(task.id, {
          status: "failed",
          error: `Stream error: ${error.message}`,
        });
      });
    } catch (error) {
      await Task.update(task.id, {
        status: "failed",
        error: error.message,
      });
    }
  }

  /**
   * Internal: Run Agent 3 automation code generation
   * @private
   */
  async _runAgent3Automation(task, sourceTask, framework = "appium", feedbackPrompt = '', selectedScenarioIds = [], previousTaskId = '', userId = null) {
    await Task.update(task.id, { status: "processing" });

    // Read scenarios from testcases DB (more reliable than result field)
    const savedTestcases = await Testcase.findByTaskId(sourceTask.id);
    let scenarios = savedTestcases
      .filter((tc) => tc.scenarioData)
      .map((tc) => normalizeScenarioForAgent3(tc.scenarioData));

    // Partial re-run: only process selected scenarios
    if (selectedScenarioIds.length > 0) {
      scenarios = scenarios.filter(s => selectedScenarioIds.includes(String(s.id)));
    }

    const featureName = sourceTask.result?.feature_name || "Unknown";

    console.log(`[Agent3] Starting task=${task.id}, scenarios=${scenarios.length}/${savedTestcases.length} (partial=${selectedScenarioIds.length > 0}), framework=${framework}`);

    try {
      const response = await AgentService.runAgent({
        sessionId: task.id,
        nodeTarget: "agent_3_automation",
        context: {
          feature_name: featureName,
          scenarios,
          ui_description: "",
          framework,
          feedback_prompt: feedbackPrompt,
        },
      });

      let buffer = "";
      let completedData = null;
      let agentError = null;
      let chunkCount = 0;
      let currentEvent = null;

      response.data.on("data", (chunk) => {
        chunkCount++;
        buffer += chunk.toString();

        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("event: ")) {
            currentEvent = line.slice(7).trim();
            if (currentEvent !== "progress") {
              console.log(`[Agent3] SSE event="${currentEvent}" (chunk #${chunkCount})`);
            }
          } else if (line.startsWith("data: ") && currentEvent) {
            if (currentEvent === "error") {
              let errorMsg = "Agent 3 execution error";
              try { errorMsg = JSON.parse(line.slice(6)).message || errorMsg; } catch (_) {}
              console.error(`[Agent3] ERROR: ${errorMsg}`);
              agentError = errorMsg;
            } else {
              try {
                const data = JSON.parse(line.slice(6));
                if (currentEvent === "progress") {
                  const msg = data.status || data.log || "";
                  if (msg) console.log(`[Agent3] progress: ${msg}`);
                  // Partial save: persist each scenario's YAML immediately as it arrives
                  if (data.new_files?.length > 0) {
                    const partialYamls = data.new_files.map((f) => ({
                      id: uuidv4(),
                      taskId: task.id,
                      projectId: task.projectId,
                      featureName: f.filename.replace(/\.yaml$/, ""),
                      flowName: "automation",
                      automationYaml: f.content,
                      yamlFilename: f.filename,
                    }));
                    Testcase.bulkCreate(partialYamls)
                      .then((saved) => console.log(`[Agent3] Partial save: +${saved.length} YAML (${data.new_files[0]?.filename})`))
                      .catch((err) => console.warn("[Agent3] Partial save failed:", err.message));
                  }
                } else if (currentEvent === "completed") {
                  console.log(`[Agent3] completed — yaml_files=${data.yaml_files?.length ?? 0}`);
                  completedData = data;
                }
              } catch (_) {}
            }
          } else if (line === "" && currentEvent) {
            currentEvent = null;
          }
        }
      });

      response.data.on("end", async () => {
        console.log(`[Agent3] Stream ended — chunks=${chunkCount}, agentError=${agentError}, hasCompleted=${!!completedData}`);
        try {
          if (agentError) {
            if (userId) QuotaService.recordFailedUsage({ userId, projectId: task.projectId, taskId: task.id, agentType: 'agent_3' }).catch(() => {});
            throw new Error(`Agent error: ${agentError}`);
          }
          if (!completedData) throw new Error("Agent returned empty result");

          const yamlFiles = completedData.yaml_files || [];
          console.log(`[Agent3] Saving ${yamlFiles.length} YAML files for task=${task.id}`);

          // Dedup: partial saves may have already persisted some files
          const alreadySaved = await Testcase.findByTaskId(task.id);
          const savedFilenames = new Set(alreadySaved.map((tc) => tc.yamlFilename).filter(Boolean));
          const remaining = yamlFiles.filter((f) => !savedFilenames.has(f.filename));
          if (remaining.length > 0) {
            const automationsToCreate = remaining.map((f) => ({
              id: uuidv4(),
              taskId: task.id,
              projectId: task.projectId,
              featureName: f.filename.replace(/\.yaml$/, ""),
              flowName: "automation",
              automationYaml: f.content,
              yamlFilename: f.filename,
            }));
            await Testcase.bulkCreate(automationsToCreate);
            console.log(`[Agent3] Final save: +${remaining.length} new (${alreadySaved.length} already partial-saved) for task=${task.id}`);
          } else if (alreadySaved.length > 0) {
            console.log(`[Agent3] All ${alreadySaved.length} YAML files already partial-saved for task=${task.id}`);
          } else {
            console.warn(`[Agent3] No YAML files returned for task=${task.id}`);
          }

          // Partial re-run: copy kept scenarios' YAMLs from previous task
          if (previousTaskId && selectedScenarioIds.length > 0) {
            const prevYamls = await Testcase.findByTaskId(previousTaskId);
            const kept = prevYamls.filter(tc => {
              const scenId = (tc.yamlFilename ?? '').replace(/\.yaml$/i, '');
              return !selectedScenarioIds.includes(scenId);
            });
            if (kept.length > 0) {
              const toCreate = kept.map(tc => ({
                id: uuidv4(),
                taskId: task.id,
                projectId: task.projectId,
                featureName: tc.featureName,
                flowName: tc.flowName,
                automationYaml: tc.automationYaml,
                yamlFilename: tc.yamlFilename,
              }));
              await Testcase.bulkCreate(toCreate);
              console.log(`[Agent3] Merged ${kept.length} kept YAMLs from previousTask=${previousTaskId}`);
            }
          }

          const outputHash = contentHash(yamlFiles);
          // Mark completed AFTER files are persisted
          await Task.update(task.id, {
            result: {
              yaml_files: yamlFiles,
              summary: completedData.summary || "",
              framework,
              ...(feedbackPrompt ? { feedback_prompt: feedbackPrompt } : {}),
            },
            status: "completed",
            output_content_hash: outputHash,
          });
          const t3In = completedData.token_usage?.input || 0;
          const t3Out = completedData.token_usage?.output || 0;
          console.log(`[Agent3] token_usage — input: ${t3In}, output: ${t3Out}, total: ${t3In + t3Out} (task=${task.id})`);
          console.log(`[Agent3] billing userId=${userId ?? 'NULL — skipping quota'}`);
          if (userId) QuotaService.recordUsage({ userId, projectId: task.projectId, taskId: task.id, agentType: 'agent_3', tokenInput: t3In, tokenOutput: t3Out }).catch((err) => console.error('[Agent3] recordUsage error:', err.message));
        } catch (err) {
          console.error(`[Agent3] Save error for task=${task.id}:`, err.message);
          await Task.update(task.id, {
            error: `Failed to save agent response: ${err.message}`,
            status: "failed",
          });
        }
      });

      response.data.on("error", async (error) => {
        console.error(`[Agent3] Stream error for task=${task.id}:`, error.message);
        await Task.update(task.id, { status: "failed", error: `Stream error: ${error.message}` });
      });
    } catch (error) {
      await Task.update(task.id, { status: "failed", error: error.message });
    }
  }

}

module.exports = new WorkflowService();
