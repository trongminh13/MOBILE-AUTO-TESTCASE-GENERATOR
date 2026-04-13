const SessionState = require('../models/SessionState');

/**
 * Session State Service - Manage UI state persistence
 */
class SessionStateService {
  /**
   * Save or update session state
   */
  async saveState({ page, selectedDocIds, taskId, metadata }) {
    return SessionState.upsert({
      page,
      selectedDocIds,
      taskId,
      metadata,
    });
  }

  /**
   * Get session state for a page
   */
  async getState(page) {
    return SessionState.findByPage(page);
  }

  /**
   * Clear session state for a page
   */
  async clearState(page) {
    return SessionState.deleteByPage(page);
  }

  /**
   * Remove document IDs from session state (when docs are deleted)
   */
  async removeDocuments(docIds) {
    return SessionState.removeDocIds(docIds);
  }
}

module.exports = new SessionStateService();
