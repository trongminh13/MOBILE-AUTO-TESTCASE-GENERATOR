const axios = require('axios');
const { getAgentUrl, getWebSocketUrl } = require('../config/agents');

/**
 * Service for communicating with the Python AI Agents server.
 * Pure bridge - no business logic, just proxying requests.
 */
class AgentService {
  /**
   * Send a request to the agent to run a specific node
   * @param {Object} params
   * @param {string} params.sessionId - Task/session ID
   * @param {string} params.nodeTarget - Target agent node (e.g., 'agent_1_extraction')
   * @param {Object} params.context - Context data for the agent
   * @returns {Promise<Object>} Agent response
   */
  async runAgent({ sessionId, nodeTarget, context }) {
    try {
      const response = await axios.post(
        getAgentUrl('/v1/agent/run'),
        {
          session_id: sessionId,
          node_target: nodeTarget,
          context,
        },
        {
          headers: { 'Content-Type': 'application/json' },
          responseType: 'stream',
        }
      );
      return response;
    } catch (error) {
      if (error.response) {
        throw new Error(`Agent server error: ${error.response.status} ${error.response.statusText}`);
      }
      throw new Error(`Failed to communicate with agent: ${error.message}`);
    }
  }

  /**
   * Get WebSocket URL for streaming agent traces
   * @param {string} sessionId
   * @returns {string} WebSocket URL
   */
  getStreamWebSocketUrl(sessionId) {
    return getWebSocketUrl(sessionId);
  }

  /**
   * Send resolve unknowns feedback to agent
   * @param {Object} params
   * @param {string} params.sessionId - Task/session ID
   * @param {Array} params.resolutions - Array of {unknown_text, user_feedback}
   * @returns {Promise<Object>} Agent response
   */
  async resolveUnknowns({ sessionId, resolutions }) {
    try {
      const response = await axios.post(
        getAgentUrl('/v1/agent/run'),
        {
          session_id: sessionId,
          node_target: 'agent_1_extraction',
          context: {
            resolutions,
            action: 'resolve_unknowns',
          },
        },
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`Agent server error: ${error.response.status} ${error.response.statusText}`);
      }
      throw new Error(`Failed to resolve unknowns: ${error.message}`);
    }
  }
}

module.exports = new AgentService();
